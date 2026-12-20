# AGENTS.md — AI 编程助手项目总规约

> 本项目 **MAGIC** 是面向材料化学教学与科普的**确定性数字人交互视频生成引擎**（原生 HTML 舞台 + Python/Playwright/FFmpeg 逐帧合成）。请遵循**渐进式阅读**：先看本文件红线，再按任务仅读取对应 `docs/` 文档。

## 1. 核心架构与文档红线（严禁违反）

1. **根目录渐进式披露与人类文档风格**：根目录下供人或 AI 阅读的入口文档（`README.md`、`AGENTS.md`、`CHANGELOG.md`）必须精炼分层，细则写入 `docs/` 按需索引；所有面向人类阅读的 Markdown 文档统一采用「**Emoji 图标 + 加粗短标题 + 换行简明说明**」的清爽排版。
2. **确定性优先**：所有舞台动画（镜头推拉、元素位移、卡通人动作）**必须由 `window.MAGIC_STAGE.renderAt(timeMs)` 纯函数式驱动**；禁止用不可控的 `setTimeout` 或无锚点 CSS `transition` 作主渲染逻辑。
3. **严禁 Base64 塞音视频**：不得将 `.mp4`/`.wav`/`.mp3` 转 Base64 写进 HTML；一律使用本地相对路径或时间轴引用。
4. **严禁 CSS `mix-blend-mode` 做人像去背**：高清数字人抠像必须由 FFmpeg `chromakey` 或带 Alpha 通道视频在合成层处理。
5. **零外部 CDN 依赖**：HTML 舞台与课堂播放器不得引用在线字体或外网 JS/CSS CDN，保证离线 100% 可用。
6. **大文件隔离与命名规范**：禁止提交成品 `.mp4`/中间帧至 Git；学生新建目录和文件路径禁止包含空格（`demo by Ge Xiang/` 为导师示范特例）。

## 2. 渐进式文档索引（按需读取，勿一次性全读）

| 你要做的任务 | 只读这些文件 |
| :--- | :--- |
| 查看导师搭建的完整 V1 参考引擎与示范 Demo | [demo by Ge Xiang/README.md](demo%20by%20Ge%20Xiang/README.md) |
| 理解三明治分层、双层数字人、双倍速与 9:16 Preset | [docs/architecture.md](docs/architecture.md) |
| 修改时间轴结构、新增卡通人动作或课堂断点字段 | [docs/cue-schema.md](docs/cue-schema.md) + [script_timeline.schema.json](demo%20by%20Ge%20Xiang/schema/script_timeline.schema.json) |
| 查看三人职责边界、2 周里程碑或毕业论文 A/B 实验 | [docs/student-roles.md](docs/student-roles.md) |
| 核查 `archive/` 历史破冰作业与早期 PDF 勘误 | [archive/README.md](archive/README.md) + [docs/legacy-notes.md](docs/legacy-notes.md) |

## 3. 仓库分区与修改边界（严禁越界）

- `workspace/01_prompts_chen/` → **CHEN**（教材转脚本/Cue 提示词链、空镜 Prompt 与上游校验）
- `workspace/02_stage_zhao/` → **ZHAO**（16:9 舞台运行时、2D 卡通动作库、可视化组件与课堂播放器）
- `workspace/03_av_engine_liao/` → **LIAO**（配音/高清数字人预处理、音字强制对齐回填、FFmpeg 三明治抠像与压片引擎、评测脚本）
- `workspace/04_projects/` & `workspace/schema/` → **三方合龙区与正式契约**（修改契约须三方同步并更新 `CHANGELOG.md`）
- `demo by Ge Xiang/` → **🔒 导师 V1 参考示范引擎（只读！学生与 AI 严禁向此目录写入新作品或修改）**
- `archive/` → **🔒 历史破冰作业与立项初期 PDF 归档（只读，勿修改）**
- `docs/` & `CHANGELOG.md` → 公共架构、契约、分工文档与版本修改日志

## 4. 变更前最小自检清单

- [ ] 根目录入口文档保持精简，遵守渐进式披露
- [ ] 舞台页面在 `file://` 下离线打开控制台零报错，且 `MAGIC_STAGE.renderAt(t)` 任意跳帧可复现
- [ ] 修改契约后运行 `validate_timeline.py` 返回退出码 0，并更新 [CHANGELOG.md](CHANGELOG.md)
