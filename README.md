# MyUniverse · 正式版

**[打开安装页](https://micvad.github.io/Universe/main/)**　·　[切换到测试版](https://github.com/Micvad/Universe/tree/dev)

在手机上找到你的客户端，点击对应的模块名。浏览器会尝试打开应用，请核对地址后确认导入。未弹出提示时，请用 Safari 打开安装页，点模块重试，或用模块右侧的复制按钮手动导入。

| 客户端 | 界面与导航 | 广告与横幅过滤 | 视频 CDN 重定向 |
|---|---|---|---|
| Surge | [Enhanced](https://micvad.github.io/Universe/main/?app=surge&module=Enhanced&open=1) | [ADBlock](https://micvad.github.io/Universe/main/?app=surge&module=ADBlock&open=1) | [Redirect](https://micvad.github.io/Universe/main/?app=surge&module=Redirect&open=1) |
| Loon | [Enhanced](https://micvad.github.io/Universe/main/?app=loon&module=Enhanced&open=1) | [ADBlock](https://micvad.github.io/Universe/main/?app=loon&module=ADBlock&open=1) | [Redirect](https://micvad.github.io/Universe/main/?app=loon&module=Redirect&open=1) |
| Egern | [Enhanced](https://micvad.github.io/Universe/main/?app=egern&module=Enhanced&open=1) | [ADBlock](https://micvad.github.io/Universe/main/?app=egern&module=ADBlock&open=1) | [Redirect](https://micvad.github.io/Universe/main/?app=egern&module=Redirect&open=1) |
| Stash | [Enhanced](https://micvad.github.io/Universe/main/?app=stash&module=Enhanced&open=1) | [ADBlock](https://micvad.github.io/Universe/main/?app=stash&module=ADBlock&open=1) | [Redirect](https://micvad.github.io/Universe/main/?app=stash&module=Redirect&open=1) |
| Shadowrocket | [Enhanced](https://micvad.github.io/Universe/main/?app=shadowrocket&module=Enhanced&open=1) | [ADBlock](https://micvad.github.io/Universe/main/?app=shadowrocket&module=ADBlock&open=1) | — |
| Quantumult X | [Enhanced](https://micvad.github.io/Universe/main/?app=qx&module=Enhanced&open=1) | [ADBlock](https://micvad.github.io/Universe/main/?app=qx&module=ADBlock&open=1) | — |

正式版从 `main` 更新。安装前请先停用同一模块以 `t:` 开头的测试版。两个版本共用客户端保存的设置。

<details>
<summary>手动导入 · 展开查看原始订阅链接</summary>

长按对应文件名复制链接，粘贴到客户端的模块、插件、覆写或重写订阅中。

| 项目 | Surge | Loon | Egern | Stash | Shadowrocket | Quantumult X |
|---|---|---|---|---|---|---|
| [Enhanced v0.6.4](https://github.com/Biliverse/Enhanced/tree/v0.6.4) | [sgmodule](https://raw.githubusercontent.com/Micvad/Universe/main/Enhanced/dist/Biliverse.Enhanced.sgmodule) | [plugin](https://raw.githubusercontent.com/Micvad/Universe/main/Enhanced/dist/Biliverse.Enhanced.plugin) | [yaml](https://raw.githubusercontent.com/Micvad/Universe/main/Enhanced/dist/Biliverse.Enhanced.yaml) | [stoverride](https://raw.githubusercontent.com/Micvad/Universe/main/Enhanced/dist/Biliverse.Enhanced.stoverride) | [srmodule](https://raw.githubusercontent.com/Micvad/Universe/main/Enhanced/dist/Biliverse.Enhanced.srmodule) | [snippet](https://raw.githubusercontent.com/Micvad/Universe/main/Enhanced/dist/Biliverse.Enhanced.snippet) |
| [ADBlock v0.7.5](https://github.com/Biliverse/ADBlock/tree/v0.7.5) | [sgmodule](https://raw.githubusercontent.com/Micvad/Universe/main/ADBlock/dist/BiliBili.ADBlock.sgmodule) | [plugin](https://raw.githubusercontent.com/Micvad/Universe/main/ADBlock/dist/BiliBili.ADBlock.plugin) | [yaml](https://raw.githubusercontent.com/Micvad/Universe/main/ADBlock/dist/BiliBili.ADBlock.yaml) | [stoverride](https://raw.githubusercontent.com/Micvad/Universe/main/ADBlock/dist/BiliBili.ADBlock.stoverride) | [srmodule](https://raw.githubusercontent.com/Micvad/Universe/main/ADBlock/dist/BiliBili.ADBlock.srmodule) | [snippet](https://raw.githubusercontent.com/Micvad/Universe/main/ADBlock/dist/BiliBili.ADBlock.snippet) |
| [Redirect v0.2.25](https://github.com/Biliverse/Redirect/tree/v0.2.25) | [sgmodule](https://raw.githubusercontent.com/Micvad/Universe/main/Redirect/dist/BiliBili.Redirect.sgmodule) | [plugin](https://raw.githubusercontent.com/Micvad/Universe/main/Redirect/dist/BiliBili.Redirect.plugin) | [yaml](https://raw.githubusercontent.com/Micvad/Universe/main/Redirect/dist/BiliBili.Redirect.yaml) | [stoverride](https://raw.githubusercontent.com/Micvad/Universe/main/Redirect/dist/BiliBili.Redirect.stoverride) | — | — |

</details>

## 直播首页过滤

请同时更新 Enhanced 和 ADBlock。直播首页由 ADBlock 统一处理，只有 Enhanced 时不会隐藏直播横幅。在 ADBlock 的「直播」设置中，可分别控制「隐藏首页大图横幅」和「去除广告」。横幅开关 `Xlive.HideBanner` 默认开启，不再读取 Enhanced 的旧值。

## 本地构建

请用 Git 克隆仓库，切换到目标分支后再构建。构建脚本根据当前分支生成配置链接，未检测到 Git 仓库时默认使用正式版。使用 Node.js 24，在 Windows 运行 `build-all.cmd`，或进入各项目依次运行 `npm ci`、`npm test`、`npm run build`。Egern 转换需要 Chrome 和网络。每个项目的 `postbuild` 会将正式配置中的脚本、JSON、图标和空响应文件链接改为本仓库路径。提交并推送 dist 后客户端才会取得新文件。

## 来源和改动

手动导入表中的项目名链接至原版源码。各目录保留上游 LICENSE 和署名。本版调整了依赖下载地址、版本号、Windows 构建与测试兼容性，以及编译后资源链接。设置页面和 PreferencePanes 公共组件仍由上游提供。项目内原始文档可能指向上游版本，安装本版请使用本页的安装链接。
