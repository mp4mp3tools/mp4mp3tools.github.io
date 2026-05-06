const { FFmpeg } = FFmpegWASM;

const ffmpeg = new FFmpeg();
let selectedFile = null;
let outputUrl = null;
let isLoaded = false;

const elements = {
  dropZone: document.querySelector("#dropZone"),
  fileInput: document.querySelector("#fileInput"),
  pickButton: document.querySelector("#pickButton"),
  convertButton: document.querySelector("#convertButton"),
  downloadLink: document.querySelector("#downloadLink"),
  fileCard: document.querySelector("#fileCard"),
  fileName: document.querySelector("#fileName"),
  fileSize: document.querySelector("#fileSize"),
  progressFill: document.querySelector("#progressFill"),
  statusText: document.querySelector("#statusText"),
};

const setStatus = (message, progress = null) => {
  elements.statusText.textContent = message;
  if (progress !== null) {
    elements.progressFill.style.width = `${Math.max(0, Math.min(progress, 100))}%`;
  }
};

const formatBytes = (bytes) => {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** exponent).toFixed(exponent ? 1 : 0)} ${units[exponent]}`;
};

const resetDownload = () => {
  if (outputUrl) URL.revokeObjectURL(outputUrl);
  outputUrl = null;
  elements.downloadLink.hidden = true;
  elements.downloadLink.removeAttribute("href");
  elements.downloadLink.removeAttribute("download");
};

const fetchFile = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.addEventListener("load", () => {
    resolve(new Uint8Array(reader.result));
  });
  reader.addEventListener("error", () => {
    reject(new Error("文件读取失败"));
  });
  reader.readAsArrayBuffer(file);
});

const localAsset = (path) => new URL(path, window.location.href).href;

const selectFile = (file) => {
  if (!file) return;
  selectedFile = file;
  resetDownload();
  elements.fileName.textContent = file.name;
  elements.fileSize.textContent = formatBytes(file.size);
  elements.fileCard.hidden = false;
  elements.convertButton.disabled = false;
  setStatus("准备转换", 0);
};

const loadFFmpeg = async () => {
  if (isLoaded) return;

  setStatus("正在加载转换引擎", 5);

  ffmpeg.on("progress", ({ progress }) => {
    if (Number.isFinite(progress)) {
      setStatus("正在转换音频", 20 + progress * 75);
    }
  });

  ffmpeg.on("log", ({ message }) => {
    if (message.includes("time=")) setStatus("正在转换音频");
  });

  await ffmpeg.load({
    coreURL: localAsset("./vendor/ffmpeg/ffmpeg-core.js"),
    wasmURL: localAsset("./vendor/ffmpeg/ffmpeg-core.wasm"),
  });

  isLoaded = true;
  setStatus("转换引擎已就绪", 12);
};

const convertToMp3 = async () => {
  if (!selectedFile) return;

  elements.convertButton.disabled = true;
  resetDownload();

  const inputName = `input-${Date.now()}.mp4`;
  const outputName = "output.mp3";

  try {
    await loadFFmpeg();
    setStatus("正在读取文件", 15);
    await ffmpeg.writeFile(inputName, await fetchFile(selectedFile));
    await ffmpeg.exec(["-i", inputName, "-vn", "-codec:a", "libmp3lame", "-q:a", "2", outputName]);

    setStatus("正在生成下载文件", 96);
    const data = await ffmpeg.readFile(outputName);
    outputUrl = URL.createObjectURL(new Blob([data.buffer], { type: "audio/mpeg" }));

    const originalName = selectedFile.name.replace(/\.[^.]+$/, "") || "audio";
    elements.downloadLink.href = outputUrl;
    elements.downloadLink.download = `${originalName}.mp3`;
    elements.downloadLink.hidden = false;

    await ffmpeg.deleteFile(inputName);
    await ffmpeg.deleteFile(outputName);
    setStatus("转换完成", 100);
  } catch (error) {
    console.error(error);
    const reason = error instanceof Error && error.message ? `：${error.message}` : "";
    setStatus(`转换失败${reason}`, 0);
  } finally {
    elements.convertButton.disabled = false;
  }
};

elements.pickButton.addEventListener("click", () => elements.fileInput.click());
elements.fileInput.addEventListener("change", (event) => selectFile(event.target.files?.[0]));
elements.convertButton.addEventListener("click", convertToMp3);

["dragenter", "dragover"].forEach((eventName) => {
  elements.dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    elements.dropZone.classList.add("is-dragging");
  });
});

["dragleave", "drop"].forEach((eventName) => {
  elements.dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    elements.dropZone.classList.remove("is-dragging");
  });
});

elements.dropZone.addEventListener("drop", (event) => {
  selectFile(event.dataTransfer.files?.[0]);
});
