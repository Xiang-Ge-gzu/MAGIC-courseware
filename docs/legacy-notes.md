# 🧯 历史资料归档与技术勘误（Legacy Notes）

> 📌 仓库早期资料已统一迁入 [archive/](../archive/) 只读归档，**不再作为当前引擎开发规范**。本清单明确标出早期文档中已过时或存在技术误导的条目，防止大家踩坑。

---

## 1. ⚠️ [archive/workflow/协作建议.pdf](../archive/workflow/协作建议.pdf) 逐条勘误

该 18 页文档为立项初期与 Gemini 的探索对话，GitHub Desktop 协作与“1 周破冰作业”已完成使命，以下 **6 处内容已废弃或有技术硬伤**：

1. **🚫 90 分钟离线 HTML 教案路线（全文，如第 2、14 页）**  
   已废弃。现行路线彻底定调为**视频生成引擎**，输出分段确定性 MP4 + 课堂断点播放器 + 合并发布版。

2. **🚫 CSS 混合模式去背（第 5 页）**  
   **严重技术错误**。CSS `mix-blend-mode` 会让数字人头发与衣物变透明鬼影；人像去背必须走 **FFmpeg `chromakey` 绿幕抠像**或 **Alpha 透明通道视频**。

3. **🚫 把 MP4 传到 B 站做 `<video src>` 外链（第 5、15 页）**  
   **不可行**。B 站与主流网盘有防盗链和分片鉴权，不提供直链 MP4；大文件统一走 `.gitignore` + 网盘同步 + GitHub Releases。

4. **🚫 竞品仅看 PPT 课件工具（第 6–8 页）**  
   已更新。视频生成引擎的真正行业对标是 **Remotion**、**Motion Canvas**、**Manim**（见 [architecture.md](architecture.md)）。

5. **🚫 GPL-3.0 禁止商业卖课（第 10 页）**  
   表述不准确。GPL-3.0 允许商用（仅要求修改分发代码时开源）；真正限制教学内容非商用的是 **CC BY-NC-SA 4.0**。

6. **🚫 每次把整个 HTML 反复喂给 AI（第 17 页）**  
   极易翻车。单文件超 1500 行后上下文会丢失功能，现行规范将**固定舞台内核（`stage_runtime.js` / `avatar_rig.js`）**与**场景时间轴（`script_timeline.json`）**解耦。

---

## 2. ✅ [archive/workflow/功能亮点.pdf](../archive/workflow/功能亮点.pdf) 现行落地映射

- **⚙️ 可复用工作流 / 封装软件** → 通过 `engine/render_video.py` 命令行闭环实现，后期易套本地 Web 控制台。
- **🔌 可离线** → **成品交付与渲染期 100% 离线**（零外网 CDN），仅上游 AI 脚本/空镜生成按需联网。
- **📐 适配抖音 + 教学投屏长宽比** → 核心舞台统一锁定 **16:9**，抖音 **9:16** 通过 FFmpeg 布局 Preset 封装。
- **⚡ 双速度文件输出** → 已纳入 V1 核心契约（`classroom` / `social_fast` 双时间轴分别重渲，杜绝暴力变速鬼畜）。
- **🔀 拓展：HTML 反嵌 MP4 分支视频** → 可基于 `classroom_player.html` 分段播放器低成本扩展。
- **🎥 拓展：第一人称运镜看电池内部** → 降维落地为 **2.5D 景深推拉 + AI 电影级首尾帧钻入空镜**，避开重型 3D 建模大坑。

---

## 3. 🛠️ 第 1 周破冰作业中的避坑复盘

- **⚠️ `archive/LiaoShaoxiong/index .html`**：文件名含空格，且把 MP4/WAV 以 Base64 硬编码进 HTML（372 KB）；正式引擎中**严禁**此做法。
- **⚠️ `archive/chenzhaoyang/diamond_thin_film_courseware.html`**：材料化学建模很棒，但视频窗进入曲线页时自动折叠躲开图表；正式引擎中改为**数字人与元素同框互动**。
- **✅ `archive/demo/index.html`**：坐标锁定思路已升级吸纳进 `demo by Ge Xiang/02_Templates/stage_template.html`，并已修复原版镜头缩放态 `[D]` 坐标拾取偏移 Bug。
