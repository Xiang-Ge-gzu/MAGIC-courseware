# ✨ MAGIC: Multi-Avatar Generative Interactive Courseware Engine

> 面向材料化学科普与高校教学的**数字人交互视频生成引擎**：以原生 HTML 为可编程演播中间层，融合**程序化 2D 卡通数字人动作交互**与**高潮电影级高清数字人三明治合成**，通过轻量 Python 压片机确定性输出**课堂断点常速版**与**新媒体高速发布版**。

---

## 🏗️ 核心流水线

```mermaid
flowchart LR
    A["脚本 + 语义锚点 Cue (CHEN)"] --> B["配音 / 高潮数字人 + 毫秒对齐 (LIAO)"]
    B --> C["script_timeline.json (唯一契约)"]
    C --> D["HTML 演播舞台 + 2D 卡通动作库 (ZHAO)"]
    D --> E["Python 压片机 (Playwright + FFmpeg)"]
    E --> F1["课堂常速版: 分段 MP4 + 断点播放器"]
    E --> F2["发布高速版: 合并 MP4 (16:9 / 9:16)"]
```

## 📂 仓库导航（渐进式阅读）

| 目录 / 文件 | 用途 | 读者 / 说明 |
| :--- | :--- | :--- |
| [AGENTS.md](AGENTS.md) | AI 编程助手总规约与红线（**< 60 行**） | Trae / Cursor / Agent |
| [CHANGELOG.md](CHANGELOG.md) | 项目版本演进与关键架构决策日志 | 导师 & 全员 |
| [docs/](docs/) | 按需展开的细则：架构、契约、分工与 A/B 实验、历史勘误 | 按模块按需查阅 |
| [demo by Ge Xiang/](demo%20by%20Ge%20Xiang/) | **⭐ 导师参考引擎与示范 Demo**（含可运行舞台、2D 卡通动作库、课堂断点播放器、契约与压片机） | **三位同学重点参考此目录！** |
| [archive/](archive/) | 第 1 周破冰作业与立项初期 `workflow/` 旧资料只读归档 | 仅作历史回溯，见 [archive/README.md](archive/README.md) |

## 🚀 3 分钟体验参考 Demo（学生必看）

1. **先看参考目录总览**：阅读 [demo by Ge Xiang/README.md](demo%20by%20Ge%20Xiang/README.md)，按角色定位各自参考代码。
2. **预览演播舞台与卡通人交互**：浏览器双击 [demo by Ge Xiang/02_Templates/stage_template.html](demo%20by%20Ge%20Xiang/02_Templates/stage_template.html)，体验 `walk_to` / `reach_to` / `point_at` 与高潮三明治分层。
3. **体验课堂断点播放**：双击 [demo by Ge Xiang/02_Templates/classroom_player.html](demo%20by%20Ge%20Xiang/02_Templates/classroom_player.html)，体验末帧自动暂停与空格/翻页笔续播。
4. **运行契约校验与压片机干跑**（进入 `demo by Ge Xiang` 目录执行）：
   `python engine/validate_timeline.py schema/example_timeline.json`

## 📖 按需深入文档

- 三明治分层、双层数字人、双倍速与 9:16 Preset → [docs/architecture.md](docs/architecture.md)
- `script_timeline.json` 契约字段与卡通人动作手册 → [docs/cue-schema.md](docs/cue-schema.md)
- 三人职责边界、2 周合龙节奏与 A/B 对比实验 → [docs/student-roles.md](docs/student-roles.md)
- 早期 `workflow/` PDF 资料勘误与避坑 → [docs/legacy-notes.md](docs/legacy-notes.md)

## 🌿 Git 协作与文档铁律（6 条）

1. **严禁直推 `main`**：每人固定在个人分支开发（如 `dev-姓名拼音`），完成后提 Pull Request 经导师审核合并。
2. **开工先同步**：每天动工前先拉取/合并最新 `main` 到个人分支，避免基于旧版本冲突。
3. **严禁大文件进库**：渲染帧、成片 `.mp4`、未压缩音频均走 `.gitignore`，大素材走网盘或 GitHub Releases。
4. **严守责任区**：只改自己负责目录；修改公共契约或引擎底座须先同步全员并更新 [CHANGELOG.md](CHANGELOG.md)。
5. **命名规范**：学生新建代码、脚本与素材路径**禁止包含空格**（`demo by Ge Xiang/` 为导师示范特例目录）。
6. **根目录渐进式披露**：根目录下需要人或 AI 阅读的文件（如 `README.md`、`AGENTS.md`、`CHANGELOG.md`）必须采用**渐进式披露架构**——首页极简提炼、控制篇幅，详细设计与手册一律下沉到 `docs/` 按需链接，让人和 AI 都读得过来、读得懂。

## 📜 开源协议

- **引擎代码、模板与提示词库**：遵循根目录 [LICENSE](LICENSE)（GNU GPL v3.0）。
- **材料化学教案脚本、分镜与师生数字人示范视频**：遵循 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh)；出镜师生生物特征均已获本人明确授权。
