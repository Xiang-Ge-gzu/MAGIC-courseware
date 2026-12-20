# ✨ MAGIC: Multi-Avatar Generative Interactive Courseware Engine

[中文说明](#中文说明) | [English Overview](#english)

> **面向材料化学科普与教学的确定性数字人交互视频生成引擎** — 原生 HTML 舞台 + 2D 卡通动作库 + 高潮电影级高清数字人三明治合成 + Python 压片机。  
> **A deterministic digital-avatar interactive video generation engine for Materials Chemistry education & outreach** — native HTML stage + 2D cartoon action rig + HD climax sandwich compositing + lightweight Python renderer.

---

## 🌿 Git 协作与文档铁律（动工必读）

1. **根目录渐进式披露**：根目录下需要人或 AI 阅读的文件（`README.md`、`AGENTS.md`、`CHANGELOG.md`）必须采用**渐进式披露架构**——保持精炼分层、控制篇幅，详细设计与手册统一沉至 `docs/` 按需跳转，确保人和 AI 都能读得过来、读得懂。
2. **严禁直推 `main`**：每人固定在个人分支开发（如 `dev-姓名拼音`），完成后提 Pull Request 经导师审核合并。
3. **开工先同步**：每天动工前先拉取/合并最新 `main` 到个人分支，避免基于旧版本改出冲突。
4. **严禁大文件进库**：渲染帧、成片 `.mp4`、未压缩音频均走 `.gitignore`，大素材走网盘或 GitHub Releases。
5. **严守责任区**：只改自己负责目录；修改公共契约或引擎底座须先同步全员并更新 [CHANGELOG.md](CHANGELOG.md)。
6. **命名规范**：学生新建代码、脚本与素材路径**禁止包含空格**（`demo by Ge Xiang/` 为导师示范特例目录）。

---

<a id="中文说明"></a>

## 🇨🇳 中文说明

### 🏗️ 核心流水线

```mermaid
flowchart LR
    A["脚本 + 语义锚点 Cue (CHEN)"] --> B["配音 / 高潮数字人 + 毫秒对齐 (LIAO)"]
    B --> C["script_timeline.json (唯一契约)"]
    C --> D["HTML 演播舞台 + 2D 卡通动作库 (ZHAO)"]
    D --> E["Python 压片机 (Playwright + FFmpeg)"]
    E --> F1["课堂常速版: 分段 MP4 + 断点播放器"]
    E --> F2["发布高速版: 合并 MP4 (16:9 / 9:16)"]
```

### 📂 仓库导航（按需展开）

| 目录 / 文件 | 用途 | 说明 |
| :--- | :--- | :--- |
| [AGENTS.md](AGENTS.md) | AI 编程助手总规约与架构红线 | Trae / Cursor / Agent 必读 |
| [CHANGELOG.md](CHANGELOG.md) | 版本演进与关键架构修改日志 | 导师 & 全员维护 |
| [docs/](docs/) | 架构、契约、分工与 A/B 实验、历史勘误细则 | 按任务按需查阅 |
| [demo by Ge Xiang/](demo%20by%20Ge%20Xiang/) | **⭐ 导师参考引擎与示范 Demo**（可离线运行的完整 V1 原型） | **三位同学重点参考！** |
| [archive/](archive/) | 第 1 周破冰作业与立项初期 `workflow/` 旧资料归档 | 只读历史参考，见 [archive/README.md](archive/README.md) |

### 🚀 3 分钟体验参考 Demo

1. 阅读 [demo by Ge Xiang/README.md](demo%20by%20Ge%20Xiang/README.md)，按角色定位各自参考模块。
2. 浏览器双击 [stage_template.html](demo%20by%20Ge%20Xiang/02_Templates/stage_template.html)，体验 2D 卡通人走动/伸手推离子/举教鞭与高潮三明治分层。
3. 浏览器双击 [classroom_player.html](demo%20by%20Ge%20Xiang/02_Templates/classroom_player.html)，体验课堂末帧自动暂停与空格/翻页笔续播。
4. 进入 `demo by Ge Xiang` 目录运行契约校验：`python engine/validate_timeline.py schema/example_timeline.json`

### 📖 按需深入文档

- 系统分层、双层数字人、双倍速与 9:16 Preset → [docs/architecture.md](docs/architecture.md)
- `script_timeline.json` 契约字段与卡通人动作手册 → [docs/cue-schema.md](docs/cue-schema.md)
- 三人分工边界、2 周合龙节奏与毕业论文 A/B 实验 → [docs/student-roles.md](docs/student-roles.md)
- 早期 `workflow/` PDF 勘误与避坑 → [docs/legacy-notes.md](docs/legacy-notes.md)

---

<a id="english"></a>

## 🌐 English Overview

### 🏗️ Core Pipeline

MAGIC decouples educational video production into a contract-driven workflow powered by a single `script_timeline.json`:
1. **Upstream Script & Semantic Cues (`01_Prompts/`)**: Converts Materials Chemistry concepts into spoken scripts anchored by `trigger_text` (no manual timestamp guessing).
2. **Dual-Tier Avatars & Alignment (`engine/`)**: Uses an in-stage **2D procedural cartoon rig** (`walk_to`, `reach_to`, `point_at`) for ~80% routine narration (audio-only lip-sync) and composites **HD biometric avatars** with **4K AI cinematic B-roll** via 3-layer FFmpeg sandwich compositing for ~20% climax moments.
3. **Deterministic Dual-Speed Delivery**: Playwright steps `window.MAGIC_STAGE.renderAt(t)` frame-by-frame into FFmpeg to output both a **normal-speed segmented Classroom Package** (auto-pausing on end frames via offline `classroom_player.html`) and a **fast-paced concatenated Social Release** (`16:9` / `9:16` preset).

### 📂 Repository Map (Progressive Disclosure)

| Path | Purpose | Notes |
| :--- | :--- | :--- |
| [AGENTS.md](AGENTS.md) | Concise project rules & redlines for AI coding assistants | Read first before editing |
| [CHANGELOG.md](CHANGELOG.md) | Structured release & architecture decision log | Keep a Changelog format |
| [docs/](docs/) | Deep-dive specs (`architecture`, `cue-schema`, `student-roles`, `legacy-notes`) | Read on demand |
| [demo by Ge Xiang/](demo%20by%20Ge%20Xiang/) | **⭐ Reference V1 Engine & Runnable Demo** by the supervisor | Primary reference for students |
| [archive/](archive/) | Read-only archive of Week-1 prototypes & early `workflow/` PDFs | See [archive/README.md](archive/README.md) |

### 🚀 Quick Start (Offline, 3 Minutes)

1. Open [demo by Ge Xiang/README.md](demo%20by%20Ge%20Xiang/README.md) for the role-by-role reference guide.
2. Double-click [stage_template.html](demo%20by%20Ge%20Xiang/02_Templates/stage_template.html) in Chrome/Edge to preview deterministic cartoon-avatar interactions and sandwich layers.
3. Double-click [classroom_player.html](demo%20by%20Ge%20Xiang/02_Templates/classroom_player.html) to test auto-pausing classroom playback.
4. Validate the contract inside `demo by Ge Xiang/`: `python engine/validate_timeline.py schema/example_timeline.json`

---

## 📜 开源协议 / License

- **引擎代码、模板与提示词库 / Code, Templates & Prompts**: [GNU GPL v3.0](LICENSE)
- **材料化学教案脚本、分镜与师生数字人示范视频 / Courseware Scripts & Avatar Videos**: [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh)（所有出镜师生生物特征均已获本人明确授权 / All biometric likeness & voice assets are explicitly authorized）。
