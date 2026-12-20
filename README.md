# ✨ MAGIC: Multi-Avatar Generative Interactive Courseware Engine

[🇨🇳 中文说明](#中文说明) | [🌐 English Overview](#english) | [📝 更新日志 / Changelog](CHANGELOG.md) | [🎬 在线演播舞台 Demo](https://xiang-ge-gzu.github.io/MAGIC-courseware/demo%20by%20Ge%20Xiang/02_Templates/stage_template.html)

> **面向材料化学科普与教学的确定性数字人交互视频生成引擎** — 原生 HTML 舞台 + 2D 卡通动作库 + 高潮电影级高清数字人三明治合成 + Python 压片机。  
> **A deterministic digital-avatar interactive video generation engine for Materials Chemistry education & outreach** — native HTML stage + 2D cartoon action rig + HD climax sandwich compositing + lightweight Python renderer.

---

## 📁 毕设项目 Git 协作与文档铁律（动工必读）

为了保证主分支 `main` 随时稳定可运行、文档始终清晰好读，全员统一遵守以下 6 条铁律：

1. **📖 根目录渐进式披露**  
   根目录下供人或 AI 阅读的文件（`README.md`、`AGENTS.md`、`CHANGELOG.md`）必须保持精炼分层，详细设计与手册一律下沉到 `docs/` 按需跳转，让人和 AI 都读得过来、读得懂。

2. **🌿 各用各的分支（严禁直推 `main`）**  
   主分支已开启保护规则，每人固定在个人分支开发（例如 `dev-姓名拼音`），改完后发起 Pull Request 经导师审核合并。

3. **🔄 开工前先同步**  
   每次开始新功能前，先把最新 `main` 拉取/合并回自己的分支，避免基于旧版本改出大面积冲突。

4. **📦 严禁大文件进库**  
   渲染中间帧、成品 `.mp4`、未压缩音频均走 `.gitignore` 自动屏蔽，团队大素材统一走网盘或 GitHub Releases。

5. **📂 守好各自责任区（物理隔离）**  
   三位同学一律只在 [workspace/](workspace/) 下的专属目录开发（CHEN `01_prompts_chen/`、ZHAO `02_stage_zhao/`、LIAO `03_av_engine_liao/`）；**严禁修改 `demo by Ge Xiang/`（导师只读示范）与 `archive/`（归档）**，改公共契约须同步全员并在 [CHANGELOG.md](CHANGELOG.md) 登记。

6. **🏷️ 路径命名零空格**  
   学生新建的代码、脚本与素材路径**禁止包含空格**（`demo by Ge Xiang/` 为导师示范特例目录）。

---

<a id="中文说明"></a>

## 🇨🇳 中文说明

### 🏗️ 核心流水线（精简总览）

```mermaid
flowchart LR
    A["脚本 + 语义锚点 Cue (CHEN)"] --> B["配音 / 高潮数字人 + 毫秒对齐 (LIAO)"]
    B --> C["script_timeline.json (唯一契约)"]
    C --> D["HTML 演播舞台 + 2D 卡通动作库 (ZHAO)"]
    D --> E["Python 压片机 (Playwright + FFmpeg)"]
    E --> F1["课堂常速版: 分段 MP4 + 断点播放器"]
    E --> F2["发布高速版: 合并 MP4 (16:9 / 9:16)"]
```

> 🗺️ 查看含双层数字人分支与三明治分层细节的**完整端到端架构图** → [docs/architecture.md](docs/architecture.md)

### 📂 仓库导航（按需展开）

| 目录 / 文件 | 用途 | 适用对象 |
| :--- | :--- | :--- |
| 🤖 [AGENTS.md](AGENTS.md) | AI 编程助手总规约与架构红线 | Trae / Cursor / Agent 必读 |
| 📝 [CHANGELOG.md](CHANGELOG.md) | 版本演进与关键架构修改日志 | 导师 & 全员维护 |
| 📚 [docs/](docs/) | 架构、契约、分工与 A/B 实验、历史勘误细则 | 按任务按需查阅 |
| 🛠️ [workspace/](workspace/) | **✅ 学生正式开发与产出区**（CHEN / ZHAO / LIAO 三人独立工位 + 合龙区） | **三位同学只在这里干活！** |
| ⭐ [demo by Ge Xiang/](demo%20by%20Ge%20Xiang/) | **🔒 导师参考引擎与示范 Demo**（可离线运行的 V1 原型，全员只读） | 仅供体验与架构借鉴 |
| 🗄️ [archive/](archive/) | 第 1 周破冰作业与立项初期 `workflow/` 旧资料归档（只读） | 仅作历史回溯，见 [archive/README.md](archive/README.md) |

### 🚀 3 分钟体验参考 Demo

1. **🧭 先读参考导航**  
   打开 [demo by Ge Xiang/README.md](demo%20by%20Ge%20Xiang/README.md)，按 ZHAO / CHEN / LIAO 角色快速定位各自参考代码。

2. **🎬 体验锂电池演播舞台 Demo**  
   👉 [**点击直接在线试玩**](https://xiang-ge-gzu.github.io/MAGIC-courseware/demo%20by%20Ge%20Xiang/02_Templates/stage_template.html)（或本地打开 [stage_template.html](demo%20by%20Ge%20Xiang/02_Templates/stage_template.html)），观看 2D 卡通人走动、伸手推锂离子、举激光教鞭与高潮三明治分层。

3. **⏸️ 体验课堂断点演播器**  
   👉 [**点击直接在线体验**](https://xiang-ge-gzu.github.io/MAGIC-courseware/demo%20by%20Ge%20Xiang/02_Templates/classroom_player.html)（或本地打开 [classroom_player.html](demo%20by%20Ge%20Xiang/02_Templates/classroom_player.html)），体验分段播完自动停在末帧、按空格或翻页笔续播下一段。

4. **✅ 运行契约校验**  
   进入 `demo by Ge Xiang` 目录执行：`python engine/validate_timeline.py schema/example_timeline.json`

### 📖 按需深入文档

- 🧱 **架构详图与三明治分层** → [docs/architecture.md](docs/architecture.md)
- 🧩 **时间轴契约与卡通动作手册** → [docs/cue-schema.md](docs/cue-schema.md)
- 👥 **三人分工、2 周合龙与 A/B 实验** → [docs/student-roles.md](docs/student-roles.md)
- 🧯 **早期 `workflow/` 资料勘误与避坑** → [docs/legacy-notes.md](docs/legacy-notes.md)

---

<a id="english"></a>

## 🌐 English Overview

### 🏗️ Core Pipeline (High-Level)

```mermaid
flowchart LR
    A["Script + Semantic Cues (CHEN)"] --> B["Voice / HD Avatar + Alignment (LIAO)"]
    B --> C["script_timeline.json (Single Contract)"]
    C --> D["HTML Stage + 2D Cartoon Rig (ZHAO)"]
    D --> E["Python Renderer (Playwright + FFmpeg)"]
    E --> F1["Classroom Normal: Segmented MP4 + Pause Player"]
    E --> F2["Social Fast: Merged MP4 (16:9 / 9:16)"]
```

> 🗺️ View the **full end-to-end architecture diagram** (dual-tier avatars & 3-layer sandwich compositing) → [docs/architecture.md](docs/architecture.md)

### 📂 Repository Map (Progressive Disclosure)

| Path | Purpose | Audience |
| :--- | :--- | :--- |
| 🤖 [AGENTS.md](AGENTS.md) | Concise project rules & redlines for AI coding assistants | Read first before editing |
| 📝 [CHANGELOG.md](CHANGELOG.md) | Structured release & architecture decision log | Keep a Changelog format |
| 📚 [docs/](docs/) | Deep-dive specs (architecture, schema, roles, A/B experiments, errata) | Read on demand |
| 🛠️ [workspace/](workspace/) | **✅ Student Production Area** (1-to-1 folders for CHEN / ZHAO / LIAO + integration) | **Students develop here only!** |
| ⭐ [demo by Ge Xiang/](demo%20by%20Ge%20Xiang/) | **🔒 Reference V1 Engine & Runnable Demo** by the supervisor (read-only) | For reference & inspiration only |
| 🗄️ [archive/](archive/) | Read-only archive of Week-1 prototypes & early `workflow/` PDFs | See [archive/README.md](archive/README.md) |

### 🚀 Quick Start (Offline, 3 Minutes)

1. **🧭 Read the Role Guide**  
   Open [demo by Ge Xiang/README.md](demo%20by%20Ge%20Xiang/README.md) to locate the reference modules for ZHAO, CHEN, and LIAO.

2. **🎬 Preview the Li-Ion Battery Stage Demo**  
   👉 [**Launch Live Demo Online**](https://xiang-ge-gzu.github.io/MAGIC-courseware/demo%20by%20Ge%20Xiang/02_Templates/stage_template.html) (or open [stage_template.html](demo%20by%20Ge%20Xiang/02_Templates/stage_template.html) locally) to watch the 2D cartoon presenter walk over, push Li⁺ ions, point with a laser stick, and switch into HD climax sandwich mode.

3. **⏸️ Test the Classroom Breakpoint Player**  
   👉 [**Launch Live Player Online**](https://xiang-ge-gzu.github.io/MAGIC-courseware/demo%20by%20Ge%20Xiang/02_Templates/classroom_player.html) (or open [classroom_player.html](demo%20by%20Ge%20Xiang/02_Templates/classroom_player.html) locally) to test auto-pausing end frames and presenter-clicker resume.

4. **✅ Validate the Timeline Contract**  
   Inside `demo by Ge Xiang/`, run: `python engine/validate_timeline.py schema/example_timeline.json`

### 📖 Deep-Dive Documentation

- 🧱 **Full Architecture, Sandwich Compositing & Presets** → [docs/architecture.md](docs/architecture.md)
- 🧩 **Timeline Schema & 2D Cartoon Action Reference** → [docs/cue-schema.md](docs/cue-schema.md)
- 👥 **Team Boundaries, 2-Week Milestones & Thesis A/B Experiments** → [docs/student-roles.md](docs/student-roles.md)
- 🧯 **Legacy `workflow/` PDF Archive & Technical Errata** → [docs/legacy-notes.md](docs/legacy-notes.md)

---

## 📜 开源协议 / License

- ⚖️ **引擎代码、模板与提示词库 / Code, Templates & Prompts**：遵循根目录 [GNU GPL v3.0](LICENSE)
- 🎓 **材料化学教案脚本、分镜与师生数字人示范视频 / Courseware Scripts & Avatar Videos**：遵循 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh)（所有出镜师生生物特征均已获本人明确授权 / All biometric likeness & voice assets are explicitly authorized）。
