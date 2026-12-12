# 赵奕鸣 · 视觉设计作品集

## 查看作品

解压完整文件夹后，双击 portfolio-preview.html。请把 public 文件夹保留在 HTML 旁边，图片和视频会按需读取。预览无需安装 Node.js。

PC 端版心最大宽度 1700px。首屏下方依次是精选项目、视频作品、场景系列、人物设计、作品图集、个人经历和创作能力。通过 #works、#films、#series、#archive 可直达相应章节。

- 首页可播放 20 秒静音混剪，取材于下方 5 部作品。滚动到作品区后，顶部分类目录会标出当前章节。
- 5 部视频均采用 1280 × 720、H.264 与 AAC，点击封面播放，支持切换和全屏。桌面端鼠标悬停时仅加载 4 秒静音预览。
- 在场景封面上左右移动鼠标，可预览 4 张选图。点击当前画面直接从该图开始浏览。触屏设备与减少动态效果模式保留点击浏览。
- 场景系列共 90 张。合法修仙 22 张，忌日快乐 21 张，魔修资本家 19 张，九龙拉棺 28 张。点缩略图或按左右方向键切换，Esc 关闭。
- 原有图集保留 60 张，支持分类筛选。场景系列与原图集合计 150 张，封面、缩略图和重复引用不计入总数。

## 开发与构建

使用 Node.js 20.19+ 或 22.12+。在项目根目录运行以下命令。

```bash
npm install
npm run dev
npm run build
npm run export-preview
```

部署时使用 dist 目录。导出本地预览后，连同 public 文件夹一起移动。视频和图片分别放在 public/media/films、public/media/series 和 public/media/gallery。src/content.js 管理项目、视频、简介与联系方式，src/series.json 和 src/gallery.json 管理图集。

## 标题动效与授权

当前离线预览使用独立实现的 Canvas 雾化动画。系统开启减少动态效果时显示静态标题。src/VaporText.jsx 会在 Vite 构建时查找 src/components 下名为 VaporType 或 vapor-type 的组件，并优先使用其默认导出或 VaporType 命名导出。

components.json 已包含 React Bits 的 starter、pro 注册源和 Bearer 请求头。要启用官方版本，请在项目根目录的 .env.local 里设置 REACTBITS_LICENSE_KEY，并在已安装 npm 的终端运行以下命令。

```bash
npx shadcn@latest add @reactbits-starter/vapor-type-tw
npm run export-preview
```

安装后核对 CLI 输出的文件路径与上述规则。授权码应只保存在本机，不要加 VITE_ 前缀或写入前端代码。

- https://pro.reactbits.dev/docs/installation
- https://pro.reactbits.dev/docs/components/vapor-type
