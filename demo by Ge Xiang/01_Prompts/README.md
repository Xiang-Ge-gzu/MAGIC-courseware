# 01_Prompts — 内容编排与提示词链（负责人：CHEN）

本目录沉淀“材料化学教材/知识点 → 口语逐字稿 → 语义锚点 Cue JSON → 电影级空镜视频 Prompt”的标准化提示词链。

## 目录结构
- [01_script_and_cues.md](01_script_and_cues.md)：将材料化学知识点转为严格符合 `schema/script_timeline.schema.json` 的草稿时间轴（带物化准确度自检与卡通/高清段划分）。
- [02_cinematic_broll_prompt.md](02_cinematic_broll_prompt.md)：为 20% 高潮段生成无字 4K 电影级 AI 空镜视频与首尾帧钻入转场的提示词模板。

## 产出校验铁律
每次用 AI 生成新的 `script_timeline.json` 草稿后，必须运行以下命令通过校验后再交给 LIAO 回填时间戳：

```powershell
python engine/validate_timeline.py <你的timeline路径.json>
```
