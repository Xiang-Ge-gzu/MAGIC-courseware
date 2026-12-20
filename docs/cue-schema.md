# `script_timeline.json` 唯一契约手册

> 权威机器校验规范见 [script_timeline.schema.json](../demo%20by%20Ge%20Xiang/schema/script_timeline.schema.json)，完整示范见 [example_timeline.json](../demo%20by%20Ge%20Xiang/schema/example_timeline.json)。

## 1. 两阶段生产流程（彻底消除“盲猜秒数”）

1. **阶段 1 · 上游草稿（CHEN 产出）**：填写每个分段 `segments[]` 的 `narration_text`、`cues[].trigger_text`（口语触发词锚点）、舞台动作与卡通人指令；此时 `start_ms` / `end_ms` 可先填占位估测值，标记 `timing_status: "draft"`。
2. **阶段 2 · 下游回填（LIAO 产出）**：生成常速/高速两版音频（及高潮段高清数字人视频）后，通过强制时间戳对齐脚本把每个 `trigger_text` 对应的精确毫秒 `at_ms` 与段时长 `duration_ms` 回填至时间轴，将 `timing_status` 置为 `"aligned"`，交给 ZHAO 的舞台与 `engine/render_video.py` 渲染。

## 2. 顶层结构速查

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

## 3. 分段 `segment` 关键字段

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `segment_id` | string | 唯一编号，如 `seg_01`（用于输出文件名与断点定位） |
| `avatar_mode` | `"cartoon"` \| `"hd_climax"` | `cartoon`=舞台内置 2D 卡通人；`hd_climax`=切入高清外部数字人视频 |
| `backdrop` | object | `{ "type": "image" \| "video", "src": "...", "loop": true }`，高潮段支持 4K 电影级空镜视频 |
| `hd_avatar` | object (可选) | 仅 `hd_climax` 时使用：`src`、`keying`（`"chromakey"` / `"alpha"`）、`key_color`、`rect`（位置与尺寸） |
| `pause_after_in_classroom` | boolean | 为 `true` 时，课堂播放器播完本段自动停在末帧等老师讲解 |
| `classroom_prompt` | string | 暂停时屏幕底部的教师讲解/课堂思考提示词 |
| `timings` | object | 分别保存 `classroom` 与 `social_fast` 两套 `duration_ms`、`audio_src` 及 `cue_times` |
| `cues` | array | 舞台与数字人交互事件列表（见下表） |

## 4. 内置 2D 卡通数字人动作指令（`avatar_action`）

所有 `cue` 均可同时触发 `stage`（镜头/场景状态/高亮）与 `avatar`（卡通人行为）：

| `action` | 参数示例 | 视觉效果 |
| :--- | :--- | :--- |
| `idle` | `{ "x": 1580, "y": 820, "facing": "left" }` | 原地待机呼吸 + 随声音自动口型开合 |
| `walk_to` | `{ "x": 520, "y": 800, "duration_ms": 1400 }` | 带步态起伏平滑走至目标坐标并自动朝向行进方向 |
| `point_at` | `{ "target_x": 332, "target_y": 520, "use_pointer": true }` | 面向目标举起手臂/激光教鞭，精准指向指定坐标并打出引导光束 |
| `reach_to` | `{ "target_x": 1032, "target_y": 520, "prop_id": "ion-2", "drag_to": [260, 520] }` | 走到元素附近伸手触碰/推动指定粒子或滑块联动移动 |
| `react` | `{ "mood": "emphasize" \| "think" \| "celebrate" }` | 切换夸张强调、托腮思考、欣喜挥手等表情与姿态 |
| `handoff_hd` | `{ "fade_ms": 400 }` | 丝滑淡出，把中层交给高清生物特征数字人视频 |

## 5. 舞台标准运行时接口（ZHAO 必须保证）

`02_Templates/stage_template.html` 对外暴露唯一全局对象 `window.MAGIC_STAGE`：
- `loadTimeline(timelineJson, profileName)`：装载时间轴与倍速配置。
- `setSegment(segmentIndex)`：切换当前渲染分段。
- `setLayerMode('composite' | 'bg' | 'fg')`：`composite`=全图层预览/常规段渲染；`bg`=仅底图；`fg`=透明底色仅前景交互层（用于高潮段三明治合成）。
- `renderAt(timeMs)`：确定性渲染当前分段在 `timeMs` 毫秒处的精确画面（无副作用、可任意倒退/跳跃）。
