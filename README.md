<div align="center">

# Auto Article

**Multi-Platform SEO Markdown Workspace for Dev.to, Medium, Substack, and Ameba Blog**

A Chrome Manifest V3 extension that lets you maintain independent Markdown drafts, live-preview GFM formatting, validate SEO metadata, and orchestrate batch publishing—with **real Chrome MV3 auto-fill, draft saving, and publishing for Ameba Blog**—from a single clean tab.

**English** | [简体中文](docs/README.zh-CN.md) | [Русский](docs/README.ru.md) | [日本語](docs/README.ja.md) | [한국어](docs/README.ko.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-slate.svg)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-0F172A.svg)](public/manifest.json)
[![i18n: 5 Languages](https://img.shields.io/badge/i18n-EN%20%7C%20ZH%20%7C%20RU%20%7C%20JA%20%7C%20KO-1A8917.svg)](#supported-languages)

</div>

> **Current Scope:** **Ameba Blog** supports **real Chrome MV3 auto-fill, draft saving, and publishing** using your already-signed-in Chrome session (with clean, XSS-safe Markdown → Ameba HTML conversion). **Dev.to**, **Medium**, and **Substack** currently run in UI simulation mode (zero external requests sent). Permissions remain strictly minimal: `storage`, `scripting`, and `host_permissions` scoped only to `https://blog.ameba.jp/*` and `https://www.ameba.jp/*` (**no** broad `tabs` / browsing-history permission).

![Auto Article Split Workspace](docs/screenshots/workspace-en.png)

---

## Quick Start

### Prerequisites

- **Node.js 20+** (Node.js 22 recommended) and **npm**
- Any Chromium-based browser (**Chrome**, **Edge**, **Brave**, or **Arc**)

### Option 1: Load as a Chrome Extension (Recommended)

Clone the repository and build the Manifest V3 bundle into `dist/`:

```bash
git clone https://github.com/junwei000/auto-article.git
cd auto-article
npm ci
npm run build
```

Then load the extension in your browser:

1. Open `chrome://extensions` in your address bar.
2. Enable **Developer mode** (toggle in the top-right corner).
3. Click **Load unpacked** and select the generated `dist/` folder inside this project.
4. Click the puzzle icon in your browser toolbar and **pin Auto Article** for one-click access.
5. Click the **Auto Article** icon to open (or refocus) the full-page SEO publishing workspace.

### Option 2: Local Development Preview

Want to preview or customize the UI directly in a standard browser tab without loading the extension?

```bash
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`). When Chrome extension APIs are unavailable, Auto Article automatically falls back from `chrome.storage.local` to `window.localStorage` so your drafts and language selection persist across reloads.

---

## How to Use (4-Step Guide)

### Step 1: Prepare Platform-Tailored SEO Drafts with Your AI Tool

Generate tailored Markdown versions for Dev.to, Medium, Substack, and Ameba Blog in your preferred AI writing tool. Auto Article natively parses YAML Frontmatter when importing `.md` files—here is a ready-to-use template:

```markdown
---
title: Building a Zero-Dependency Markdown SEO Pipeline in TypeScript
subtitle: A practical guide to keeping multi-platform technical drafts clean and validated
seo_title: TypeScript Markdown SEO Pipeline Guide
tags: [typescript, seo, webdev, markdown]
canonical_url: https://yourdomain.com/blog/markdown-seo-pipeline
cover_image: https://yourdomain.com/images/seo-pipeline-cover.png
series: Developer SEO Architecture
---

## Why Separate Drafts per Platform?

Tailoring each article to its audience improves search performance and reader engagement...
```

Supported Frontmatter keys: `title`, `subtitle` (or `description`), `seo_title` / `seoTitle` / `search_title` (Ameba search display title), `tags` / `hashtags` (inline array, comma-separated, or YAML list), `canonical_url` / `canonicalUrl`, `cover_image` / `coverImage` / `cover_image_url`, and `series`.

### Step 2: Open the Workspace & Explore Instantly

1. Click the pinned **Auto Article** extension icon to launch the standalone workspace tab.
2. Pick your preferred interface language from the top-right globe switcher (**English**, **简体中文**, **Русский**, **日本語**, or **한국어**). Your choice is auto-detected on first launch and saved locally.
3. New to the tool? Click **Load Samples** in the header to immediately populate realistic, localized SEO drafts across all four platforms and explore the full workflow.

### Step 3: Edit per Platform & Configure SEO Metadata

Switch between **Dev.to**, **Medium**, **Substack**, and **Ameba** in the left sidebar or header pills. Every platform keeps completely isolated drafts and SEO fields.

Four fast ways to populate an editor:
- **Paste Markdown directly**: Edit with the formatting toolbar, Tab indentation, live word/character/reading-time counters (Latin, Cyrillic, CJK & Hangul aware), and **Edit / Split / Preview** view modes. On **Ameba**, use **Copy Ameba HTML** anytime to copy clean, XSS-safe HTML for manual pasting into Ameba's `HTML表示` view.
- **Import `.md` file**: Click **Import .md** to automatically populate title, subtitle, SEO title, tags/hashtags, Canonical URL, cover image, series, and body from YAML Frontmatter.
- **One-click `# H1` extraction**: If your pasted Markdown starts with `# Your Headline` and the title box is empty, click **Extract from # H1** to move it cleanly into the title field.
- **Cross-platform copy**: Need to adapt an existing draft for another platform? Use **Copy from...** to explicitly copy another platform's title and body without overwriting anything unintentionally.

Expand **SEO & Publishing Settings** to configure platform-specific options:

| Platform | Site | Dedicated SEO & Publishing Fields | Built-in Validation Rules | Execution Mode |
| --- | --- | --- | --- | --- |
| **Dev.to** | [dev.to](https://dev.to/) | Tags (max 4), Canonical URL, Cover Image URL, Series, Draft / Publish | Title & body required; tag count `<= 4`; valid `http(s)://` Canonical & Cover URLs | UI Simulation |
| **Medium** | [medium.com](https://medium.com/) | Subtitle, Topics / Tags (max 5), Canonical URL, Draft / Publish / Unlisted | Title & body required; tag count `<= 5`; valid `http(s)://` Canonical URL | UI Simulation |
| **Substack** | [substack.com](https://substack.com/) | Subtitle / Email preview, Tags, Audience (Everyone / Paid only), Send email toggle, Draft / Publish | Title & body required | UI Simulation |
| **Ameba** | [ameba.jp](https://www.ameba.jp/home) | Search Display Title (`検索表示タイトル`, soft `<= 60` chars), Hashtags (max 10, auto-strips `#`), Fill Only / Draft (`下書き保存`) / Publish (`投稿する`) | Title & body required; hashtag count `<= 10` | **Real Chrome MV3** (UI demo in `npm run dev`) |

### Step 4: Run Pre-Flight Checks & Trigger Batch Publish

- Watch the **header status pills** (`Ready` / `Incomplete` / `Disabled`) and the sidebar **Pre-flight Checklist** to spot missing titles, missing bodies, tag limit overruns, or malformed URLs. Clicking any warning jumps straight to that platform.
- Toggle a platform's switch off anytime to exclude it from the batch without losing its draft.
- Click **Publish All (N)** in the top-right corner to review all ready platforms, jump back to fix incomplete drafts, and execute the queue.

![Batch Publish Confirmation Modal](docs/screenshots/publish-modal-en.png)

### Testing Ameba Real Auto-Fill / Draft / Publish in Chrome

1. Sign in to your Ameba account in Chrome (`https://www.ameba.jp/home`). Auto Article never stores credentials or bypasses login/CAPTCHA—it strictly uses your existing signed-in browser session.
2. Build and load `dist/` via `chrome://extensions` → **Load unpacked**, then open the Auto Article workspace tab.
3. Select **Ameba**, write or paste Markdown (or click **Load Samples**), optionally expand **SEO & Publishing Settings** to set `検索表示タイトル`, hashtags (up to 10), and mode (**Draft** is recommended for your first test).
4. Click **Publish All (N)** and confirm that the **Ameba** row shows the green **Real · Chrome Ext** badge, then click **Start Publish**.
5. Auto Article opens `https://blog.ameba.jp/ucs/entry/srventryinsertinput.do` in a foreground tab, switches to `HTML表示` (with visual iframe fallback), fills title, clean safe HTML body, SEO title, and hashtags, and executes your selected mode (`Fill Only`, `下書き保存`, or `投稿する`). If you are not logged in, it stops cleanly and reports `NOT_LOGGED_IN`.

---

## Supported Languages

Auto Article ships with full compile-time-verified UI internationalization and Chrome MV3 `_locales` support for 5 languages:

| Code | Language | UI Dictionary | Chrome `_locales` |
| --- | --- | --- | --- |
| `en` | English (Default) | `src/i18n/locales/en.ts` | `public/_locales/en/messages.json` |
| `zh` | 简体中文 | `src/i18n/locales/zh.ts` | `public/_locales/zh_CN/messages.json` |
| `ru` | Русский | `src/i18n/locales/ru.ts` | `public/_locales/ru/messages.json` |
| `ja` | 日本語 | `src/i18n/locales/ja.ts` | `public/_locales/ja/messages.json` |
| `ko` | 한국어 | `src/i18n/locales/ko.ts` | `public/_locales/ko/messages.json` |

---

## FAQ

### Why does each platform require its own independent draft?
Search engines can dilute rankings when verbatim copies appear across multiple domains, and every community expects a different voice—Dev.to readers want runnable code and benchmarks, Medium readers want structured narrative takeaways, Substack subscribers expect personal newsletter context, and Ameba Blog readers prefer scannable mobile-friendly Japanese/bilingual formatting with clean HTML and hashtags. Keeping drafts independent lets you adapt each version intentionally while managing them in one place.

### Where are my drafts and language preference stored?
Everything stays **100% local** in your browser. Inside the Chrome extension, drafts and locale preferences are stored in `chrome.storage.local`. In local preview mode (`npm run dev`), they fall back to `window.localStorage`. Auto Article does not send your articles, metadata, or telemetry to any external server.

### Does clicking "Publish All" actually publish to my accounts?
- **Ameba Blog (inside Chrome Extension):** **Yes.** It opens the Ameba editor tab using your existing signed-in browser session and executes your chosen mode (**Fill Only**, **Draft**, or **Publish**). Outside the Chrome extension (`npm run dev`), it safely falls back to UI simulation.
- **Dev.to, Medium, and Substack:** Not yet—they run in local UI simulation mode only and send zero network requests.

### Why does the extension request `scripting` and Ameba `host_permissions`?
To auto-fill the Ameba Blog editor (`https://blog.ameba.jp/*`) and verify login state cleanly without requesting the broad `tabs` permission. Auto Article never requests access to unrelated websites or browsing history.

---

## Development Scripts

```bash
npm run dev        # Start local Vite dev server (localStorage fallback)
npm run test       # Run Vitest + React Testing Library test suite
npx tsc --noEmit   # Run strict TypeScript type checking
npm run lint       # Run ESLint across the codebase
npm run build      # Typecheck and build Chrome MV3 package into dist/
```

## Roadmap

- **Phase 1 (Completed):** Multi-platform independent Markdown studio, safe GFM live preview, YAML Frontmatter import, pre-flight SEO checks, 5-language i18n, and **real Chrome MV3 Ameba Blog integration** (safe Markdown → HTML converter + auto-fill / draft / publish).
- **Phase 2 (Planned):** Optional opt-in publishing adapters for Dev.to API, Medium, and Substack with granular host permissions and dry-run previews.

## Contributing & License

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a Pull Request.

Released under the [MIT License](LICENSE).
