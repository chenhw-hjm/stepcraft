<div align="center">

<img src="./docs/assets/logo.svg" width="96" height="96" alt="StepCraft Logo" />

# StepCraft

**English** · [简体中文](./README.zh-CN.md) · [Monetization Playbook](./MONETIZATION.md)

**Turn browser clicks into Studio-grade SOP guides, interactive click-through demos, and vertical long posters — 100% locally in your browser.**

*No account. No cloud upload. No $29/month seat tax.*

[![License: MIT](https://img.shields.io/badge/license-MIT-4F46E5?style=flat-square)](./LICENSE)
[![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-6366F1?style=flat-square)](./public/manifest.json)
[![100% Local](https://img.shields.io/badge/privacy-100%25%20local-10B981?style=flat-square)](#-auto-privacy-shield)
[![Tests](https://img.shields.io/badge/tests-15%20passed-22C55E?style=flat-square)](#-development--testing)
[![Bilingual](https://img.shields.io/badge/i18n-EN%20%7C%20%E4%B8%AD%E6%96%87-8B5CF6?style=flat-square)](#)

</div>

---

## Why StepCraft Is 100x Better Than Raw Screenshot Recorders

Most workflow recorders (and even expensive SaaS tools) dump raw, cluttered, full-viewport screenshots into a cloud database you don't control. **StepCraft combines Screen Studio's visual polish, Supademo's interactive click-through player, and irreversible local privacy redaction** into one zero-backend Chrome extension.

| Feature | StepCraft | Mimik | Scribe / Tango |
| :--- | :---: | :---: | :---: |
| **100% Local-First (zero cloud upload)** | **Yes** | Yes | No (Cloud SaaS) |
| **Studio Frame Backgrounds + macOS Browser Chrome** | **6 presets** | No | Paid / limited |
| **Smart Focus Zoom + Spotlight Dimming** | **Auto + manual** | Basic crop | Paid |
| **Auto-Privacy Shield (Emails, Phones, Cards, API Keys, JWT)** | **Irreversible pixel burn** | Partial | Paid Enterprise |
| **Single-File Offline Interactive Demo (`.html`, Supademo-style)** | **Yes (SOP + Play toggle)** | No | Cloud link only |
| **Vertical Long Poster PNG (`一图流长图`)** | **Yes** | No | No |
| **Rich Copy for Notion / Feishu / Yuque / Confluence** | **Yes** | Partial | Yes |
| **Smart Click/Input Coalescing + Password Masking** | **Yes** | Partial | Partial |
| **BYOK AI Polish & Multi-Language Translation** | **DeepSeek / OpenAI / Gemini / Ollama** | OpenAI | Proprietary |
| **Pricing** | **Open-Core (Free + One-Time Pro)** | Free | **$23–$29 / seat / mo** |

---

## Screenshots

### 3-Column Studio Editor (Auto-Redacted API Key + Aurora Frame + Spotlight)
![StepCraft Studio Editor](./docs/assets/studio-editor.png)

### Interactive Click-Through Demo Mode (Single Offline `.html` File)
![StepCraft Interactive Demo Preview](./docs/assets/interactive-demo.png)

### Export Studio (6 Client-Side Targets) & Chrome Extension Popup
| Export Studio | Chrome Extension Popup |
| :---: | :---: |
| ![Export Studio](./docs/assets/export-studio.png) | ![StepCraft Popup](./docs/assets/popup.png) |

---

## Core Capabilities

### 1. Studio Frame Rendering Engine
Every step is composited on an HTML5 Canvas 2D engine with:
- **6 curated backgrounds**: Aurora, Ocean, Sunset, Carbon, Paper, or Raw
- **Optional macOS browser chrome** (traffic lights + live URL pill), rounded corners, padding & soft drop shadow
- **Smart Focus Zoom (`Full / Smart Focus / Tight`)**: automatically centers and zooms into the click region using clamped math so nothing falls off-canvas
- **Spotlight Dimming**: darkens surrounding UI with a crisp cutout rim around the target button

### 2. Auto-Privacy Shield (Irreversible Pixel Redaction)
- Scans visible DOM inputs, text nodes, and open Shadow DOMs during capture for:
  - Passwords & autocomplete secret fields
  - Email addresses
  - Phone numbers (international + China `1[3-9]\d{9}`)
  - Credit card numbers
  - API keys & JWTs (`sk-`, `ghp_`, `AKIA`, `AIza`, `eyJ...`)
  - Custom regex rules & CSS selectors
- Live **Click-to-Blur** element picker inside the floating Shadow-DOM recording HUD
- **True irreversible blur / mosaic**: burned directly into the exported pixels (never a reversible CSS overlay!)

### 3. Smart Capture Engine
- Shadow-DOM isolated floating recording HUD (`REC`, Pause, Manual Snap, Click-to-Blur, Undo, Finish) that automatically hides right before `captureVisibleTab` so it **never pollutes screenshots**
- Semantic element naming waterfall (`aria-label` → `<label for>` → `placeholder` → `title`/`alt` → SVG `<title>` → visible text → landmark context)
- Rapid duplicate click merging (`dblclick`) & sequential input coalescing with automatic password masking
- Persistent session state in `chrome.storage.local` + IndexedDB (`stepcraft-db`) survives MV3 service worker sleep and page navigations

### 4. Export Studio (100% Client-Side)
1. **Markdown + Images (`.zip`)** — ready for GitHub, Obsidian, VitePress & docs
2. **Rich Copy for Notion / Feishu / Yuque / Confluence** — formatted HTML + embedded images
3. **Interactive Demo (`.html`)** — single self-contained offline file with XSS-safe escaping, sticky TOC, Dark/Light theme, lightbox zoom, **AND** a Supademo-style pulsing click-through player with Auto-Play and keyboard navigation
4. **Vertical Long Poster (`.png`)** — stitched high-res infographic with cover banner + CJK/Latin wrapped step cards (made for WeChat, Xiaohongshu, X & Jike)
5. **Print-Ready PDF** — vector text + `break-inside: avoid` page layout
6. **Lossless Package (`.stepcraft.json`)** — backup and re-import to continue editing

### 5. Open-Core Pro Licensing (Preview Built-In!)
StepCraft includes a real **Lemon Squeezy** license activation client plus an offline preview key so anyone can test every Pro feature right away:
```text
STEPCRAFT-PRO-DEMO-2026
```

---

## Install in Chrome in 30 Seconds

### Option A — Download the Prebuilt Release (Fastest)
1. Grab `stepcraft-v1.0.0-chrome.zip` from [GitHub Releases](https://github.com/chenhw-hjm/stepcraft/releases/latest)
2. Unzip it to a folder
3. Open `chrome://extensions/` → enable **Developer mode** (top right)
4. Click **Load unpacked** → select the unzipped folder
5. Pin **StepCraft** to your toolbar and press `Alt+Shift+R` (or click **Start Recording**)!

### Option B — Build From Source
```bash
git clone https://github.com/chenhw-hjm/stepcraft.git
cd stepcraft
npm install
npm run build      # Generates icons, typechecks, builds MV3 extension to dist/
npm run package    # Creates release/stepcraft-v1.0.0-chrome.zip
```
Then load the `dist/` folder in `chrome://extensions/` (**Load unpacked**).

---

## Development & Testing

```bash
npm run test       # Run Vitest unit tests (15 tests covering capture, privacy, math, exporters, license)
npm run typecheck  # Strict TypeScript check
npm run preview    # Preview popup.html & editor.html locally on http://localhost:4173
```

### Project Structure
```text
src/
├── background/index.ts         # MV3 service worker (recording lifecycle, tab capture, storage)
├── content/
│   ├── index.ts                # Capture listeners & HUD orchestration
│   ├── hud.ts                  # Shadow-DOM draggable glass recording bar + Click-to-Blur picker
│   ├── semanticName.ts         # Multi-strategy semantic element naming (EN / 中文)
│   ├── coalescer.ts            # Duplicate click & typing coalescing + password masking
│   └── privacyShield.ts        # DOM + Shadow DOM sensitive data scanner (regex + inputs)
├── shared/
│   ├── types.ts                # Core data models & defaults
│   ├── db.ts                   # IndexedDB (guides) + chrome.storage.local (settings/session)
│   ├── i18n.ts                 # Complete EN / zh-CN translations
│   ├── license.ts              # Open-Core gating + Lemon Squeezy activation
│   ├── studioRenderer.ts       # Canvas 2D Studio Frame compositor & irreversible blur engine
│   ├── aiPolisher.ts           # BYOK client (DeepSeek, OpenAI, Gemini, Ollama, Custom)
│   ├── sampleGuide.ts          # High-DPI synthetic 4-step showcase guide generator
│   └── exporters/              # Markdown ZIP, Interactive HTML, Long Poster PNG, PDF, JSON
├── popup/                      # 360px Chrome extension popup
└── editor/                     # Full-page 3-column Studio Editor + interactive canvas & modals
```

---

## Commercial Roadmap & Monetization
Ready to turn StepCraft into a profitable micro-SaaS? See [MONETIZATION.md](./MONETIZATION.md) for the pricing matrix, Lemon Squeezy + 爱发电 setup guide, Chrome Web Store publishing checklist, and ready-to-post launch copy for Product Hunt, Reddit, and Xiaohongshu.

## License
MIT © [chenhw-hjm](https://github.com/chenhw-hjm). See [LICENSE](./LICENSE).
