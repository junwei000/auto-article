import type { PlatformArticleMap } from '../types/article';

export function createSampleArticles(): PlatformArticleMap {
  return {
    devto: {
      enabled: true,
      title: 'Building a Zero-Dependency Markdown SEO Pipeline in TypeScript',
      body: `Shipping technical SEO articles across multiple developer platforms breaks quickly when you copy-paste raw drafts by hand. In this guide, we design a deterministic TypeScript Markdown pipeline that validates headings, frontmatter, and canonical links before publishing.

## Why Separate Drafts per Platform?

Search engines penalize duplicate boilerplate, while developer communities expect **runnable snippets** and concise intros instead of newsletter fluff.

| Platform | Primary Reader Intent | Ideal Formatting |
| --- | --- | --- |
| Dev.to | Practical engineering solutions | Code blocks, benchmarks, short H2 sections |
| Medium | Narrative insights & strategy | Strong subtitle, pull quotes, clean rhythm |
| Substack | Recurring reader relationship | Personal intro, curated takeaways, CTA |

## Minimal Frontmatter Parser

\`\`\`ts
export interface SeoFrontmatter {
  title?: string;
  canonicalUrl?: string;
  tags: string[];
}

export function normalizeTags(raw: string[], max = 4): string[] {
  return [...new Set(raw.map((t) => t.trim().toLowerCase()).filter(Boolean))].slice(0, max);
}
\`\`\`

## Pre-Publish Checklist

- Keep titles within **50–65 characters** so SERP snippets do not truncate.
- Always specify \`canonical_url\` pointing to your primary domain when syndicating.
- Limit Dev.to tags to **4 focused topics** such as \`typescript\`, \`seo\`, and \`webdev\`.

> Tip: Treat each platform version as an intentional adaptation, not a verbatim mirror.`,
      tags: ['typescript', 'seo', 'webdev', 'markdown'],
      canonicalUrl: 'https://example.dev/blog/markdown-seo-pipeline-typescript',
      coverImageUrl: 'https://example.dev/images/seo-pipeline-cover.png',
      series: 'Developer SEO Architecture',
      publishMode: 'draft',
    },
    medium: {
      enabled: true,
      title: 'Why Multi-Channel Technical Writing Beats Single-Blog SEO',
      subtitle: 'How independent makers turn one research cycle into three tailored high-intent articles without triggering duplicate-content penalties.',
      body: `Most technical founders publish an article on their company blog, share it once on social media, and watch traffic flatline within 48 hours. The problem is rarely the quality of the research—it is **distribution friction**.

## The Myth of "Write Once, Paste Everywhere"

Copying identical paragraphs across Dev.to, Medium, and Substack creates two silent issues:

1. **Audience mismatch**: A Substack subscriber expects reflection and editorial voice, whereas a Medium reader arriving from search wants structured synthesis.
2. **Missed canonical discipline**: Without a consistent canonical URL strategy, platforms compete against your own domain for search intent.

> Distribution compounds only when every channel feels native to the people who already read there.

## A Sustainable 3-Version Editorial Workflow

Start with one core research outline, then use your external AI workflow to draft **three distinct adaptations**:

- **Dev.to edition**: Lead with architecture diagrams, TypeScript code, and reproducible benchmarks.
- **Medium edition**: Frame the business trade-offs, lessons learned, and crisp subheadings.
- **Substack edition**: Add founder context, weekly metrics, and direct questions for subscribers.

---

When your publishing workspace keeps each edition isolated yet ready to ship together, multi-platform SEO becomes a calm weekly habit rather than an afternoon chore.`,
      tags: ['SEO', 'Technical Writing', 'Content Strategy', 'Indie Hackers'],
      canonicalUrl: 'https://example.dev/blog/multi-channel-technical-writing',
      publishMode: 'draft',
    },
    substack: {
      enabled: true,
      title: '第 14 期：为什么 AI 生成的 SEO 文章总在收录前掉队？',
      subtitle: '拆解内容同质化、标题长度失控与多平台分发节奏的 3 个关键细节',
      body: `上周我和几位独立开发者复盘了过去半年的自然搜索流量，发现一个非常一致的现象：**大家并不缺文章产量，缺的是按平台语境做二次定稿的工作流。**

## 三个最容易被忽略的 SEO 细节

### 1. 同一篇稿子直接群发，反而稀释主题权重

Dev.to 偏好工程细节与代码实操，Medium 偏好观点推演，而 Substack 更看重读者关系与连续视角。把三个平台的标题与正文分开维护，既能提高点击率，也能避免重复内容风险。

### 2. 标题与元信息在发布前才临时补齐

很多优质长文在临近发布时才匆忙填写标签和 \`Canonical URL\`，导致系列归档缺失、标签超限或链接格式出错。

- 标题建议控制在 **50–65 个字符** 左右，兼顾搜索结果展示与信息密度
- 提前在工作台检查标签数量与规范链接格式
- 发布前用实时预览通读一遍代码块与表格排版

> 好的发布台不替你制造噪音，而是帮你把每一篇用心打磨的稿件稳妥送到对应读者面前。

---

本期先聊到这里。如果你也在搭建自己的多平台内容分发流程，欢迎直接回复这封邮件告诉我你最耗时的环节。`,
      tags: ['SEO 实战', '内容增长', '独立开发'],
      audience: 'everyone',
      sendEmail: true,
      publishMode: 'draft',
    },
  };
}
