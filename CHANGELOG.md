# Changelog

本项目修改日志遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/) 规范，并采用**渐进式披露**：顶部只呈现最新里程碑摘要，技术细则链接至 `docs/`。

> **协作约定**：凡涉及架构、契约、模板或引擎能力变更的 PR，合并前必须在 `[Unreleased]` 对应分类下新增简洁记录。

---

## [Unreleased]

### Planned
- 三位同学研读 [demo by Ge Xiang/](demo%20by%20Ge%20Xiang/) 参考原型，确定统一材料化学长示范 Demo 选题。
- 完成 LIAO 高清数字人工具选型（绿幕 / Alpha 透明通道）与音字强制对齐脚本接入。
- 第 2 周跑通首个 15 秒端到端垂直切片成片（常规卡通人互动 + 高潮电影级空镜与高清数字人三明治合成）。

---

## [0.2.0] - 2026-12-20

### Architecture Pivot（核心路线定调）
- **定位收口**：彻底定调为**材料化学数字人交互视频生成引擎**；将早期 `workflow/协作建议.pdf` 的“90 分钟离线网页教案”路线降级归档至 [archive/](archive/)（详见 [docs/legacy-notes.md](docs/legacy-notes.md)）。
- **双输出 & 双倍速**：确立分段确定性渲染 MP4 管线——输出**课堂常速版（分段 MP4 + 末帧自动暂停本地播放器）**与**发布高速版（合并 MP4，一期 16:9，抖音 9:16 采用 Preset 封装）**。
- **双层数字人 + 三明治分层**：确立“常规 80% 舞台内置程序化 2D 卡通人动作库 + 高潮 20% 高清写实数字人视频 + AI 电影级空镜底层 + 精准前景标注层”架构。
- **毕业论文实验位**：在工程模板与时间轴契约中引入三人正/反技术路线 `ab_experiments/` 对照位。

### Added
- **渐进式披露文档体系**：新增 [AGENTS.md](AGENTS.md)、[CHANGELOG.md](CHANGELOG.md) 与 `docs/`（`architecture.md`、`cue-schema.md`、`student-roles.md`、`legacy-notes.md`）；并在 `README.md` Git 铁律中明确根目录人/AI 文档须遵循渐进式披露架构。
- **导师参考引擎示范目录 [demo by Ge Xiang/](demo%20by%20Ge%20Xiang/)**：集中收纳完整可离线运行的 V1 参考实现，含唯一契约 `schema/`、标准化提示词 `01_Prompts/`、带 2D 卡通动作库与三明治分层及课堂断点播放器的 `02_Templates/`、工程与 A/B 实验模板 `03_Projects/demo_template/`、以及轻量 Python 校验/压片机 `engine/`。
- **历史归档目录 [archive/](archive/)**：归档第 1 周三位同学破冰作业（`chenzhaoyang/`、`zhaojy/`、`LiaoShaoxiong/`）、早期手动舞台原型 `demo/` 及立项 `workflow/` PDF，并附 [archive/README.md](archive/README.md) 说明。

### Changed
- 精简重构 [README.md](README.md)（保持极简目录与渐进式导航），消除旧文档间路线冲突，新增根目录渐进式披露铁律。
- 强化 [.gitignore](.gitignore)，通配阻断任意目录下渲染中间帧、大体积音视频与 Python 缓存进入 Git。

---

## [0.1.0] - 2026-12-10（历史基线，已归档至 `archive/`）

### Added
- 立项初始化仓库、GPL-3.0 协议与 `workflow/` 原始需求/协作建议 PDF。
- 混合渲染 16:9 演播舞台初始原型（`archive/demo/`）。
- 三名本科生第 1 周破冰实战原型提交（`archive/chenzhaoyang/`、`archive/zhaojy/`、`archive/LiaoShaoxiong/`）。
