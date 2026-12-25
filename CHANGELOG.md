# 📝 Changelog · 项目修改日志

本项目日志遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/) 规范，并采用**渐进式披露**：顶部只看最新里程碑，细则按需链接至 `docs/`。

> 🔔 **协作约定**：凡涉及架构、契约、模板或引擎能力的 PR，合并前请在 `[Unreleased]` 下追加一条简洁记录。

---

## 🚧 [Unreleased]

### 🎯 近期计划（Planned）
- **🧪 确定长示范 Demo 选题**：三位同学研读 [demo by Ge Xiang/](demo%20by%20Ge%20Xiang/) 参考原型，确定统一材料化学专题与 A/B 对照组。
- **🎙️ 接入高清数字人与强制对齐**：LIAO 敲定绿幕/Alpha 数字人工具，跑通 `trigger_text` 毫秒时间码自动回填。
- **🎬 第 2 周端到端垂直切片**：产出首个 15 秒实测成片（常规卡通人互动 + 高潮电影级空镜与高清数字人三明治合成）。

### ✨ 新增内容（Added）
- **🎨 ZHAO 自研舞台骨架（[workspace/02_stage_zhao/](workspace/02_stage_zhao/)）**：新增 `theme.css`、`stage_template.html`、`avatar_rig.js`、`stage_runtime.js`、`classroom_player.html`、`default_timeline.js` 与底图 `assets/bg.png`；`renderAt(t)` 隐藏态全量复位、聚光标签真实测宽、`handoff_hd` 按 `fade_ms` 确定性淡出，离线 `file://` 零报错零外网请求。
- **📜 正式契约落地（[workspace/schema/](workspace/schema/)）**：建立正式版 `script_timeline.schema.json` 与指向自研舞台的 `example_timeline.json`。

### 🔧 调整优化（Changed）
- **🧊 契约冻结提案 C-1~C-7（待 CHEN / LIAO 三方确认）**：保持 `schema_version: "1.0.0"`；新增可选 `avatar.fade_ms`；补充 `prop_id` / `drag_to` / `mood` / 视频底图 / `cue_times` 语义说明；对 `stage / avatar / cue / segment / backdrop / hd_avatar / camera / spotlight / rect / profileConfig / timingProfile` 启用 `additionalProperties: false`；同步更新 [docs/cue-schema.md](docs/cue-schema.md) 与 [workspace/schema/README.md](workspace/schema/README.md)。
- **🐛 修复高潮段 Cue 切换卡通人闪回**：`stage_runtime.js` 在前一个 Cue 为 `handoff_hd` 时保持高清态，不再重复淡出；`tests/check_stage.py` 新增 `seg=1&t=2850` 回归检查；`classroom_player.html` 的 `<video>` 恢复 `controls` 属性。
- **🧩 契约通用扩展字段**：`cue.stage` 新增可选 `scene_type`（string）与 `params`（object），供非电池专题场景复用；同步更新 [docs/cue-schema.md](docs/cue-schema.md)。

---

## 🚀 [0.2.0] - 2026-12-20

### 🧭 核心路线定调（Architecture Pivot）
1. **🎬 彻底定调为视频生成引擎**  
   放弃早期“90 分钟离线网页教案”路线（已归档至 [archive/](archive/)，勘误见 [docs/legacy-notes.md](docs/legacy-notes.md)），专注材料化学数字人交互视频生成引擎。

2. **⚡ 双模输出与双倍速重渲**  
   确立分段确定性渲染管线——同步支持**课堂常速分段版（含末帧自动暂停本地播放器）**与**发布高速合并版（一期 16:9，抖音 9:16 采用 Preset 封装）**。

3. **🧑‍🏫 双层数字人与三明治分层**  
   确立“80% 舞台内置 2D 卡通动作库 + 20% 高潮电影级空镜与高清写实数字人三明治合成”架构，并预留毕业论文三人 `ab_experiments/` 对照位。

### ✨ 新增内容（Added）
- **🛠️ 学生独立开发区 [workspace/](workspace/)**：物理隔离导师只读示范区 `demo by Ge Xiang/`，按三人软件工程产出 1 对 1 建立 `01_prompts_chen/`、`02_stage_zhao/`、`03_av_engine_liao/`（显性沉淀 LIAO 的音字对齐、抠像、压片引擎与评测脚本）、`04_projects/` 与 `schema/`。
- **🌐 GitHub Pages 在线试玩**：新增 `.nojekyll` 并接入在线可玩的演播舞台与课堂断点播放器链接。
- **📖 渐进式披露文档体系**：新增 [AGENTS.md](AGENTS.md)、[CHANGELOG.md](CHANGELOG.md) 与 `docs/` 四份按需细则，并在 `README.md` 置顶渐进式披露铁律。
- **⭐ 导师参考引擎目录 [demo by Ge Xiang/](demo%20by%20Ge%20Xiang/)**：集中提供可离线运行的完整 V1 参考实现（含唯一契约 `schema/`、提示词链 `01_Prompts/`、带 2D 卡通动作库与课堂断点播放器的 `02_Templates/`、工程与 A/B 模板 `03_Projects/`、以及轻量 Python 压片机 `engine/`）。
- **🗄️ 历史归档目录 [archive/](archive/)**：归档第 1 周破冰作业、早期 `demo/` 与 `workflow/` PDF，附 [archive/README.md](archive/README.md)。

### 🔧 调整优化（Changed）
- **🌐 重构中英双语 [README.md](README.md)**：置顶 6 条 Git 协作与文档铁律，中英文 1:1 对齐，并采用清爽的 Emoji 标题卡片排版。
- **🛡️ 强化 [.gitignore](.gitignore)**：通配阻断任意目录下的渲染中间帧、大体积音视频与 Python 缓存进入仓库。

---

## 🕰️ [0.1.0] - 2026-12-10（历史基线，已归档至 `archive/`）

### ✨ 初始里程碑（Added）
- **🏁 立项初始化**：建立仓库、GPL-3.0 协议与 `workflow/` 原始需求/协作建议 PDF。
- **🧪 早期舞台原型**：创建 16:9 手动卡点混合渲染原型（`archive/demo/`）。
- **🎓 第 1 周破冰验收**：三位同学提交各自独立交互网页与本地视频嵌入原型（`archive/chenzhaoyang/`、`archive/zhaojy/`、`archive/LiaoShaoxiong/`）。
