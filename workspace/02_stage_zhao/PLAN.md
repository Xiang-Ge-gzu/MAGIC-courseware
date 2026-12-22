# 🗺️ ZHAO 工位规划与第 2 周舞台侧准备

> 📌 适用读者：ZHAO 本人与协作 AI。记录 `workspace/02_stage_zhao/` 的目录规划、自研舞台改进点、契约冻结核对清单与论文 A/B 对照思路。

---

## 📂 工位目录规划（第 2 周起逐步落地）

```text
workspace/02_stage_zhao/
├── README.md              # 工位说明（已有）
├── week1_env_check.md     # 第 1 周环境自检记录（已有）
├── PLAN.md                # 本规划文档
├── theme.css              # 16:9 锁定舞台 + 三明治分层样式（自研版）
├── avatar_rig.js          # 2D 卡通数字人动作库（自研版）
├── stage_runtime.js       # 确定性运行时，暴露 window.MAGIC_STAGE
├── stage_template.html    # 演播舞台母版
├── classroom_player.html  # 离线课堂断点播放器
├── components/            # 材料化学可视化组件（SVG/Canvas 科学模块）
└── tests/                 # 确定性/离线自检脚本（可选）
```

> 🚫 边界：只在 `workspace/02_stage_zhao/` 内开发；`demo by Ge Xiang/` 与 `archive/` 只读；路径禁止空格；不提交 mp4/中间帧。

---

## 🎯 第 2 周 · 15 秒垂直切片（舞台侧任务）

1. **⏱️ 搭建自研舞台骨架**：基于参考样板落地 `stage_runtime.js` / `avatar_rig.js` / `theme.css` / `stage_template.html`，保持 `window.MAGIC_STAGE` 七接口兼容。
2. **🧪 无状态 `renderAt(t)`**：每个 cue 渲染前复位上一帧遗留的隐藏元素几何属性（聚光圈、激光束、目标环、表情文字），确保任意跳帧 DOM 与像素均可复现。
3. **🥪 高潮段透明前景导出**：验证 `setExportMode(true)` + `setLayerMode('fg')` 下背景透明、HUD 与前景标注保留，可直接交给压片机做三明治合成。
4. **🎞️ 15 秒微片段联调**：与 CHEN 的 Cue 表、LIAO 的对齐时间码对接，确认卡通人走动 → 伸手推/指元素 → 高潮前景层的完整链路。
5. **⏸️ 课堂断点包联调**：用压片机生成的 `classroom_player.html` 验证末帧暂停与空格/翻页键续播。

---

## 🔧 自研舞台相对参考实现的改进点

| 编号 | 改进点 | 说明 |
| :--- | :--- | :--- |
| Z-1 | `renderAt(t)` 无状态全量重置 | 隐藏元素同步复位 `cx/cy/r/x1/y1/x2/y2` 与文本，消除 DOM 残留 |
| Z-2 | 时间轴单一来源 | 不维护内置副本，默认加载外部 JSON 或构建期同步，避免与契约示例漂移 |
| Z-3 | 聚光标签真实测宽 | 用 `getComputedTextLength()` 或 canvas measureText 替代字符数估算 |
| Z-4 | 视频底图帧精确策略 | 明确由舞台还是压片机负责寻帧，避免 `readyState` 竞态 |
| Z-5 | `handoff_hd` 淡出 | 按 `fade_ms` 做确定性透明度插值（待契约确认字段） |
| Z-6 | 动作库扩展 | 为 `reach_to` 的 `prop_id` / `drag_to` 提供通用绑定语义 |

---

## 🧊 契约冻结核对清单（需三方同步确认）

> 依据 `docs/cue-schema.md`、`schema/script_timeline.schema.json` 与 `stage_runtime.js` 逐项比对，确认前不擅自改契约。

| 编号 | 字段 / 行为 | 现状与待确认点 |
| :--- | :--- | :--- |
| C-1 | `avatar.action = handoff_hd` 的 `fade_ms` | 文档写了该参数，但 schema 未定义、运行时未实现淡出 |
| C-2 | `reach_to` 的 `prop_id` / `drag_to` | 运行时仅特判 `ion-2`，`drag_to` 未消费，需明确通用语义 |
| C-3 | `mood = explain` | schema 允许但动作库不画表情徽章，需在文档写明 |
| C-4 | `layer-mode-fg` 导出范围 | 透明前景包含 HUD 与字幕（有意设计），建议写入契约文档 |
| C-5 | `backdrop.type = video` | 压片机检测到视频底图会跳过 `bg` 抓帧，舞台靠 `currentTime` 寻帧，需约定帧精确责任方 |
| C-6 | `cue_times` 缺省回退 | 当前缺 cue 时间会回退 `idx * 2000` 盲估，建议校验器强制齐全或告警 |
| C-7 | schema 严格性 | `stage` / `avatar` 未设 `additionalProperties: false`，字段拼错不会被拦截 |

---

## 🧪 论文 A/B 对照实验（ZHAO 侧）

- **❌ 对照组 A**：传统静态图 / 右下角矩形画中画（或纯滑块分离页面）
- **✅ 实验组 B**：锁定坐标系混合舞台 + 2D 卡通人走动伸手推/指元素 + 三明治分层
- **🔬 论文核心指标**：帧时间确定性误差（ms）、多图层同步精度、交互动作库覆盖率
- **🎯 验证思路**：同一段材料化学机理分别用 A/B 出片，量化画中画遮挡与缺乏空间指向性对微纳界面反应位点、离子迁移方向理解的影响；确定性误差用重复 `renderAt(t)` 的像素/DOM 对比脚本采集。
