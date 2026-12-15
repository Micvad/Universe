# Universe

本仓库收录 Biliverse 的三个项目。下表提供本仓库的配置直链。客户端加载 main 分支上的本地编译产物，更新前请核对改动。

| 项目 | Surge | Loon | Egern | Stash | Shadowrocket | Quantumult X |
|---|---|---|---|---|---|---|
| [Enhanced v0.6.4](https://github.com/Biliverse/Enhanced/tree/v0.6.4) | [sgmodule](https://raw.githubusercontent.com/Micvad/Universe/main/Enhanced/dist/Biliverse.Enhanced.sgmodule) | [plugin](https://raw.githubusercontent.com/Micvad/Universe/main/Enhanced/dist/Biliverse.Enhanced.plugin) | [yaml](https://raw.githubusercontent.com/Micvad/Universe/main/Enhanced/dist/Biliverse.Enhanced.yaml) | [stoverride](https://raw.githubusercontent.com/Micvad/Universe/main/Enhanced/dist/Biliverse.Enhanced.stoverride) | [srmodule](https://raw.githubusercontent.com/Micvad/Universe/main/Enhanced/dist/Biliverse.Enhanced.srmodule) | [snippet](https://raw.githubusercontent.com/Micvad/Universe/main/Enhanced/dist/Biliverse.Enhanced.snippet) |
| [ADBlock v0.7.5](https://github.com/Biliverse/ADBlock/tree/v0.7.5) | [sgmodule](https://raw.githubusercontent.com/Micvad/Universe/main/ADBlock/dist/BiliBili.ADBlock.sgmodule) | [plugin](https://raw.githubusercontent.com/Micvad/Universe/main/ADBlock/dist/BiliBili.ADBlock.plugin) | [yaml](https://raw.githubusercontent.com/Micvad/Universe/main/ADBlock/dist/BiliBili.ADBlock.yaml) | [stoverride](https://raw.githubusercontent.com/Micvad/Universe/main/ADBlock/dist/BiliBili.ADBlock.stoverride) | [srmodule](https://raw.githubusercontent.com/Micvad/Universe/main/ADBlock/dist/BiliBili.ADBlock.srmodule) | [snippet](https://raw.githubusercontent.com/Micvad/Universe/main/ADBlock/dist/BiliBili.ADBlock.snippet) |
| [Redirect v0.2.25](https://github.com/Biliverse/Redirect/tree/v0.2.25) | [sgmodule](https://raw.githubusercontent.com/Micvad/Universe/main/Redirect/dist/BiliBili.Redirect.sgmodule) | [plugin](https://raw.githubusercontent.com/Micvad/Universe/main/Redirect/dist/BiliBili.Redirect.plugin) | [yaml](https://raw.githubusercontent.com/Micvad/Universe/main/Redirect/dist/BiliBili.Redirect.yaml) | [stoverride](https://raw.githubusercontent.com/Micvad/Universe/main/Redirect/dist/BiliBili.Redirect.stoverride) | — | — |

## 正式版与测试版

[main 正式版](https://github.com/Micvad/Universe/tree/main) 用于日常订阅。[dev 测试版](https://github.com/Micvad/Universe/tree/dev) 用于三个项目的所有新功能测试，配置名称以 `t:` 开头。切换时请停用同一项目的另一版，避免重复处理请求。两个版本共用客户端保存的设置。

## 直播首页过滤

请同时更新 Enhanced 和 ADBlock。直播首页由 ADBlock 统一处理，只有 Enhanced 时不会隐藏直播横幅。在 ADBlock 的「直播」设置中，可分别控制「隐藏首页大图横幅」和「去除广告」。横幅开关 `Xlive.HideBanner` 默认开启，不再读取 Enhanced 的旧值。

## 本地构建

请用 Git 克隆仓库，切换到目标分支后再构建。构建脚本根据当前分支生成配置链接，未检测到 Git 仓库时默认使用正式版。使用 Node.js 24，在 Windows 运行 `build-all.cmd`，或进入各项目依次运行 `npm ci`、`npm test`、`npm run build`。Egern 转换需要 Chrome 和网络。每个项目的 `postbuild` 会将正式配置中的脚本、JSON、图标和空响应文件链接改为本仓库路径。提交并推送 dist 后客户端才会取得新文件。

## 来源和改动

上表项目名链接至原版源码。各目录保留上游 LICENSE 和署名。本版调整了依赖下载地址、版本号、Windows 构建与测试兼容性，以及编译后资源链接。设置页面和 PreferencePanes 公共组件仍由上游提供。项目内原始文档可能指向上游版本，安装本版请使用上表。
