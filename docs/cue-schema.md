# 🧩 `script_timeline.json` 唯一契约手册

> 📌 权威机器校验规范见 [workspace/schema/script_timeline.schema.json](../workspace/schema/script_timeline.schema.json)，完整示范见 [workspace/schema/example_timeline.json](../workspace/schema/example_timeline.json)（导师只读样板仍保留于 `demo by Ge Xiang/schema/`）。

## 1. 🔄 两阶段生产流程（彻底消除“盲猜秒数”）

1. **✍️ 阶段 1 · 上游草稿（CHEN 产出）**  
   填写每个分段 `segments[]` 的口语稿 `narration_text`、触发词锚点 `cues[].trigger_text`、舞台动作与卡通人指令；此时时间码先填占位估测值，标记 `timing_status: "draft"`。

2. **⏱️ 阶段 2 · 下游回填（LIAO 产出）**  
   生成常速/高速两版配音（及高潮高清数字人）后，通过强制对齐脚本把每个 `trigger_text` 对应的精确毫秒 `at_ms` 与段时长 `duration_ms` 回填进时间轴，置为 `"aligned"` 交给舞台与压片机渲染。

## 2. 🏗️ 顶层结构速查

```json
{
  "schema_version": "1.0.0",
  "project_id": "li_ion_interface_demo",
  "title": "电化学界面演化与双电层重构",
  "ab_variant": "baseline_engine",
  "stage_config": { "width": 1920, "height": 1080, "fps": 30 },
  "profiles": {
    "classroom": { "layout": "16x9", "concat": false, "generate_player": true },
    "social_fast": { "layout": "9x16_preset", "concat": true, "generate_player": false }
  },
  "segments": [ ... ]
}
```

## 3. 🎞️ 分段 `segment` 核心字段

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `segment_id` | string | 唯一编号，如 `seg_01`（用于输出文件名与断点定位） |
| `avatar_mode` | `"cartoon"` \| `"hd_climax"` | `cartoon`=舞台内置 2D 卡通人；`hd_climax`=切入高清外部数字人视频 |
| `backdrop` | object | `{ "type": "image" \| "video" \| "solid", "src": "...", "loop": true }`，高潮段支持 4K 电影级空镜视频；`type: "video"` 时压片机跳过 `bg` 抓帧并直接以该视频作 L0，舞台侧仅按 `currentTime` 做预览寻帧 |
| `hd_avatar` | object (可选) | 仅 `hd_climax` 使用：`src`、`keying`（`"chromakey"` / `"alpha"`）、`key_color`、`rect` |
| `pause_after_in_classroom` | boolean | 为 `true` 时，课堂播放器播完本段自动停在末帧等老师讲解 |
| `classroom_prompt` | string | 暂停时屏幕底部的教师讲解/课堂思考提示词 |
| `timings` | object | 分别保存 `classroom` 与 `social_fast` 两套 `duration_ms`、`audio_src` 及 `cue_times` |
| `cues` | array | 舞台与数字人交互事件列表（见下表） |

> 📌 `timings.<profile>.cue_times` 必须覆盖本段全部 `cue_id`；缺失时运行时仅以 `idx * 2000` 作为 `draft` 预览回退，正式对齐由校验器强制拦截。
> 📌 `cue.stage` 预留可选通用扩展字段 `scene_type`（string）与 `params`（object），用于非电池专题的材料化学场景扩展；具体字段由对应可视化组件约定。

## 4. 🧑‍🏫 内置 2D 卡通数字人动作指令（`avatar.action`）

