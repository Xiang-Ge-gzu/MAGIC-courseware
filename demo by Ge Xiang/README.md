# demo by Ge Xiang — 导师示范引擎原型与三方开发参考

> 本目录由导师（Ge Xiang）联合 AI 生成，提供一套**可离线运行的 MAGIC 视频生成引擎 V1 参考实现**，用于向三位同学直观展示**三方唯一契约、2D 卡通数字人动作交互、高潮电影级三明治分层、课堂断点播放与轻量 Python 压片机**的完整闭环。

## 🌟 三位同学怎么参考本目录？

| 成员 | 重点参考位置 | 核心学习与复用点 |
| :--- | :--- | :--- |
| **学生 ZHAO**（舞台与交互） | [02_Templates/](02_Templates/) | 学习 `stage_runtime.js` 如何暴露确定性纯函数 `window.MAGIC_STAGE.renderAt(t)`、`avatar_rig.js` 如何用 SVG 实现 `walk_to`/`reach_to`/`point_at` 丰富动作、`theme.css` 如何做 `bg`/`fg` 透明前景分离，以及 `classroom_player.html` 的末帧自动暂停逻辑 |
| **学生 CHEN**（脚本与提示词） | [01_Prompts/](01_Prompts/) + [schema/](schema/) | 参考标准化脚本/空镜提示词链，严格按 [schema/script_timeline.schema.json](schema/script_timeline.schema.json) 输出带语义锚点 `trigger_text` 与 `pause_after_in_classroom` 断点的草稿时间轴 |
| **学生 LIAO**（音视频与合成） | [engine/](engine/) + [04_Final_Videos/](04_Final_Videos/) | 参考 [engine/validate_timeline.py](engine/validate_timeline.py) 与 [engine/render_video.py](engine/render_video.py) 的双倍速时间码消费、Playwright 逐帧抓取、FFmpeg `chromakey`/Alpha 三明治合成以及 9:16 Preset 封装 |
| **毕业论文 A/B 实验** | [03_Projects/demo_template/](03_Projects/demo_template/) | 参考 `ab_experiments/` 目录约定，为正式长 Demo 设计“正/反技术路线对比”对照实验 |

## 🚀 3 分钟直接体验参考 Demo（零安装）

1. **体验演播舞台与卡通人互动**：用 Chrome / Edge 直接双击打开 [02_Templates/stage_template.html](02_Templates/stage_template.html)
   - 点击右上角「▶ 预览播放」或拖动进度条，观察第 1 节卡通人走动伸手推锂离子、第 2 节切入高潮高清槽位与前景指引线、第 3 节举激光教鞭指向回流；
   - 切换右上角「课堂常速 / 抖音高速」与「合层预览 / 仅底图层 / 仅透明前景」直观理解三明治分层原理；
   - 按 `[D]` 开启修复后的精准 SVG 坐标拾取器（镜头缩放状态下依然准确）。
2. **体验课堂断点演播器**：双击打开 [02_Templates/classroom_player.html](02_Templates/classroom_player.html)，点击模拟播完按钮，体验“停在末帧弹出课堂提问 → 按空格/翻页笔进下一段”。
3. **体验契约校验与压片机干跑**（在 `demo by Ge Xiang` 目录下执行）：
   ```powershell
   python engine/validate_timeline.py schema/example_timeline.json
   python engine/render_video.py schema/example_timeline.json --profile classroom --dry-run
   ```

## 📂 内部结构说明

- `schema/`：唯一 JSON 契约规范与 3 分段验证时间轴
- `01_Prompts/`：脚本/Cue 生成与 4K 电影级无字空镜提示词模板
- `02_Templates/`：16:9 演播舞台母版、2D 卡通动作库与课堂断点播放器
- `03_Projects/demo_template/`：正式示范工程模板与 `ab_experiments/` 对照位
- `04_Final_Videos/`：渲染输出目录说明
- `engine/`：零依赖时间轴校验器与 Playwright + FFmpeg 压片机脚本
- `assets/bg.png`：本参考 Demo 自带的独立底图素材
