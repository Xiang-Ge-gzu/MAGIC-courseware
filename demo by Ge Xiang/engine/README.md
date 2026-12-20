# engine — 契约校验器与轻量 Python 确定性压片机

本目录是 MAGIC 视频生成引擎的自动化核心，面向零代码本科生，仅需 2 条命令即可完成校验与渲染。

## 1. 首次装机（每台 Windows 电脑 10 分钟一次性配置）

1. 安装 Python 3.10+ 与 FFmpeg（确保 `python` 与 `ffmpeg` 在命令行可用）。
2. 安装无头浏览器渲染驱动：
   ```powershell
   pip install -r engine/requirements.txt
   python -m playwright install chromium
   ```

## 2. 日常两条核心命令

### ① 校验时间轴契约（无需安装 Playwright/FFmpeg）
```powershell
python engine/validate_timeline.py schema/example_timeline.json
```

### ② 确定性渲染视频成片
```powershell
# 干跑检查（仅核对帧数与 FFmpeg 三明治合成指令，不生成大文件）
python engine/render_video.py schema/example_timeline.json --profile classroom --dry-run

# 正式导出课堂常速版（分段 MP4 + 零依赖 classroom_player.html）
python engine/render_video.py schema/example_timeline.json --profile classroom

# 正式导出抖音高速版（9:16 Preset 封装 + 自动合并成一条 MP4）
python engine/render_video.py schema/example_timeline.json --profile social_fast
```
