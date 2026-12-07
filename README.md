# 菜园厨房 · Lookama Kitchen

一间会回望你的小厨房。蔬菜、鸡蛋和锅具都长着眼睛，跟随鼠标或摄像头里的人脸，用表情邀请你一起做饭。

**[🥕 点击在线试用](https://huaxinyue906.github.io/Lookma-kitchen/)** · [源项目 Lookama](https://github.com/yate-ge/Lookama)

![番茄炒蛋成品：一盘长着眼睛、冒着热气的番茄炒蛋](docs/screenshots/tomato-eggs.png)

## 可以玩什么

- **会看你的角色**：胡萝卜、番茄、西兰花、茄子、白萝卜和鸡蛋，配上会挑眉、招手的锅具。
- **切菜互动**：按住鼠标划过蔬菜，靠近时它会害怕发抖；切开后每块都有自己的眼睛。番茄可以继续切成 2、4、8 块。
- **番茄焯水去皮**：选中番茄，清水煮锅自动出现；3 秒后水沸腾，锅会招手邀请你把番茄拖进去。焯水后自动去皮，再开始切块。
- **点击敲蛋**：点一下鸡蛋，蛋壳裂开，蛋黄和蛋清落进碗里。
- **做一盘番茄炒蛋**：备好鸡蛋和番茄后切换到煎锅，把蛋液、番茄块分别拖进锅里，自动翻炒并盛盘。

## 页面截图

| 会跟随你的菜园伙伴 | 邀请你焯番茄的清水煮锅 |
| --- | --- |
| ![胡萝卜角色与角色选择界面](docs/screenshots/garden.png) | ![水沸腾后，清水煮锅挑眉招手，提示把番茄拖进锅](docs/screenshots/blanching.png) |

截图来自实际网页运行画面。

## 怎么开始

1. 打开 **[在线试用网页](https://huaxinyue906.github.io/Lookma-kitchen/)**，无需安装。
2. 在底部选择角色，在顶部切换菜园、煎锅和清水煮锅。
3. 移动鼠标就能与角色互动；想让眼睛跟随你本人，点击「开启摄像头」并允许浏览器访问。
4. 试着焯番茄、切块、敲蛋，再把食材放进煎锅，完成番茄炒蛋。

摄像头画面和人脸检测均在浏览器本地处理，不上传视频。摄像头需要 HTTPS 或 localhost，并获得浏览器权限。

## 本地运行与部署

这是一个原生 JavaScript + Canvas 静态网页，无需构建或安装前端依赖。用任意静态服务器运行后打开本地地址，例如：

```sh
python -m http.server 8000
```

浏览器访问 `http://localhost:8000`。直接双击 `index.html` 无法使用摄像头。

GitHub Actions 会自动将 `main` 分支发布到 GitHub Pages，并还原分片压缩存储的 MediaPipe WebAssembly 文件。本地若从 GitHub 下载源码，也需先合并、解压 `vendor/mediapipe/wasm/vision_wasm_internal.wasm.gz.part*`，得到 `vision_wasm_internal.wasm` 后再使用摄像头。

## 致谢与许可

基于 [Lookama](https://github.com/yate-ge/Lookama) 和 [Lookama Web Starter](https://github.com/yate-ge/lookama-web-starter) 改编，保留眼睛绘制、视线缓动和人脸跟随机制，新增蔬菜角色与厨房互动。

项目采用 [MIT License](LICENSE)。MediaPipe 使用 Apache 2.0 许可，见 [vendor/mediapipe/LICENSE](vendor/mediapipe/LICENSE) 与 [NOTICE](vendor/mediapipe/NOTICE)。

