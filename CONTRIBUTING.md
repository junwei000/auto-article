# Contributing to Auto Article

Thank you for your interest in contributing to **Auto Article**! We welcome bug reports, localization improvements, UI/UX refinements, and pull requests.

## Prerequisites

- **Node.js 20+** (Node.js 22 recommended; matches CI)
- **npm 9+**
- A Chromium-based browser (Chrome, Edge, Brave, Arc) for testing the unpacked Manifest V3 extension

## Local Development Setup

```bash
git clone https://github.com/junwei000/auto-article.git
cd auto-article
npm ci
```

Run the workspace locally in browser preview mode (uses `localStorage` fallback):

```bash
npm run dev
```

Build the Chrome Manifest V3 extension bundle into `dist/`:

```bash
npm run build
```

Then open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select the `dist/` directory.

## Quality Checks

Before opening a pull request, make sure every check passes with zero errors or warnings:

```bash
npm run lint
npx tsc --noEmit
npm run test
npm run build
```

## Internationalization (i18n) Guidelines

Auto Article supports 5 languages: English (`en`), Simplified Chinese (`zh`), Russian (`ru`), Japanese (`ja`), and Korean (`ko`).

- UI dictionaries live in `src/i18n/locales/{en,zh,ru,ja,ko}.ts` and conform to the strict `TranslationDictionary` TypeScript interface in `src/i18n/types.ts`.
- Whenever you add, rename, or remove a UI string key, update `TranslationDictionary` and **all 5 locale files** so compile-time type checks and the i18n parity test suite pass.
- Chrome extension manifest strings live in `public/_locales/{en,zh_CN,ru,ja,ko}/messages.json`.
- Keep button and badge labels concise so the header bar stays crisp without wrapping at `1280px` and `1440px` viewports (especially in Russian).

## Security & Scope Notes

- Never introduce raw HTML rendering in the Markdown preview (no `dangerouslySetInnerHTML`, no `rehype-raw`).
- Keep Chrome extension permissions minimal (`storage`, `scripting`, and `host_permissions` scoped strictly to `https://blog.ameba.jp/*` and `https://www.ameba.jp/*`; never request broad `tabs` or browsing-history permissions).
- Never commit API keys, tokens, personal local paths, or sensitive data.

## Pull Request Process

1. Fork the repository and create a descriptive feature branch from `main`.
2. Add or update unit/component tests for any behavior changes.
3. Run all quality checks (`lint`, `tsc --noEmit`, `test`, `build`).
4. Open a Pull Request targeting `main` with a clear summary of your changes and screenshots for UI updates.
