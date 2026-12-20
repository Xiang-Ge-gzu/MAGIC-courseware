# ⭐ demo by Ge Xiang — 导师示范引擎原型（🔒 全员只读参考）

> 🔒 **只读边界提醒**：本目录是导师（Ge Xiang）联合 AI 搭建的 **V1 参考示范实现**，仅供学习、体验和借鉴架构。**请勿在本目录内提交或修改学生作品！** 三位同学的正式开发请一律进入根目录 [workspace/](../workspace/) 各自的专属工位。

---

## 🎯 参照关系（看这里学 → 去 `workspace/` 做）

1. **✍️ 学生 CHEN（内容编排与提示词链）**  
   - **参考本目录**：[01_Prompts/](01_Prompts/) 与 [schema/](schema/)
   - **正式开工去**：[workspace/01_prompts_chen/](../workspace/01_prompts_chen/)

2. **🎨 学生 ZHAO（演播舞台与交互动作库）**  
   - **参考本目录**：[02_Templates/](02_Templates/)
   - **正式开工去**：[workspace/02_stage_zhao/](../workspace/02_stage_zhao/)

3. **🎬 学生 LIAO（音字对齐、抠像与压片合成引擎）**  
   - **参考本目录**：[engine/](engine/) 与 [04_Final_Videos/](04_Final_Videos/)
   - **正式开工去**：[workspace/03_av_engine_liao/](../workspace/03_av_engine_liao/)

4. **🧪 全员合龙与论文 A/B 实验**  
   - **参考本目录**：[03_Projects/demo_template/](03_Projects/demo_template/)
   - **正式开工去**：[workspace/04_projects/](../workspace/04_projects/) 与 [workspace/schema/](../workspace/schema/)

---

## 🚀 3 分钟直接体验参考 Demo（零环境安装）

1. **🧑‍🏫 体验 2D 卡通人交互舞台**  
   👉 [**点此在线试玩**](https://xiang-ge-gzu.github.io/MAGIC-courseware/demo%20by%20Ge%20Xiang/02_Templates/stage_template.html) 或本地双击 [02_Templates/stage_template.html](02_Templates/stage_template.html)，点「▶ 预览播放」或拖动进度条，观察第 1 节卡通人走动伸手推锂离子、第 2 节切高潮高清槽位、第 3 节举激光教鞭指向回流；切换「合层 / 仅底图 / 仅透明前景」看清三明治结构，按 `[D]` 体验修复后的精准坐标拾取。

2. **⏸️ 体验课堂断点演播器**  
   👉 [**点此在线体验**](https://xiang-ge-gzu.github.io/MAGIC-courseware/demo%20by%20Ge%20Xiang/02_Templates/classroom_player.html) 或本地双击 [02_Templates/classroom_player.html](02_Templates/classroom_player.html)，点击模拟播完按钮，体验“自动停在末帧弹出课堂提问 → 按空格或翻页笔进下一节”。

3. **⚙️ 体验契约校验与压片机干跑**  
   在 `demo by Ge Xiang` 目录下执行下面两条命令（无需装 Playwright/FFmpeg 即可验证）：
   ```powershell
   python engine/validate_timeline.py schema/example_timeline.json
   python engine/render_video.py schema/example_timeline.json --profile classroom --dry-run
   ```

---

## 📂 示范样本内部结构

- 🧩 `schema/` — 唯一 JSON 契约规范与 3 分段示范时间轴
- ✍️ `01_Prompts/` — 脚本/Cue 生成与 4K 电影级无字空镜提示词范例
- 🎨 `02_Templates/` — 16:9 演播舞台母版、2D 卡通动作库与课堂断点播放器范例
- 🧪 `03_Projects/demo_template/` — 独立长示范工程模板与 `ab_experiments/` 对照范例
- 📦 `04_Final_Videos/` — 渲染输出目录规范范例
- ⚙️ `engine/` — 零依赖契约校验器与 Playwright + FFmpeg 压片机范例
- 🖼️ `assets/bg.png` — 本参考 Demo 自带的独立底图素材
