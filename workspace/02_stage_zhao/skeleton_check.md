# 🧪 自研舞台骨架与契约落地验证记录（ZHAO）

> 📅 记录日期：2026-12-22 · 👤 成员：ZHAO · 📌 对应阶段：第 2 周前舞台骨架搭建 + 契约同步（ZHAO 侧）
> 🔒 验证脚本与截图仅存放于系统临时目录，未写入仓库。

---

## 📦 本次新增文件

| 文件 | 作用 |
| :--- | :--- |
| `workspace/02_stage_zhao/theme.css` | 16:9 锁定舞台 + 三明治分层 + 零 CSS transition/animation |
| `workspace/02_stage_zhao/stage_template.html` | 演播舞台母版（锂电池验证场景，零外链） |
| `workspace/02_stage_zhao/avatar_rig.js` | 2D 卡通动作库（六动作 + 隐藏态全量复位 + `fade_ms` 淡出） |
| `workspace/02_stage_zhao/stage_runtime.js` | 确定性运行时（七接口 + 无状态 `renderAt` + 真实测宽） |
| `workspace/02_stage_zhao/classroom_player.html` | 离线课堂断点播放器（兼容压片机 manifest 注入） |
| `workspace/02_stage_zhao/default_timeline.js` | 由 `workspace/schema/example_timeline.json` 自动生成的默认时间轴 |
| `workspace/02_stage_zhao/assets/bg.png` | 舞台底图（2688×1512 PNG；时间轴引用 `../02_stage_zhao/assets/bg.png`） |
| `workspace/schema/script_timeline.schema.json` | 正式契约 schema（保持 `schema_version: 1.0.0`） |
| `workspace/schema/example_timeline.json` | 指向自研舞台与工位素材的示例时间轴 |
| `workspace/02_stage_zhao/tests/check_stage.py` | 离线自检主脚本（26 项检查，截图/报告输出到被忽略的 `build_out/check/`） |
| `workspace/02_stage_zhao/tests/check_timeline_sync.py` | 校验 `default_timeline.js` 与 `example_timeline.json` 内容一致（Z-2） |
| `workspace/02_stage_zhao/tests/README.md` | 自检运行方式、通过标准与回归顺序 |

---

## ✅ 1. 契约校验

```text
python engine/validate_timeline.py ../workspace/schema/example_timeline.json
```

- ✅ 退出码 0：3 段（卡通 2 / 高清高潮 1），课堂常速 22.00s vs 发布高速 16.50s
- ⚠️ 1 条预期 WARN：`seg_02_hd_climax` 的 `../02_stage_zhao/assets/hd_avatar/climax_green.mp4` 尚未就位（待 LIAO 侧提供）

---

## ✅ 2. 舞台离线检查（无头 Chromium，`file://`）

- ✅ 控制台报错 0 / 页面异常 0 / 失败请求 0 / **外网请求 0**
- ✅ `window.MAGIC_STAGE` 七接口齐全：`loadTimeline / setProfile / setSegment / setLayerMode / setExportMode / renderAt / getSegmentMeta`
- ✅ `default_timeline.js` 自动装载成功（3 个分段，初始标题「开路平衡态：Li⁺ 稳定晶格占位」，无错误提示层）
- ✅ 倍速切换：`social_fast` 下时长 `0.00s / 7.20s`，进度条上限 `7200`
- ✅ 坐标拾取（缩放态）：点击舞台中心得到 `SVG 世界坐标 x: 919 , y: 540`，与 `scale(1.0406) translate(41.09, -0.08)` 的逆变换结果一致（c1_walk → c1_push_ion 过渡第 200ms）
- ✅ 聚光标签真实测宽（Z-3）：文字实测 `263.7px`，标签背景宽 `298`（= ceil(263.7 + 34)）
- ✅ 三明治分层：

| 模式 | body class | backdrop | foreground | HUD | subtitle | body/html 背景 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| composite | `layer-mode-composite` | visible | block | block | block | `rgb(3, 5, 8)` |
| bg | `layer-mode-bg` | visible | none | none | none | `rgb(3, 5, 8)` |
| fg | `layer-mode-fg` | hidden | block | block | block | `rgba(0, 0, 0, 0)`（透明） |

- ✅ 导出模式：`body` 为 `layer-mode-composite export-mode`，工具栏与高清占位框 `display: none`

---

## ✅ 3. 确定性回归（Z-1 重点）

### DOM 可复现性（无截图干扰的纯 HTML 对比）

| 时间点 | 两次 `renderAt(t)` 的 `#stage-container.innerHTML` |
| :--- | :--- |
| 0ms / 1500ms / 5000ms / 9500ms | ✅ 全部完全一致 |
| 先跳到 9500ms 再回跳 1500ms | ✅ 与直接渲染 1500ms 完全一致 |
| 9500ms 后回跳 0ms（无聚光态） | ✅ 聚光圈 `cx=0.0 cy=0.0 r=0.0`、标签文本为空、指引线 `opacity=0 x1=0.0` |

### 像素对比（两次渲染各截一帧，1920×1080）

