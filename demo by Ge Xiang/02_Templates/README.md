# 02_Templates — 演播舞台运行时与 2D 卡通动作库（负责人：ZHAO）

本目录维护 MAGIC 引擎的核心视觉底座（100% 原生 HTML/CSS/JS，零外部 CDN 依赖）：

- `theme.css`：16:9 锁定舞台与三明治分层导出样式（`composite` / `bg` / `fg` 透明通道）。
- `avatar_rig.js`：程序化 2D 卡通数字人动作库（支持 `idle`、`walk_to`、`point_at`、`reach_to`、`react`、`handoff_hd`）。
- `stage_runtime.js`：暴露 `window.MAGIC_STAGE.renderAt(timeMs)` 确定性渲染接口，并采用 `getScreenCTM().inverse()` 修复镜头缩放态的坐标拾取偏移。
- `stage_template.html`：可直接离线双击预览的 V1 演播舞台母版。
- `classroom_player.html`：常速分段课堂断点播放器（播完自动定格末帧并支持空格/翻页笔续播）。
