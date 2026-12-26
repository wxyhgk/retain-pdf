# 前端文档

这里存放当前生产前端的架构、联调和状态检查资料。

- [后端改动交接](./backend-changes-handoff.md) —— 需要前端配合的新端点/新字段/新错误码
- [前端状态 Smoke](./status_smoke.md)
- [图书馆数据层 API](./library-api.md)
- [统一 React SPA 目标架构](./spa-architecture.md)
- [主题皮肤系统](./theme-system/THEME_SYSTEM.md)
- [主页与阅读器软导航](./reader-home-navigation/soft-reader-no-refresh.md)
- [阅读页改译文](./reader-block-edit.md) —— 在译文的框里直接改一段、看修订历史，攒几处再点一次重新排版
- [阅读页对比版本、待处理](./reader-version-compare-issues.md) —— 左栏换成另一份译文逐段对着看、一键换用；左栏「待处理」列出没翻成和质检挑出问题的段落（2026-11-27 以前在底栏），N 跳下一处
- [上传弹窗（添加 PDF）](./upload-dialog.md) —— 标题、模式、普通 / Agent 翻译、流程条、拖放区，从上到下各是什么
- [阅读页 Ctrl + 滚轮缩放、深色文档](./reader-zoom-dark.md) —— 手势中只做 CSS 预览、停手才重画，以鼠标为中心；书页黑底白字（底栏开关、D），画布反色、叠层换深色
- [阅读页画笔](./reader-ink.md) —— 书页上右键出画笔小菜单（Shift+右键是浏览器菜单），P 进出画笔模式，笔迹按页按栏存在本机
- [阅读页提问（ACP）](./reader-ask.md) —— 右键「在这里提问 / 问这段」、选中按 ?；问答窗是独立的包 `@retainpdf/ask`（assistant-ui，能整个交出去改），思考、工具调用、许可、计划、用量和速度；只说 ACP
- [阅读页里的引用](./reader-xrefs.md) —— 「图 2.1」「式 (3.21)」悬停预览、点了跳过去、Alt+← 回原处；去处从图注和 `\tag` 认，认不出不标
- [阅读页放大看一块](./reader-region-zoom.md) —— 旁边的「放大」、右键「放大看」、双击图片；这一块按高分辨率重画，对照时原文译文并排，← → 走同类的块
- [阅读页：鼠标停在一段上，「改」「放大」写在哪](./reader-hover-tools.md) —— 停住约半秒写在白边里，不画框；复制、放大在右键菜单
- [翻译编辑部可视化组件](./editorial-room.md) —— 翻译 agent 各角色分工的动画，editorial.v1 事件回放
- [白板](../../../frontend/packages/whiteboard/README.md) —— 阅读页右边的白板（Excalidraw 包一层，按需加载，存本机）和讲解脚本播放器（模型写 JSON 讲解，一步步画，演示页 `whiteboard.html`）；设计见 [学习系统](../../ops/planning/learning-system/README.md)
- [历史前端优化记录](../../ops/reports/frontend-optimization-notes.md)
- [React 迁移计划与审计](../../ops/planning/frontend-migration/)
- [前端状态 Smoke 最新报告](../../ops/reports/frontend-status-smoke-latest.json)

主要代码入口：

- `frontend/web/src/app/`（装配层）
- `frontend/web/src/features/`（15 个产品功能）
- `frontend/web/src/platform/`、`frontend/web/src/ui/`
- `frontend/web/src/styles/`
- `frontend/packages/reader/`
- `frontend/packages/icons/`（自己的图标，照 logo 的画法；约定见包里的 README）
- `frontend/packages/quiz/`（题库和复习的规则：出题、校验、排期、认习题；文件分工见包里的 README）
- `frontend/packages/ui/`
- `frontend/packages/notes/`（写笔记、看笔记：边打边排版的 Markdown 编辑器，核心搬自 RetainNote；说明见包里的 README）
- `frontend/packages/whiteboard/`（白板）

桌面端同步：

- `frontend/web/` 是桌面端前端 bundle 的输入目录。
- 桌面打包入口和校验脚本位于 `frontend/desktop/`；不要手工维护第二份前端源码。
- iPhone / iPad 客户端是单独的原生 App，在 `frontend/ios/`，经桌面版的局域网共享连电脑；和网页要对齐的规则列在
  [它的方案](../../ops/planning/ios-client/20261225-iOS客户端第一版.md)里。
