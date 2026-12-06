# ✨ MAGIC: Multi-Avatar Generative Interactive Courseware

[English](#english) | [中文说明](#中文说明)

> **An AI-powered workflow for producing popular science and teaching videos—combining biometric digital avatars with interactive HTML staging to deliver high-definition educational videos.**
> 
> **面向材料化学与科学科普的多数字人融合交互式课件 AI 工作流：以交互式 HTML 为演播中间层，实现真人生物特征数字人与教学模型深度联动，最终交付高清教学科普视频。**

---

<a id="english"></a>

## 🌐 English Overview

### 📖 Project Background & Team
**MAGIC** was initiated in **2026** as an undergraduate capstone project in **Materials Chemistry**. Supervised by university faculty and developed collaboratively by a team of three incoming postgraduate students (with zero prior coding background via AI-assisted engineering), the project transforms static scientific concepts into engaging popular science and teaching videos.

### 🏗️ Workflow Architecture

```mermaid
graph LR
    A[Materials Chemistry Textbook / Concepts] --> B[01_Prompts: Script & Storyboard]
    B --> C1[Gemini: Interactive HTML Model Modules]
    B --> C2[Biometric Digital Avatar Clips]
    C1 & C2 --> D[DeepSeek Harness & 02_Templates Stitching]
    D --> E[03_HTML_Stage: Interactive Avatar-Model Canvas]
    E --> F[04_Final_Videos: High-Definition Teaching & Popular Science Video]
```

### 🌟 Core Features
* **Biometric Digital Avatars:** Clones authorized facial and vocal characteristics of instructors and students to build relatable multi-avatar teaching teams.
* **Interactive HTML as a Programmable Stage:** Uses lightweight, zero-dependency `HTML + CSS + JS` pages as an intermediate visual stage where dynamic 2D/3D materials chemistry models respond to narration cues.
* **Multi-LLM Orchestration:** Combines Gemini for generating interactive scientific model modules with DeepSeek Harness for stitching modules, marking interaction cues, and crafting natural speaker scripts.
* **Device-Agnostic Video Delivery:** Captures and composites the interactive HTML stage and multi-avatar narration into standalone `.mp4` videos—eliminating local storage limits, browser compatibility issues, and complex classroom setup.

### 📂 Repository Structure
* `01_Prompts/`: Standardized prompt chains for scriptwriting, HTML model generation, and DeepSeek stage cueing.
* `02_Templates/`: 16:9 visual stylesheets (`theme.css`), HTML stage skeletons (`stage_template.html`), and reusable UI components.
* `03_HTML_Stage/`: Interactive HTML staging files used to drive model demonstrations and avatar synchronization.
* `04_Final_Videos/`: Output directory for rendered high-definition teaching and popular science videos (with GitHub Releases hosting for full-length files).
* `docs/`: Team onboarding guides (AI editors + GitHub Desktop) and recording/compositing specifications.

---

<a id="中文说明"></a>

## 🇨🇳 中文说明

### 📖 项目背景与团队
**MAGIC** 项目于 **2026 年**正式启动，是一项面向高校理工科（聚焦**材料化学**方向）教学与科学科普的本科团队毕业设计项目。项目由材料化学方向导师发起并担任总导演，带领三名已获研究生推免资格（保研）的工科本科生，采用“**AI 辅助工程（Vibe Coding）+ HTML 交互演播中间层 + 现成数字人管线**”的轻量级路线协同研发。

### 🌟 核心特色与技术创新
1. **真人生物特征多数字人融合**：采集师生真实外貌与音色特征，打造多角色协同出镜的数字人教学团队，提升课堂教学与科学科普的亲和力。
2. **HTML 作为交互演播中间层**：放弃笨重的传统三维渲染软件，利用 AI 快速生成原生 `HTML + CSS + JS` 交互式科学模型网页（如晶体结构演化、相图调节、电化学机理动态演示）作为“可编程演播舞台”，让数字人在讲解过程中与网页模型实时联动。
3. **双模型协同编排管线**：利用 **Gemini** 批量生成统一视觉风格的交互式模型微模块，结合 **DeepSeek Harness** 完成多模块智能缝合、生成清晰的操作触发提示位置与口语化演讲词。
4. **无部署负担的高清视频交付**：考虑到多数字人素材与高清动态模型体积较大，最终将交互演播过程录制合成为高画质 `.mp4` 教学科普视频成片，彻底摆脱播放端硬件性能、浏览器环境与文件容量限制，便于课堂播放与新媒体传播。

### 👥 毕设团队分工与 12 周推进规划
* **团队分工（流水线解耦，每人独立毕设课题）**：
  * **学生 A（演播框架与交互组件组长）**：维护 16:9 录屏级全局样式表（`theme.css`）、开发通用交互组件（参数滑块、动态图表、高亮标注）及演播台母版（`stage_template.html`）。
  * **学生 B（提示词工程与脚本分镜）**：构建“教材转数字人逐字稿 + 交互分镜脚本”标准化 Prompt 链，主导上半场课程（`lesson_01`）的 HTML 交互舞台搭建与视频成片。
  * **学生 C（数字人工程与音画合成）**：负责师生生物特征数字人生成、音画对齐、HTML 交互演播录屏与视频后期合成，主导下半场课程（`lesson_02`）的视频成片。
* **12 周研发节奏**：第 1~2 周基建与母版定型（跑通 1 分钟 MVP 样片） $\rightarrow$ 第 3~7 周流水线并行生产 $\rightarrow$ 第 8~10 周工作流封装与零代码复刻测试 $\rightarrow$ 第 11~12 周试播评估、Release 成片发布与毕业论文撰写。

### 🚀 快速开始（零代码复刻指南）
1. **克隆仓库**：使用 **GitHub Desktop** 将本仓库 Clone 至本地（全程可视化点击，无需命令行）。
2. **体验演播中间层**：使用浏览器打开 `03_HTML_Stage/` 下的示例 HTML 演播页面，体验模型交互与数字人槽位联动。
3. **获取完整高清视频成片**：受 Git 仓库单文件体积限制，完整版高清科普与教学视频已上传至本仓库右侧 **[Releases]** 页面，下载后放入 `04_Final_Videos/` 目录即可观看。

---

## 📜 开源协议 (License)
本项目采用**代码与教学内容双协议**授权：
* **工作流提示词库、HTML/CSS 演播母版与组件**：遵循仓库根目录 `LICENSE` 文件协议（**GNU General Public License v3.0**）。
* **材料化学专业教案脚本、分镜及师生数字人示范视频成片**：采用 **[CC BY-NC-SA 4.0（署名-非商业性使用-相同方式共享）](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh)** 协议授权，仅供高校教学与非商业科普交流使用；所有生物特征数据均已获得出镜师生本人明确授权。
