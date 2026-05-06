# MP4 转 MP3 静态网站

这是一个可以部署到 GitHub Pages 的纯前端转换工具。用户选择 MP4 文件后，网页会用 ffmpeg.wasm 在浏览器本地提取音频并生成 MP3，不需要后端服务器。

项目已把 ffmpeg.wasm 运行文件放在 `vendor/ffmpeg/`，避免 GitHub Pages 或本地预览时出现跨域 worker 限制。

## 本地预览

在仓库根目录运行：

```bash
python3 -m http.server 4173
```

然后打开：

```text
http://localhost:4173/
```

## 部署到 GitHub Pages

这个仓库是组织首页仓库，名称应为 `mp4mp3tools.github.io`。推送到 `main` 后，GitHub Pages 会把仓库根目录发布到：

```text
https://mp4mp3tools.github.io/
```

## 注意

- 转换发生在浏览器本地，文件不会上传到服务器。
- 首次打开会下载 ffmpeg.wasm 运行文件，可能需要等待几秒。
- 大视频会占用更多内存，低配置设备或手机上可能较慢。
