<div align="center">

<img src="./docs/assets/logo.svg" width="96" height="96" alt="StepCraft Logo" />

# StepCraft

[English](./README.md) · **简体中文** · [变现落地手册](./MONETIZATION.md)

**把网页操作一键变成「摄影棚级」SOP 图文教程、可点击交互演示（Supademo 同款）与一图流竖版长图 —— 100% 本地运行。**

*免登录 · 零云端上传 · 告别每月 29 美元按人头收费。*

[![License: MIT](https://img.shields.io/badge/license-MIT-4F46E5?style=flat-square)](./LICENSE)
[![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-6366F1?style=flat-square)](./public/manifest.json)
[![100% Local](https://img.shields.io/badge/privacy-100%25%20local-10B981?style=flat-square)](#2-自动隐私护盾像素级不可逆打码)
[![Tests](https://img.shields.io/badge/tests-15%20passed-22C55E?style=flat-square)](#本地开发与测试)

</div>

---

## 为什么 StepCraft 能比普通截图插件强 100 倍？

市面上大多数教程录制插件只干了一件事：**点一下截一张丑丑的全屏图，再逼你传到它的云服务器里**。
**StepCraft** 直接把 **Screen Studio 的画框美学 + Supademo 的交互式点击演示 + 真正的本地不可逆隐私打码** 融进一个零服务器的 Chrome 插件里。

| 核心能力 | StepCraft | Mimik | Scribe / Tango |
| :--- | :---: | :---: | :---: |
| **100% 本地存储（零云端泄密）** | **支持** | 支持 | 不支持（云端 SaaS） |
| **摄影棚渐变画框 + macOS 浏览器外壳** | **内置 6 套** | 无 | 付费 / 受限 |
| **智能聚焦放大 + 聚光灯暗角高亮** | **自动 + 可调** | 基础裁剪 | 付费 |
| **自动隐私护盾（邮箱/手机/卡号/API Key/JWT）** | **像素级不可逆打码** | 部分 | 企业版付费 |
| **单文件离线交互式演示（`.html`，Supademo 模式）** | **支持（SOP + 互动双模式）** | 无 | 仅在线链接 |
| **一图流竖版长图导出（`.png`）** | **支持（自动换行）** | 无 | 无 |
| **一键复制给飞书 / Notion / 语雀** | **支持** | 部分 | 支持 |
| **智能去重合并 + 密码输入脱敏** | **支持** | 部分 | 部分 |
| **自带 Key AI 润色 & 多语言翻译** | **DeepSeek / OpenAI / Gemini / Ollama** | OpenAI | 闭源收费 |
| **价格模式** | **免费开源核心 + 一次买断 Pro** | 免费 | **$23–$29 / 人 / 月** |

---

## 界面实拍截图

### 三栏式 Studio 工作台（自动打码 sk-live 密钥 + 极光画框 + 聚光灯）
![StepCraft Studio Editor](./docs/assets/studio-editor.png)

### 交互式点击演示模式（单文件离线 `.html`）
![StepCraft Interactive Demo Preview](./docs/assets/interactive-demo.png)

### 导出工坊（6 大本地导出格式）与插件弹窗
| 导出工坊 Export Studio | Chrome 插件弹窗 |
| :---: | :---: |
| ![Export Studio](./docs/assets/export-studio.png) | ![StepCraft Popup](./docs/assets/popup.png) |

---

## 五大杀手级特性

### 1. 摄影棚级画框渲染引擎（Studio Frame）
- **6 套精选氛围背景**：极光紫、深海蓝、日落橙、暗夜黑、纯净纸、原图无框
- **macOS 浏览器外壳**：红黄绿三色圆点 + 实时地址栏胶囊 + 柔光阴影
- **智能聚焦缩放（完整 / 智能聚焦 / 特写）**：自动围绕点击按钮计算居中裁剪区域，小屏幕也能一眼看清
- **聚光灯暗角**：自动压暗无关区域，留出明亮的聚焦窗口

### 2. 自动隐私护盾（像素级不可逆打码）
- 自动扫描网页输入框、文本节点及开放 Shadow DOM：
  - 密码与敏感表单字段
  - 电子邮箱
  - 手机号（国际 + 中国大陆 `1[3-9]\d{9}`）
  - 银行卡 / 信用卡号
  - API Key / JWT 令牌（`sk-`、`ghp_`、`AKIA`、`AIza`、`eyJ...`）
  - 支持自定义正则表达式 & CSS 选择器
- 录制浮窗自带 **「点选打码」** 工具，截图前直接点中任意敏感元素模糊处理
- **真正不可逆烧录进 PNG 像素**，绝非导出后可还原的 CSS 遮罩！

### 3. 智能采集引擎
- **Shadow DOM 隔离的悬浮磨砂录制条**：可拖拽，支持暂停/继续、手动抓拍、点选打码、撤销、完成；每次截图前自动隐身，**绝不入镜污染画面**
- **语义化步骤命名**：按 `aria-label` → `<label for>` → `placeholder` → `title`/`alt` → SVG `<title>` → 可见文本 + 区域上下文（导航栏/弹窗/顶部栏）自动生成人话步骤标题
- **自动去重合并**：快速双击自动升级为 `dblclick`；连续打字合并为一条干净步骤，密码自动脱敏为 `••••••••`

### 4. 导出工坊（Export Studio，6 种格式纯本地生成）
1. **Markdown + 图片包 (`.zip`)** — GitHub / Obsidian / VitePress 开箱即用
2. **复制给飞书 / Notion / 语雀** — 带高清图与排版，粘贴即用
3. **单文件交互式演示 (`.html`)** — 离线可开，内建「图文 SOP 阅读」+「Supademo 互动点击演示」双模式切换、暗黑模式、灯箱放大、键盘翻页与自动播放（内置 XSS 安全转义）
4. **一图流竖版长图 (`.png`)** — 封面 + 全步骤卡片自动拼接，最适合发微信、小红书、即刻、X
5. **高清打印版 PDF** — 矢量文字 + 防跨页截断排版
6. **无损工程包 (`.stepcraft.json`)** — 完整备份标注与原图，随时重新导入继续改

### 5. 内置 Open-Core Pro 授权演示
内置真实 **Lemon Squeezy** 授权激活客户端，同时预留离线体验码，装上即可一键解锁体验全部 Pro 功能：
```text
STEPCRAFT-PRO-DEMO-2026
```

---

## 30 秒装进 Chrome 使用

### 方式一：直接下载 Release 打包好的插件（推荐）
1. 前往 [GitHub Releases](https://github.com/chenhw-hjm/stepcraft/releases/latest) 下载 `stepcraft-v1.0.0-chrome.zip`
2. 解压到本地任意文件夹
3. 打开 Chrome 访问 `chrome://extensions/` → 打开右上角 **「开发者模式」**
4. 点击 **「加载已解压的扩展程序」** → 选择刚解压的文件夹
5. 固定到浏览器工具栏，按快捷键 `Alt+Shift+R`（或点 **「开始录制操作」**）即可开始！

### 方式二：源码构建
```bash
git clone https://github.com/chenhw-hjm/stepcraft.git
cd stepcraft
npm install
npm run build      # 生成图标、TS 校验并构建到 dist/
npm run package    # 打包生成 release/stepcraft-v1.0.0-chrome.zip
```

---

## 本地开发与测试

```bash
npm run test       # 运行 Vitest 单元测试（15 项全通过）
npm run typecheck  # 严格 TypeScript 类型检查
npm run preview    # 在 http://localhost:4173 预览弹窗和工作室界面
```

## 变现与上架指南
想靠这个插件真正赚到钱？我已经为你写好了完整的 [变现落地手册 MONETIZATION.md](./MONETIZATION.md)，包含定价策略、Lemon Squeezy + 爱发电收款接入、Chrome 商店上架清单，以及可直接复制发帖的 Product Hunt / Reddit / 小红书宣传文案。

## 开源协议
MIT © [chenhw-hjm](https://github.com/chenhw-hjm)。
