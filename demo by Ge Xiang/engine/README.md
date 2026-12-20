# engine — 校验器与轻量 Python 压片机范例（🔒 导师参考样本 · 只读）

> 📌 本目录为导师参考实现，**请勿直接在此修改**；LIAO 同学的正式音字对齐、抠像与压片合成引擎请开发并提交至 [workspace/03_av_engine_liao/](../../workspace/03_av_engine_liao/)。

## 1. 首次装机（每台 Windows 电脑 10 分钟一次性配置）

1. 安装 Python 3.10+ 与 FFmpeg（确保 `python` 与 `ffmpeg` 在命令行可用）。
2. 安装无头浏览器渲染驱动：
   ```powershell
   pip install -r engine/requirements.txt
   python -m playwright install chromium
   ```

## 2. 两条参考体验命令（在 `demo by Ge Xiang` 目录下执行）

```powershell
# ① 校验时间轴契约（无需安装 Playwright/FFmpeg）
python engine/validate_timeline.py schema/example_timeline.json

# ② 干跑检查渲染帧数与 FFmpeg 三明治合成指令
python engine/render_video.py schema/example_timeline.json --profile classroom --dry-run
```
