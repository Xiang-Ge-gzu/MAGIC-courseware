# 🛠️ workspace — 学生团队正式开发与产出区

> ✅ **施工边界红线**：三位同学的日常开发、代码提交与毕业设计正式产出**一律在本目录内完成**；严禁修改 `demo by Ge Xiang/`（导师只读示范）与 `archive/`（历史归档）。

---

## 📂 工位划分（三人软件工程产出 1 对 1 显性化）

1. **✍️ [01_prompts_chen/](01_prompts_chen/)（学生 CHEN 专属）**  
   负责教材转口语逐字稿 Prompt 链、语义锚点 `trigger_text` 编排规范、4K 无字空镜 Prompt 与上游草稿自检。

2. **🎨 [02_stage_zhao/](02_stage_zhao/)（学生 ZHAO 专属）**  
   负责 16:9 演播舞台运行时（`renderAt(t)`）、2D 卡通数字人动作库、材料化学可视化组件与离线课堂断点播放器。

3. **🎬 [03_av_engine_liao/](03_av_engine_liao/)（学生 LIAO 专属）**  
   负责常速/高速配音与高潮高清数字人预处理脚本、**音字毫秒级强制对齐回填工具**、**FFmpeg 三明治抠像与 9:16 压片引擎**，以及音画同步/算力对比评测脚本。

4. **🤝 [04_projects/](04_projects/)（三方合龙交付区）**  
   存放统一的较长材料化学正式示范 Demo（主时间轴与素材占位），以及三位同学各自的 `ab_experiments/` 正反技术路线对照实验配置。

5. **📜 [schema/](schema/)（三方唯一接口契约）**  
   共同维护正式版 `script_timeline.schema.json`；任何字段调整须三方同步并登记到根目录 [CHANGELOG.md](../CHANGELOG.md)。

> 📦 **大文件输出约定**：本地渲染出的 `.mp4` 与中间帧统一输出至被 `.gitignore` 自动屏蔽的 `build_out/` 目录，定稿高清成片上传至 GitHub 仓库右侧 **Releases**。
