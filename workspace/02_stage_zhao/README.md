# 🎨 02_stage_zhao — 演播舞台运行时与交互动作库（ZHAO 专属工位）

> 📌 本目录为 **学生 ZHAO** 的正式开发工位，负责原生 HTML 16:9 演播舞台底座、2D 卡通动作库、材料化学专业组件与离线课堂断点播放器。

## 🎯 核心交付内容

1. **⏱️ 确定性舞台运行时（`stage_runtime.js`）**  
   严格暴露 `window.MAGIC_STAGE.renderAt(timeMs)`、`setLayerMode('composite' | 'bg' | 'fg')`，保证任意跳帧 100% 可复现、零外网 CDN。

2. **🧑‍🏫 可扩展 2D 卡通数字人动作库（`avatar_rig.js`）**  
   支持走动（`walk_to`）、伸手推/拉元素（`reach_to`）、举教鞭精准指向坐标（`point_at`）、表情切换（`react`）与高潮退场（`handoff_hd`）。

3. **🔬 材料化学可视化组件 & 课堂断点播放器**  
   开发面向正式示范专题的精准 SVG/Canvas 科学模块，以及零依赖末帧自动暂停课堂播放器（支持空格/翻页笔续播）。

## 💡 导师参考样板（只读）
- 舞台、动作库与播放器参考：[demo by Ge Xiang/02_Templates/](../../demo%20by%20Ge%20Xiang/02_Templates/)
