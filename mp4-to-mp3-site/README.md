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
http://localhost:4173/mp4-to-mp3-site/
```

## 部署到 GitHub Pages

1. 把仓库推送到 GitHub。
2. 打开仓库的 Settings → Pages。
3. Source 选择 `GitHub Actions`。
4. 推送后打开 Actions，等待 `Deploy converter to GitHub Pages` 成功。
5. 成功后访问：

```text
https://你的用户名.github.io/你的仓库名/
```

仓库已包含 `.github/workflows/pages.yml`，会把 `mp4-to-mp3-site/` 作为网站根目录发布。

## 注意

- 转换发生在浏览器本地，文件不会上传到服务器。
- 首次打开会下载 ffmpeg.wasm 运行文件，可能需要等待几秒。
- 大视频会占用更多内存，低配置设备或手机上可能较慢。
