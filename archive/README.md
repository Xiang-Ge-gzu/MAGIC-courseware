# archive — 历史破冰作业与立项初期资料归档

> 本目录用于**只读归档**项目早期（`v0.1.0`）的探索资料与第 1 周破冰练习，**不再作为当前视频生成引擎的开发基线**。

## 归档清单

| 目录 | 原始内容说明 | 归档原因与现行替代 |
| :--- | :--- | :--- |
| [workflow/](workflow/) | 立项初期的 `功能亮点.pdf` 与 18 页 `协作建议.pdf`（Gemini 早期对话记录） | 早期路线默认“90 分钟离线网页教案”，且含若干技术误导（如 CSS 混合模式去背、B 站外链）；现行规范与勘误见 [docs/legacy-notes.md](../docs/legacy-notes.md) |
| [demo/](demo/) | 早期手动键盘卡点演播舞台原型（`index.html` + `bg.png`） | 视觉与坐标绑定思路已升级重构并迁入 [demo by Ge Xiang/02_Templates/](../demo%20by%20Ge%20Xiang/02_Templates/)（支持 `renderAt(t)` 确定性驱动、2D 卡通动作库与修复后的坐标拾取） |
| [chenzhaoyang/](chenzhaoyang/) | CHEN 第 1 周破冰作业：金刚石 CVD 薄膜五页交互课件与演示视频 | 破冰验收已通过，材料化学建模质量优秀；正式长示范 Demo 将独立于破冰作业开发 |
| [zhaojy/](zhaojy/) | ZHAO 第 1 周破冰作业：二阶阻尼衰减波交互仿真与本地视频嵌入 | 破冰验收已通过；后续开发以确定性 16:9 演播舞台与动作库为准 |
| [LiaoShaoxiong/](LiaoShaoxiong/) | LIAO 第 1 周破冰作业：阶跃响应/傅里叶双模式仿真（注意原文件名含空格及 Base64 内嵌视频） | 破冰验收已通过；正式引擎中**严禁**文件名带空格及 Base64 塞音视频 |

## 查阅建议
- 新开发与毕业设计正式 Demo 请统一参考根目录 [README.md](../README.md) 与 [demo by Ge Xiang/](../demo%20by%20Ge%20Xiang/)。
- 本目录文件仅供回溯历史进度或写入毕业论文“前期探索/对照分析”，日常开发请勿修改。
