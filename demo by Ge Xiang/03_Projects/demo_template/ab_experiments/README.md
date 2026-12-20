# ab_experiments — 毕业论文正/反技术路线对照实验位

每位同学均在此目录下放一份独立的 `*_a_wrong_route.json`（错误/朴素路线）并与主工程的 `baseline_engine`（推荐路线）生成同屏对比样片，用于论证**选错软件工程路线如何直接削弱材料化学机理的可视化准确度与教学效果**：

| 实验文件命名 | 负责人 | 对比重点 |
| :--- | :--- | :--- |
| `zhao_a_static_pip.json` vs 主工程 | ZHAO | 传统右下角静态画中画遮挡界面 vs 锁定坐标系 2D 卡通人走动伸手交互 + 三明治分层 |
| `chen_a_unconstrained_prompt.json` vs 主工程 | CHEN | 单轮无约束自由 Prompt + 人工估秒 vs 物理参数约束 + `trigger_text` 锚点对齐 |
| `liao_a_naive_speedup.json` vs 主工程 | LIAO | 全片硬上高清/成品暴力加速/伪去背 vs 80% 卡通 + 20% 高潮高清三明治抠像 + 双倍速重渲 |

> 详细实验设计与量化指标见 [docs/student-roles.md](../../../../docs/student-roles.md)。
