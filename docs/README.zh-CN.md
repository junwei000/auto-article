<div align="center">

# Auto Article

**面向 Dev.to、Medium 与 Substack 的多平台 SEO Markdown 发布工作台**

一款 Chrome Manifest V3 浏览器扩展，帮助你在单个独立标签页中分平台维护 Markdown 草稿、实时安全预览 GFM 排版、校验 SEO 元数据并编排一键发布流程。

[English](../README.md) | **简体中文** | [Русский](./README.ru.md) | [日本語](./README.ja.md) | [한국어](./README.ko.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-slate.svg)](../LICENSE)
[![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-0F172A.svg)](../public/manifest.json)
[![i18n: 5 Languages](https://img.shields.io/badge/i18n-EN%20%7C%20ZH%20%7C%20RU%20%7C%20JA%20%7C%20KO-1A8917.svg)](#支持语言)

</div>

> **当前版本说明（`v0.1.0` UI 预览阶段）：** 暂未接入任何真实平台发布引擎。点击「一键发布」仅在本地演示多平台发布状态流转，**不会**向 Dev.to、Medium 或 Substack 发送任何真实网络请求；扩展仅声明最小的 `storage` 权限（零站点访问权限、零浏览历史权限）。

![Auto Article 分屏工作台](./screenshots/workspace-en.png)

---

## 快速开始（安装与启动）

### 前置环境要求

- **Node.js 20+**（推荐 Node.js 22）与 **npm**
- 任意 Chromium 内核浏览器（**Chrome**、**Edge**、**Brave** 或 **Arc**）

### 方式一：加载为 Chrome 扩展（推荐）

克隆仓库并构建 Manifest V3 扩展包至 `dist/` 目录：

```bash
git clone https://github.com/junwei000/auto-article.git
cd auto-article
npm ci
npm run build
```

按以下步骤在浏览器中加载扩展：

1. 在浏览器地址栏打开 `chrome://extensions`。
2. 开启右上角的 **开发者模式（Developer mode）**。
3. 点击左上角 **加载已解压的扩展程序（Load unpacked）**，选择本项目根目录下的 `dist/` 文件夹。
4. 点击浏览器右上角扩展拼图图标，将 **Auto Article** 固定（Pin）到工具栏。
5. 点击工具栏中的 **Auto Article** 图标，即可打开（或聚焦已打开的）独立 SEO 多平台发布台标签页。

### 方式二：本地开发预览模式

如果只想在普通浏览器标签页中体验或调试界面，可直接启动 Vite 开发服务：

```bash
npm run dev
```

打开终端输出的地址（默认 `http://localhost:5173`）。当处于非扩展环境时，工作台会自动从 `chrome.storage.local` 降级到 `window.localStorage`，草稿内容与界面语言偏好依然会在本地持久保存。

---

## 4 步上手指南（使用教程）

### Step 1：用外部 AI 准备各平台定制 SEO Markdown 稿件

在你常用的 AI 工具中，分别为 Dev.to、Medium 与 Substack 生成差异化的 SEO Markdown 文章。工作台支持直接导入带 YAML Frontmatter 的 `.md` 文件，可直接参考下方模板：

```markdown
---
title: 用 TypeScript 构建零依赖 Markdown SEO 发布校验流水线
subtitle: 在多平台技术分发前自动检查标题、标签与规范链接的实用方案
tags: [typescript, seo, webdev, markdown]
canonical_url: https://yourdomain.com/blog/markdown-seo-pipeline
cover_image: https://yourdomain.com/images/seo-pipeline-cover.png
series: Developer SEO Architecture
---

## 为什么每个平台需要独立维护草稿？

按不同社区的读者预期做针对性定稿，可以显著提升点击率与搜索表现...
```

支持的 Frontmatter 字段：`title`、`subtitle`（或 `description`）、`tags`（行内数组、逗号分隔或 YAML 列表）、`canonical_url` / `canonicalUrl`、`cover_image` / `coverImage` / `cover_image_url`、`series`。

### Step 2：打开独立发布台 & 一键体验

1. 点击浏览器工具栏中固定的 **Auto Article** 图标，打开全屏独立发布台。
2. 在右上角地球图标下拉菜单中随时切换 **5 种界面语言**（`English`、`简体中文`、`Русский`、`日本語`、`한국어`）；首次打开会根据浏览器语言自动识别并持久化保存。
3. 首次使用建议直接点击右上角 **填入示例（Load Samples）**，一键填充三平台本地化 SEO 示例稿件，快速熟悉整体布局与预览效果。

### Step 3：分平台录入与 SEO 参数配置

通过左侧平台列表或顶部平台胶囊在 **Dev.to**、**Medium**、**Substack** 之间切换，三者草稿与配置完全隔离、互不覆盖。

四种高效录入方式：
- **直接粘贴 / 编辑 Markdown**：支持顶部快捷格式工具栏、Tab 缩进、多语言词数/字符/阅读时长统计（准确识别中/英/俄/日/韩），以及 **编辑 / 分屏 / 预览** 三种视图切换。
- **导入 `.md` 文件**：点击 **导入 .md**，自动解析 YAML Frontmatter 填入标题、副标题、标签、Canonical URL、封面图与系列名。
- **一键提取 `# H1` 标题**：当标题栏为空且正文首行是 `# 标题` 时，点击 **从正文 # 标题提取** 即可自动拆分到标题输入框。
- **显式跨平台复制**：如需基于某平台稿件改写，可点击 **从其他平台复制** 显式拷贝标题与正文，避免误覆盖。

点击展开 **SEO 与发布参数** 面板，按平台精细化配置元数据：

| 平台 | 官网 | 专属 SEO 与发布配置项 | 内置发布前校验规则 |
| --- | --- | --- | --- |
| **Dev.to** | [dev.to](https://dev.to/) | 标签（上限 4 个）、Canonical URL、封面图 URL、Series、草稿 / 立即发布 | 校验标题与正文必填、标签数 `<= 4`、Canonical 与封面图链接需为 `http(s)://` |
| **Medium** | [medium.com](https://medium.com/) | 副标题、话题标签（上限 5 个）、Canonical URL、草稿 / 立即发布 / 不公开列出 | 校验标题与正文必填、标签数 `<= 5`、Canonical URL 需为 `http(s)://` |
| **Substack** | [substack.com](https://substack.com/) | 副标题 / 邮件摘要、标签、可见受众（全部读者 / 仅付费订阅）、邮件推送开关、草稿 / 立即发布 | 校验标题与正文必填 |

### Step 4：发布前质检与一键发起发布

- 随时关注顶部 **平台状态胶囊**（已就绪 / 待完善 / 未启用）与左侧底部 **发布前检查清单**，缺失标题或正文、标签超限、URL 格式有误都会实时提示，点击问题条目可直接跳转修复。
- 暂不需要发布的平台可直接关闭开关，已有草稿与配置会自动保留。
- 准备就绪后点击右上角 **一键发布 (N)**，打开多平台队列确认弹窗核对清单并运行发布演示。

![一键发布确认弹窗](./screenshots/publish-modal-en.png)

> **诚实说明：** 当前 `v0.1.0` 为 UI 演示阶段，点击「开始一键发布（UI 演示）」仅在本地模拟三步状态流转（校验 Markdown 与 SEO 参数 → 模拟填入标题与正文 → 模拟发布完成），不会触发任何真实外部请求。

---

## 支持语言

Auto Article 提供编译期类型校验的 5 语界面国际化及 Chrome MV3 `_locales` 本地化目录：

| 语言代码 | 语言名称 | 界面词典 | Chrome `_locales` |
| --- | --- | --- | --- |
| `en` | English（默认） | `src/i18n/locales/en.ts` | `public/_locales/en/messages.json` |
| `zh` | 简体中文 | `src/i18n/locales/zh.ts` | `public/_locales/zh_CN/messages.json` |
| `ru` | Русский | `src/i18n/locales/ru.ts` | `public/_locales/ru/messages.json` |
| `ja` | 日本語 | `src/i18n/locales/ja.ts` | `public/_locales/ja/messages.json` |
| `ko` | 한국어 | `src/i18n/locales/ko.ts` | `public/_locales/ko/messages.json` |

---

## 常见问题（FAQ）

### 为什么每个平台需要分别输入独立的原文草稿？
将一字不差的稿件直接群发多个平台容易触发搜索引擎重复内容权重稀释，同时各社区读者偏好截然不同：Dev.to 偏好工程代码与实测数据，Medium 偏好结构化观点叙事，Substack 更重视作者与订阅者的持续沟通。分平台维护让你既保持内容差异化，又无需在多个标签页间反复切换。

### 我的草稿内容和语言设置保存在哪里？
全部数据**100% 仅保存在浏览器本地**。在 Chrome 扩展运行时使用 `chrome.storage.local`，在 `npm run dev` 本地预览模式下自动回退至 `window.localStorage`。Auto Article 不会将你的文章、配置或使用数据上传到任何第三方服务器。

### 现在点击「一键发布」会真的把文章发到我的账号吗？
不会。当前 `v0.1.0` 仅覆盖工作台 UI 与发布前校验流程，一键发布弹窗为本地状态演示模式，可以放心体验。真实平台发布适配器计划在 **Phase 2** 阶段按需接入。

---

## 本地开发常用命令

```bash
npm run dev        # 启动本地开发预览（自动降级 localStorage）
npm run test       # 运行 Vitest + React Testing Library 测试
npx tsc --noEmit   # 运行 TypeScript 严格类型检查
npm run lint       # 运行 ESLint 代码规范检查
npm run build      # 类型检查并构建 Chrome MV3 扩展包至 dist/
```

## 路线图

- **Phase 1（当前 `v0.1.0`）：** 三平台独立 Markdown 编辑台、安全 GFM 实时预览（禁用原始 HTML 注入）、YAML Frontmatter 导入、SEO 发布前检查、5 语国际化及一键发布 UI 演示。
- **Phase 2（规划中）：** 接入可选的 Dev.to API、Medium、Substack 真实发布适配器，并支持最小化按需授权与 Dry-run 演练。

## 参与贡献与开源协议

欢迎提交 Issue 或 Pull Request！提交前请先阅读 [CONTRIBUTING.md](../CONTRIBUTING.md)。

本项目基于 [MIT License](../LICENSE) 开源。
