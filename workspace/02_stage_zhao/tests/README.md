# 🧪 tests — ZHAO 自研舞台离线自检

> 📌 用途：一键复现「离线零报错 + 确定性 + 三明治分层 + 课堂断点播放器」验证，作为后续改动的回归保护与论文确定性数据采集起点。

## 🛠️ 运行前准备

```powershell
python -m pip install playwright
python -m playwright install chromium
# 可选：安装 Pillow 后可统计像素差异数量与最大色差（未安装时退化为截图哈希对比）
python -m pip install pillow
```

## ▶️ 运行方式

在 `workspace/02_stage_zhao/` 目录下执行：

```powershell
python tests/check_stage.py
python tests/check_timeline_sync.py
```

## ✅ 通过标准

- **`check_stage.py`**：全部检查项 PASS，退出码 0
  - 舞台：控制台报错 / 页面异常 / 失败请求 / 外网请求均为 0；`window.MAGIC_STAGE` 七接口齐全；默认时间轴自动装载
  - 确定性：同时间点两次 `renderAt` 的 DOM `innerHTML` 完全一致；9500ms→1500ms 回跳一致；9500ms→0ms 隐藏态几何与文本归零
  - 像素：差异像素 ≤ 80 且最大色差 ≤ 12/255（首次字体栅格化/文字抗锯齿的极小抖动容差；5000ms 应完全一致）
  - `handoff_hd`：0ms `1.000` → 200ms `0.500` → 400ms `0` 且高清占位槽激活
  - 三明治：`bg` 隐藏前景/HUD/字幕；`fg` 背景透明且保留前景层 + HUD + 字幕；`export-mode` 隐藏工具栏与高清占位框
  - 倍速：`social_fast` 时长 7.20s、上限 7200；聚光标签宽度按实测文字宽度 + 34 计算
  - 播放器：3 分段、模拟播完弹出提问横幅、`Space` 续播、`←` 返回、`R` 重播、下一段切换正常（缺失 mp4 的 404 视为预期）
- **`check_timeline_sync.py`**：退出码 0，表示 `default_timeline.js` 与 `workspace/schema/example_timeline.json` 内容完全一致（Z-2 单一来源）

## 📂 输出

- 截图与 `report.json` 写入 `workspace/02_stage_zhao/build_out/check/`
- `build_out/` 已被 `.gitignore` 的 `**/build_out/` 自动忽略，不会提交进 Git

## 🔁 修改契约或舞台后的回归顺序

1. 修改 `workspace/schema/example_timeline.json` 后，重新生成 `default_timeline.js`
2. 跑 `python tests/check_timeline_sync.py` 确认同步
3. 跑 `python tests/check_stage.py` 确认舞台与播放器全部通过
