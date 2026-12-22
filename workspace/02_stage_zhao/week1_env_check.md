# ✅ 第 1 周环境自检与参考 Demo 验证记录（ZHAO）

> 📅 记录日期：2026-12-22 · 👤 成员：ZHAO（演播舞台与交互引擎） · 📌 对应里程碑：第 1 周「契约冻结与环境装机」

---

## 🧰 本机工具版本

| 工具 | 状态 | 版本 / 路径 |
| :--- | :--- | :--- |
| 🐍 Python | ✅ 可用 | 3.13.14（`C:\Users\13432\.workbuddy-ai\binaries\python\versions\3.13.12\python.exe`） |
| 📦 pip | ✅ 可用 | 26.1.2 |
| 🎞️ FFmpeg | ✅ 已安装 | 9.0.2-essentials_build（winget `Gyan.FFmpeg.Essentials`，`ffmpeg` / `ffprobe` 已入 PATH，新开终端生效） |
| 🎭 Playwright | ✅ 已安装 | 1.66.1（Python 包，装入当前 Python 3.13 环境） |
| 🌐 Chromium | ✅ 已下载 | `chromium-1260`、`chromium_headless_shell-1260`（`C:\Users\13432\AppData\Local\ms-playwright`） |
| 🟢 Node.js | ✅ 可用 | v22.23.4（备用，不参与当前引擎主链路） |

### 📥 装机命令记录

```powershell
winget install --id Gyan.FFmpeg.Essentials --exact --source winget --accept-package-agreements --accept-source-agreements --disable-interactivity
python -m pip install "playwright>=1.45.0"
python -m playwright install chromium
```

---

## 🧪 参考 Demo 验证结果

> 验证对象：`demo by Ge Xiang/`（只读参考，未做任何修改）

### 1️⃣ 契约校验器

```powershell
cd "demo by Ge Xiang"
python engine/validate_timeline.py schema/example_timeline.json
```

- ✅ 退出码 0：3 段（卡通互动 2 段 / 高清高潮 1 段），课堂常速 22.00s vs 发布高速 16.50s
- ⚠️ 1 条不阻断 WARN：`seg_02_hd_climax` 高清数字人素材 `climax_green.mp4` 尚未就位（预期内）

### 2️⃣ 压片机干跑（`--dry-run`）

| Profile | 分段帧数 | 结果 |
| :--- | :--- | :--- |
| `classroom` | 285 + 195 + 180 = 660 帧（30fps） | ✅ 退出码 0，3 段 MP4 指令 + 课堂断点包 |
| `social_fast` | 216 + 144 + 135 = 495 帧（30fps） | ✅ 退出码 0，9:16 pad 封装 + concat 合并指令 |

- 🥪 高潮段三明治指令确认：`chromakey=0x00ff00:0.22:0.08` → `overlay` 高清数字人（620×840 @ 1240,240）→ `overlay` 透明前景层（L2）

### 3️⃣ 无头 Chromium 离线检查（`file://`）

**🎬 舞台 `02_Templates/stage_template.html`**

- ✅ 控制台报错 0 / 页面异常 0 / 失败请求 0 / **外网请求 0**
- ✅ `window.MAGIC_STAGE` 存在，含 7 个接口：`loadTimeline / setProfile / setSegment / setLayerMode / setExportMode / renderAt / getSegmentMeta`
- ✅ 分段切换正常：seg_01/02/03 标题与字幕正确；seg_02 显示高清数字人占位槽
- ✅ 三明治模式正常：`body` class 在 `layer-mode-composite / bg / fg` 间切换，`bg` 隐藏 HUD，`fg` 保留 HUD 与前景层
- ✅ 倍速切换正常：`social_fast` 下时长 7.20s、进度条上限 7200
- ✅ 确定性：重复 `renderAt(t)` 后**像素完全一致**（预热后）

**⏸️ 课堂播放器 `02_Templates/classroom_player.html`**

- ✅ 3 个分段条目、标题正确
- ✅ 点击「模拟本段播放完毕」→ 暂停横幅弹出并显示课堂思考题
- ✅ 按 `Space` → 横幅关闭并跳到第 2 节
- ℹ️ 仅 2 条 `ERR_FILE_NOT_FOUND` 控制台报错，对应尚未渲染的 `segments/*.mp4`（预期内，占位卡正常显示）

---

## 🔎 发现与改进点（供 `workspace/02_stage_zhao/` 自研运行时参考）

1. **⚠️ `renderAt(t)` 隐藏元素属性残留**
   - 现象：元素隐藏时仅把 `opacity` 置 0，未重置子元素坐标（`fg-spotlight-circle` 的 `cx/cy/r`、`laserBeam`、`targetRing`、`moodText`），DOM `innerHTML` 不完全可复现（肉眼观感无影响）。
   - 自研要求：隐藏分支同步复位几何属性，保证 `renderAt(t)` 在 DOM 层也无状态残留。
2. **ℹ️ 首次绘制字体抗锯齿预热**
   - 现象：t=0 首次绘制与再次绘制有 27 个像素、最大色差 10 的差异，后续时间点完全一致。
   - 自研要求：逐帧像素对比测试前先预热渲染一轮，避免把字体栅格化预热误判为确定性误差。
3. **ℹ️ 其他记录**：内置 `DEFAULT_TIMELINE` 与 `example_timeline.json` 为手工副本，存在漂移风险；聚光标签宽度按字符数估算；视频底图靠 `video.currentTime` 寻帧，非严格逐帧确定。

---

## 📋 第 1 周验收清单

- [x] Python + FFmpeg + Playwright + Chromium 装机完成
- [x] 契约校验器跑通（退出码 0）
- [x] 双 profile 压片机干跑跑通（退出码 0）
- [x] 舞台母版 `file://` 离线打开零报错、接口与三明治模式验证通过
- [x] 课堂断点播放器离线验证通过（末帧暂停 + 空格续播）
- [x] 第 2 周自研舞台改进点与契约缺口已记录（见 `PLAN.md`）
