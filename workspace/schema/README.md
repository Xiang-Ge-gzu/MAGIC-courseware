# 📜 schema — 三方唯一接口契约（正式演进区）

> 📌 本目录存放三位同学正式工程共同遵守的 `script_timeline.schema.json` 与示例时间轴 `example_timeline.json`。

## 📂 当前文件

- **🧩 [script_timeline.schema.json](script_timeline.schema.json)**：正式契约（`schema_version: "1.0.0"`），以导师样板为起点并落实 C-1~C-7 冻结提案。
- **🧪 [example_timeline.json](example_timeline.json)**：指向自研舞台 `../02_stage_zhao/stage_template.html` 与工位素材的三段示例时间轴。

## ✅ 校验命令

```powershell
cd "demo by Ge Xiang"
python engine/validate_timeline.py ../workspace/schema/example_timeline.json
```

## 🧊 本次契约冻结提案（2026-12-22 · ZHAO 提出，待 CHEN / LIAO 确认）

1. **⏱️ C-1**：新增可选 `avatar.fade_ms`（integer ≥ 0，默认 400），用于 `handoff_hd` 确定性淡出。
2. **🖐️ C-2**：`reach_to.prop_id` 支持 `ion-1/2/3` 或带 `data-prop-id` 元素；`drag_to` 标记为 V1 预留。
3. **😄 C-3**：`mood: "explain"` 不显示表情徽章。
4. **🥪 C-4**：`layer-mode-fg` 透明前景包含前景层 + HUD + 字幕。
5. **🎞️ C-5**：`backdrop.type: "video"` 时压片机跳过 `bg` 抓帧，舞台仅按 `currentTime` 预览寻帧。
6. **⏱️ C-6**：`cue_times` 必须覆盖全部 `cue_id`；运行时 `idx*2000` 回退仅用于 `draft` 预览。
7. **🛡️ C-7**：`stage / avatar / cue / segment / backdrop / hd_avatar / camera / spotlight / rect / profileConfig / timingProfile` 启用 `additionalProperties: false`。

> 📌 `schema_version` 保持 `"1.0.0"`（仅可选字段新增与语义澄清，不破坏只读校验器与现有压片机）；如需升级版本号，须 LIAO 同步更新校验器后再议。

## 🔔 协作约定

1. **📋 初始化参考**  
   导师只读样板见 [demo by Ge Xiang/schema/script_timeline.schema.json](../../demo%20by%20Ge%20Xiang/schema/script_timeline.schema.json)；正式版以本目录文件为准。

2. **🔄 变更同步铁律**  
   任何新增字段、卡通人动作指令或双倍速参数变更，必须由 ZHAO / CHEN / LIAO 三方同步确认，跑通校验器并在根目录 [CHANGELOG.md](../../CHANGELOG.md) 登记。
