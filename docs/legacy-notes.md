# 历史资料归档与技术勘误（Legacy Notes）

仓库中 [archive/workflow/](../archive/workflow/)、[archive/demo/](../archive/demo/) 及 `archive/chenzhaoyang/`、`archive/zhaojy/`、`archive/LiaoShaoxiong/` 已统一迁入 [archive/](../archive/) 作为历史演进档案，**不再作为当前引擎开发规范**。本清单记录早期材料中已过时或存在技术误导的条目，防止新同学与 AI 误用。

---

## 1. [archive/workflow/协作建议.pdf](../archive/workflow/协作建议.pdf) 勘误表

该 18 页文档为立项前期与 Gemini 的探索对话，其中 GitHub Desktop 协作与“1 周破冰作业”已完成历史使命，但以下 **6 处内容已失效或存在技术错误**：

| 位置 | 原文说法 | 勘误与现行规范 |
| :--- | :--- | :--- |
| 全文（如第 2、14 页） | 最终交付物为“90 分钟离线 HTML 交互教案”，按 `lesson_01.html` / `lesson_02.html` 拆页 | **已废弃**。现行路线彻底定调为**视频生成引擎**，输出分段确定性 MP4 + 课堂断点播放器 + 合并发布版。 |
| 第 5 页 | “纯色背景方便 **CSS 混合模式**去背” | **技术错误**。CSS `mix-blend-mode` 会导致数字人头发/衣物透明鬼影。现行规范统一使用 **FFmpeg `chromakey` 绿幕抠像**或 **Alpha 透明通道视频**。 |
| 第 5、15 页 | “把 MP4 传到 B 站复制外链填进 `<video src>`” | **不可行**。B 站与主流网盘有防盗链和分片鉴权，不提供直链 MP4。大文件统一走本地 `.gitignore` + 网盘同步 + GitHub Releases。 |
| 第 6–8 页 | 竞品仅调研 `autoppt`、`openclaw-slides`、`easegen` | **对标更新**。视频生成引擎的真正行业对标是 **Remotion**、**Motion Canvas**、**Manim**（见 [architecture.md](architecture.md)）。 |
| 第 10 页 | “防商业培训机构白嫖卖课选 GPL-3.0” | **表述不准确**。GPL-3.0 允许商用（仅要求修改分发代码时开源）；真正限制非商用的是课程内容采用的 **CC BY-NC-SA 4.0**。 |
| 第 17 页 | “把整个 `lesson_template.html` 每次喂给 AI 修改” | **易翻车**。单文件超过 1500 行后上下文极易漂移，现行规范将**引擎底座（`stage_runtime.js` / `avatar_rig.js`）**与**场景配置（`script_timeline.json`）**彻底解耦。 |

---

## 2. [archive/workflow/功能亮点.pdf](../archive/workflow/功能亮点.pdf) 落地口径映射

| 原需求 | 现行落地状态 |
| :--- | :--- |
| 可复用工作流（尝试封装软件） | 通过 `engine/render_video.py` 命令行闭环实现，后续可低成本套本地 Web 控制台 |
| 可离线 | **成品交付与渲染期 100% 离线**（零外网 CDN）；仅上游 AI 脚本/空镜生成按需联网 |
| 适配抖音 + 教学投屏长宽比 | 核心舞台统一锁定 **16:9**；抖音 **9:16** 通过 FFmpeg 布局 Preset 封装 |
| 可选输出双速度文件 | **核心亮点已纳入 V1 契约**：通过 `classroom` / `social_fast` 双套时间轴分别重渲，杜绝暴力变速鬼畜 |
| 拓展：HTML 反嵌 MP4 分支视频 | 可直接基于 `02_Templates/classroom_player.html` 分段播放器低成本扩展 |
| 拓展：第一人称运镜看电池内部 | 降维落地为 **2.5D 景深推拉 + AI 电影级首尾帧钻入空镜视频**，避开重型 3D 建模坑 |

---

## 3. 第 1 周破冰作业中需纠正的工程习惯

- `LiaoShaoxiong/index .html`：文件名含空格，且将 MP4/WAV 以 **Base64 硬编码进 HTML**（372 KB）。正式引擎中**严禁**此做法。
- `chenzhaoyang/diamond_thin_film_courseware.html`：材料化学专业建模质量优秀，但属于多页滚动网页，且视频窗在进入曲线页时自动折叠躲避曲线；正式引擎中改为**数字人与元素同框互动**。
- `archive/demo/index.html`：视觉与坐标绑定思路已吸收进 `demo by Ge Xiang/02_Templates/stage_template.html`，并已修复原版在镜头缩放状态下 `[D]` 坐标拾取器偏移的 Bug。
