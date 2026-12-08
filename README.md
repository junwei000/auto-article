# Auto Article

**Auto Article** 是一个面向 SEO 多平台内容分发的 Chrome Manifest V3 浏览器扩展工作台。用户在外部 AI 工具中为不同平台定制生成 SEO 文章后，可在统一扩展页面中分别维护 **Dev.to**、**Medium**、**Substack** 的独立 Markdown 标题、正文与 SEO 元数据，并通过一键发布入口完成发布前校验与流程编排。

> 当前版本为 **UI 原型阶段（v0.1.0）**：暂未接入任何真实平台发布逻辑，不会向 Dev.to、Medium 或 Substack 发送真实网络请求，权限仅申请最小的 `storage` 与 `tabs`。

## 支持平台

| 平台 | 官网 | 独立配置项 |
| --- | --- | --- |
| **Dev.to** | https://dev.to/ | 标签（上限 4 个）、Canonical URL、封面图 URL、Series、草稿/立即发布 |
| **Medium** | https://medium.com/ | 副标题、标签（上限 5 个）、Canonical URL、草稿/立即发布/不公开列出 |
| **Substack** | https://substack.com/ | 副标题、标签、可见受众（全部/付费）、邮件推送开关、草稿/立即发布 |

## 核心功能

- **多平台完全独立草稿**：Dev.to、Medium、Substack 各自持有独立的标题、Markdown 正文、启用状态与 SEO 参数，互不覆盖。
- **Markdown 实时编辑与安全预览**：支持编辑 / 分屏 / 预览三种视图、GFM 表格/代码块/引用渲染（禁用原始 HTML 注入）、快捷格式工具栏、Tab 缩进与中英文词数/阅读时长统计。
- **高效辅助工具**：支持导入本地 `.md`（自动解析 YAML Frontmatter）、从正文首个 `# 标题` 一键提取标题、显式从其他平台复制正文、以及一键填入三平台差异化示例。
- **本地持久化**：扩展运行时自动使用 `chrome.storage.local`，在浏览器预览/开发模式下自动回退至 `window.localStorage`。
- **一键发布队列（UI 演示）**：点击右上角「一键发布」打开确认与模拟执行弹窗，演示多平台校验与发布状态流转。

## 本地开发与校验

确保已安装 Node.js 20+ 与 npm：

```bash
# 安装依赖
npm install

# 启动本地开发预览服务
npm run dev

# 运行单元测试与组件测试
npm run test

# TypeScript 类型检查
npx tsc --noEmit

# ESLint 代码检查
npm run lint

# 构建 Chrome MV3 扩展包（输出至 dist/）
npm run build
```

## 在 Chrome 中加载扩展（Load Unpacked）

1. 执行 `npm run build`，确认根目录已生成 `dist/`（包含 `manifest.json`、`index.html`、`background.js` 及 `icons/`）。
2. 在 Chrome 地址栏打开 `chrome://extensions/`。
3. 打开右上角的 **开发者模式（Developer mode）**。
4. 点击 **加载已解压的扩展程序（Load unpacked）**，选择本项目中的 `dist/` 目录。
5. 点击浏览器工具栏中的 **Auto Article** 图标即可打开（或聚焦已打开的）SEO 多平台发布台标签页。