| 时间点 | 结果 |
| :--- | :--- |
| 0ms | 64 个像素差异，最大色差 10/255（集中在文字边缘） |
| 1500ms | 31 个像素差异，最大色差 10/255 |
| 5000ms | ✅ 完全一致 |
| 9500ms | 7 个像素差异，最大色差 3/255 |

> 📌 结论：DOM 100% 可复现；像素差异为极少量文字/描边抗锯齿抖动（≤64 像素、≤10/255），不是状态残留或逻辑漂移；如需论文级严格像素一致，可在采集前预热并对比容差阈值。

### `handoff_hd` 淡出（seg_02，`fade_ms: 400`）

| 时间 | 卡通层 `opacity` | 高清占位槽 `is-active` |
| :--- | :--- | :--- |
| 0ms | `1.000` | false |
| 200ms | `0.500` | false |
| 400ms | `0`（规范隐藏） | true |
| 1000ms | `0` | true |

> 🐛 回归修复（2026-12-25）：前一个 Cue 为 `handoff_hd` 时后续 Cue 直接保持高清态，不再重复淡出；新增 `seg=1, t=2850`（第 2 个 Cue）回归检查，实测 `opacity=0` 且高清占位槽保持激活。

---

## ✅ 4. 课堂播放器离线检查（`file://`）

- ✅ 标题正确、侧栏 3 个分段、初始激活第 1 节
- ✅ 点击「模拟本段播放完毕」→ 暂停横幅显示，课堂提问文本正确
- ✅ 按 `Space` → 横幅关闭并进入第 2 节
- ✅ 按 `←` 返回第 1 节；按 `R` 重播仍停第 1 节；点击「下一段」进入第 2 节
- ℹ️ 控制台仅 `ERR_FILE_NOT_FOUND`（缺失尚未渲染的 `segments/*.mp4`，占位卡正常显示，属预期）

---

## ✅ 5. 公共文档同步（2026-12-22）

- ✅ `docs/cue-schema.md`：权威 schema/示例链接改指 `workspace/schema/`；补充 `fade_ms`、`prop_id`/`drag_to`、`mood=explain`、视频底图责任方、`cue_times` 完整性说明；§5 补齐七接口与 `fg` 导出范围；新增 §6 契约冻结记录（C-1~C-7，待 CHEN / LIAO 确认）
- ✅ `CHANGELOG.md`：在 `[Unreleased]` 登记 ZHAO 自研舞台骨架、正式契约落地与 C-1~C-7 提案（标注待三方确认）
- ✅ `workspace/schema/README.md`：更新为正式版文件清单、校验命令与 C-1~C-7 提案摘要
- ✅ 同步后复跑 `validate_timeline.py ../workspace/schema/example_timeline.json` → 退出码 0

## 🔁 6. 底图替换复验（2026-12-22）

- 🔄 底图由 `assets/bg.svg` 替换为 `assets/bg.png`（PNG / RGB / 2688×1512）；已同步更新 `workspace/schema/example_timeline.json` 与 `workspace/02_stage_zhao/default_timeline.js` 中 3 处 `backdrop.src`
- ✅ 复验：校验器退出码 0；无头 Chromium 离线打开舞台控制台报错 0、失败请求 0、外网请求 0；底图 `complete: true`、`naturalWidth: 2688`、`naturalHeight: 1512`，三段均正常加载

---

## 🐛 7. 回归修复与通用字段（2026-12-25）

- ✅ 修复 `stage_runtime.js` 高潮段第 2 个 Cue 卡通人「半路闪回」：`activeIdx > 0 && prevAv.action === 'handoff_hd'` 时保持 `handoffDone = true`；`tests/check_stage.py` 新增 `seg=1, t=2850` 回归检查（26/26 通过）
- ✅ `workspace/schema/script_timeline.schema.json` 的 `cue.stage` 新增可选通用字段 `scene_type`（string）与 `params`（object），供非电池专题复用
- ✅ `docs/cue-schema.md` 修正 `fg` 导出范围表述并补充 `scene_type` / `params` 说明
- ✅ `classroom_player.html` 的 `<video>` 恢复 `controls` 属性，便于授课时拖动回看与调音量
- ✅ `week1_env_check.md` 个人路径脱敏为 `%USERPROFILE%\...`

---

## ⏳ 待办 / 未完成项

- [x] `docs/cue-schema.md`、`CHANGELOG.md`、`workspace/schema/README.md` 已同步（C-1~C-7 仍待与 CHEN / LIAO 三方确认）
- [ ] `seg_02_hd_climax` 高清数字人素材 `assets/hd_avatar/climax_green.mp4` 待 LIAO 提供
- [ ] 本机未安装 `jsonschema` 库，未做 JSON Schema 引擎级校验（仅通过项目自带校验器）
- [x] 已提交 Git 至 `dev-zhaojiayi`：`2499d96 zjy`、`84e6c15 舞台骨架`；本次修复提交：`fix(stage): 修复高潮段 Cue 切换卡通人闪回并扩展契约通用字段`（后续提交均按功能内容书写说明）
