# 04_Final_Videos — 渲染成片与课堂播放包输出区（负责人：LIAO）

本目录用于存放 `engine/render_video.py` 输出的最终交付包：
- `<project>_classroom/`：常速分段 MP4（`segments/seg_*.mp4`）+ `manifest.json` + 零依赖 `classroom_player.html`（直接打包发给老师离线投屏上课）。
- `<project>_social_fast.mp4`：高速版合并成片（支持 16:9 或 9:16 抖音封装版）。

> ⚠️ **注意**：本目录下的 `.mp4` / `.zip` 已被 `.gitignore` 自动忽略，切勿强制 `git add -f` 大视频；完整高清成片请上传至 GitHub 仓库右侧 **Releases** 页面分发。