| 动作指令 | 参数示例 | 视觉交互效果 |
| :--- | :--- | :--- |
| 🧍 `idle` | `{ "x": 1420, "y": 875, "facing": "left" }` | 原地待机呼吸 + 随配音自动口型开合 |
| 🚶 `walk_to` | `{ "x": 1060, "y": 875, "duration_ms": 1800 }` | 带步态起伏平滑走至目标坐标并自动朝向行进方向 |
| 👉 `point_at` | `{ "target_x": 953, "target_y": 520, "use_pointer": true }` | 面向目标举起手臂/激光教鞭，精准指向坐标并打出引导光束 |
| 🖐️ `reach_to` | `{ "target_x": 332, "target_y": 520, "prop_id": "ion-2" }` | 走到元素附近伸手触碰/推动指定粒子或控件同步移动；`prop_id` 支持 `ion-1/2/3` 或带 `data-prop-id` 且提供 `data-x/data-y` 的场景元素；`drag_to` 为 V1 预留字段（位移由 `stage.ion_positions` 驱动） |
| 😄 `react` | `{ "mood": "emphasize" \| "think" \| "celebrate" }` | 切换强调、思考、庆祝等表情徽章与挥手体态；`mood: "explain"` 不显示徽章 |
| 🎬 `handoff_hd` | `{ "fade_ms": 400 }` | 卡通人按 `fade_ms`（默认 400ms）确定性淡出，把 Layer 1 中层交接给高清生物特征数字人视频 |

## 5. 🔌 舞台标准运行时接口（ZHAO 必须保证）

舞台母版 [workspace/02_stage_zhao/stage_template.html](../workspace/02_stage_zhao/stage_template.html)（参考样板 `demo by Ge Xiang/02_Templates/`）对外暴露唯一全局对象 `window.MAGIC_STAGE`：

- **📥 `loadTimeline(timelineJson, profileName)`**：装载时间轴与倍速配置。
- **🎞️ `setProfile('classroom' | 'social_fast')`**：切换倍速配置（两套 `duration_ms` 与 `cue_times`）。
- **🎞️ `setSegment(segmentIndex)`**：切换当前渲染分段。
- **🥪 `setLayerMode('composite' | 'bg' | 'fg')`**：切换合层预览、仅底图、或透明前景导出（供高潮段三明治合成）。其中 `bg` 仅导出 L0 底图与基础舞台；`fg` 透明前景包含 `#foreground-layer`（聚光标注 / 激光线）+ `#hud-layer` + `#subtitle-bar`，隐藏底图、`scene-base-group`、卡通人层与高清占位框。
- **🧪 `setExportMode(bool)`**：导出模式，隐藏预览工具栏、拾坐标器与高清占位框。
- **🎯 `renderAt(timeMs)`**：纯确定性渲染 `timeMs` 毫秒处的精确画面（无副作用、可任意倒退/跳帧复现；隐藏元素几何与文本同步复位）。
- **📋 `getSegmentMeta()`**：返回当前分段的 `segment_id / title / avatar_mode / duration_ms / fps / pause_after_in_classroom / classroom_prompt`。

## 6. 🧊 契约冻结记录（2026-12-22 · ZHAO 提案，待 CHEN / LIAO 确认）

| 编号 | 变更内容 | 状态 |
| :--- | :--- | :--- |
| C-1 | 新增可选 `avatar.fade_ms`（integer ≥ 0，默认 400），用于 `handoff_hd` 确定性淡出 | ✅ 舞台侧已实现，待三方确认 |
| C-2 | 明确 `reach_to.prop_id` 通用绑定语义；`drag_to` 标记为 V1 预留字段 | ✅ 文档/schema 已更新，待三方确认 |
| C-3 | 明确 `mood: "explain"` 不显示表情徽章 | ✅ 文档/schema 已更新，待三方确认 |
| C-4 | 明确 `layer-mode-fg` 导出包含前景层 + HUD + 字幕 | ✅ 文档已更新，待三方确认 |
| C-5 | 明确 `backdrop.type: "video"` 由压片机跳过 `bg` 抓帧，舞台仅预览寻帧 | ✅ 文档/schema 已更新，待三方确认 |
| C-6 | `cue_times` 必须覆盖全部 `cue_id`；运行时 `idx*2000` 回退仅用于 `draft` 预览 | ✅ 文档/schema 已更新，待三方确认 |
| C-7 | 对 `profileConfig / timingProfile / segment / cue / stage / avatar / camera / spotlight / backdrop / hd_avatar / rect` 启用 `additionalProperties: false` | ✅ schema 已更新，待三方确认 |

> 📌 `schema_version` 保持 `"1.0.0"`：本次均为可选字段新增与语义澄清，不破坏只读校验器与现有压片机；如需升级版本号，须 LIAO 同步更新校验器后再议。
