# 🗄️ archive — 历史破冰作业与立项初期资料归档

> 📌 本目录用于**只读归档**项目早期（`v0.1.0`）的探索资料与第 1 周破冰练习，**不再作为当前视频生成引擎的开发基线**。

## 📋 归档内容清单

1. **📄 [workflow/](workflow/) · 立项初期需求与协作建议 PDF**  
   包含 `功能亮点.pdf` 与 18 页 `协作建议.pdf`（Gemini 早期对话记录）。早期默认“90 分钟离线网页教案”路线且含多处技术误导（如 CSS 混合模式去背、B 站外链），现行规范与逐条勘误请看 [docs/legacy-notes.md](../docs/legacy-notes.md)。

2. **🎞️ [demo/](demo/) · 早期手动键盘卡点舞台原型**  
   包含旧版 `index.html` 与 `bg.png`。其视觉与坐标绑定思路已升级重构并迁入 [demo by Ge Xiang/02_Templates/](../demo%20by%20Ge%20Xiang/02_Templates/)（支持 `renderAt(t)` 确定性驱动、2D 卡通动作库与修复后的坐标拾取）。

3. **💎 [chenzhaoyang/](chenzhaoyang/) · CHEN 第 1 周破冰作业**  
   金刚石 CVD 薄膜五页交互课件与演示视频。破冰验收已通过且材料化学建模质量很高；正式长示范 Demo 将独立于破冰作业开发。

4. **🌊 [zhaojy/](zhaojy/) · ZHAO 第 1 周破冰作业**  
   二阶系统阻尼正弦衰减波交互仿真与本地视频嵌入。破冰验收已通过；后续开发以确定性 16:9 演播舞台与动作库为准。

5. **📊 [LiaoShaoxiong/](LiaoShaoxiong/) · LIAO 第 1 周破冰作业**  
   阶跃响应与傅里叶级数双模式仿真。破冰验收已通过；注意原文件含空格（`index .html`）且将音视频以 Base64 内嵌，正式引擎中**严禁**此类做法。

## 💡 查阅提醒

- **🚀 日常开发入口**：请统一参考根目录 [README.md](../README.md) 与 [demo by Ge Xiang/](../demo%20by%20Ge%20Xiang/)。
- **🔒 只读保护**：本目录仅供回溯历史进度或写入毕业论文“前期探索/对照分析”，日常开发请勿修改。
