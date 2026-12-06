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
