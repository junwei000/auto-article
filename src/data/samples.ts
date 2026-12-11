import type { Locale } from '../i18n';
import type { PlatformArticleMap } from '../types/article';

const SAMPLE_ARTICLES_BY_LOCALE: Record<Locale, () => PlatformArticleMap> = {
  en: () => ({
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
      subtitle:
        'How independent makers turn one research cycle into three tailored high-intent articles without triggering duplicate-content penalties.',
      body: `Most technical founders publish an article on their company blog, share it once on social media, and watch traffic flatline within 48 hours. The problem is rarely the quality of the research—it is **distribution friction**.

## The Myth of "Write Once, Paste Everywhere"

Copying identical paragraphs across Dev.to, Medium, and Substack creates two silent issues:

1. **Audience mismatch**: A Substack subscriber expects reflection and editorial voice, whereas a Medium reader arriving from search wants structured synthesis.
2. **Missed canonical discipline**: Without a consistent canonical URL strategy, platforms compete against your own domain for search intent.

> Distribution compounds only when every channel feels native to the people who already read there.

## A Sustainable 3-Version Editorial Workflow

Start with one core research outline, then draft **three distinct adaptations**:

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
      title: 'Issue #14: Why AI-Assisted SEO Drafts Stall Before Indexing',
      subtitle:
        'Three practical fixes for duplicate phrasing, bloated headlines, and messy multi-platform release workflows.',
      body: `Last week I reviewed six months of organic search analytics with three indie founders. One pattern stood out immediately: **none of them lacked writing volume—they lacked a calm pre-publish workflow tailored to each channel.**

## Three SEO Details That Quietly Make the Difference

### 1. Verbatim cross-posting dilutes topical authority

Dev.to rewards runnable code and crisp architecture trade-offs, Medium rewards narrative clarity, and Substack rewards a consistent voice. Maintaining separate drafts lifts both click-through rate and reader retention.

### 2. Metadata gets rushed five minutes before launch

Even strong essays lose search visibility when tags exceed platform limits or \`Canonical URL\` fields are left blank at the last second.

- Aim for **50–65 characters** on primary headlines for clean search snippets.
- Verify tag counts and canonical links before entering the publish queue.
- Scan code blocks and tables in live preview before hitting send.

> A great publishing studio doesn't add noise—it helps thoughtful work reach the right readers cleanly.

---

That's it for this issue. If you run a multi-channel editorial workflow of your own, hit reply and tell me which step still eats the most time.`,
      tags: ['SEO Playbook', 'Content Growth', 'Indie Makers'],
      audience: 'everyone',
      sendEmail: true,
      publishMode: 'draft',
    },
    ameba: {
      enabled: true,
      title: 'How to Write Clean, Readable SEO Posts for Ameba Blog from Markdown',
      seoTitle: 'Ameba Blog Markdown to Safe HTML SEO Workflow Guide',
      body: `Writing long-form articles directly inside a rich-text editor makes formatting inconsistent. With a Markdown-first workflow, you can draft cleanly and convert headings, lists, and comparison tables into safe Ameba HTML automatically.

## Three Formatting Rules That Boost Ameba Readability

Ameba Blog readers skim on mobile first, so clear visual rhythm matters more than dense walls of text.

| Element | Markdown Input | Ameba HTML Output |
| --- | --- | --- |
| Section heading | \`## Heading\` | \`<h2>\` with clear hierarchy |
| Comparison table | GFM pipe table | Clean bordered \`<table>\` |
| Code snippet | Fenced block | Escaped \`<pre><code>\` |

## Pre-Publish SEO Checklist for Ameba

- Set a focused **Search Display Title** under 60 characters for Google snippets.
- Choose up to **10 relevant hashtags** (without leading \`#\`) to reach topic feeds.
- Save as a **Draft** first to preview mobile layout inside Ameba before publishing.

> Tip: Keep paragraphs concise (2–3 sentences) so Japanese and international mobile readers stay engaged.`,
      tags: ['AmebaBlog', 'SEO', 'Markdown', 'BloggingTips'],
      publishMode: 'draft',
    },
  }),

  zh: () => ({
    devto: {
      enabled: true,
      title: '用 TypeScript 构建零依赖 Markdown SEO 发布校验流水线',
      body: `当你需要把技术 SEO 文章分发到多个开发者社区时，靠手工复制粘贴很容易出现标题截断、标签超限和规范链接遗漏。本文介绍如何用 TypeScript 设计一条轻量、可复用的 Markdown 发布前校验流水线。

## 为什么每个平台需要独立维护草稿？

搜索引擎会弱化高度雷同的搬运内容，而技术社区读者更期待**可运行的代码片段**与直击痛点的工程细节，而不是冗长的营销导语。

| 平台 | 核心读者预期 | 推荐内容结构 |
| --- | --- | --- |
| Dev.to | 工程实战与代码方案 | 代码块、基准对比、紧凑 H2 章节 |
| Medium | 行业洞察与方法论 | 强副标题、观点金句、清晰叙事节奏 |
| Substack | 周期专栏与深度信任 | 作者近况、精选拆解、读者互动引导 |

## 极简 Frontmatter 标签规范化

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

## 发布前检查清单

- 将标题长度控制在 **50–65 字符** 区间，避免搜索结果摘要被截断。
- 分发转载时始终配置指向主站的 \`canonical_url\`。
- Dev.to 标签严格控制在 **4 个核心主题** 以内，例如 \`typescript\`、\`seo\`、\`webdev\`。

> 建议：把每个平台的版本当成有针对性的改编，而非原封不动的镜像搬运。`,
      tags: ['typescript', 'seo', 'webdev', 'markdown'],
      canonicalUrl: 'https://example.dev/blog/markdown-seo-pipeline-typescript',
      coverImageUrl: 'https://example.dev/images/seo-pipeline-cover.png',
      series: '开发者 SEO 架构实战',
      publishMode: 'draft',
    },
    medium: {
      enabled: true,
      title: '为什么多渠道技术写作比单一博客更能沉淀自然流量',
      subtitle: '独立开发者如何将一次深度调研拆解为三篇差异化高意图文章，同时规避重复内容降权',
      body: `很多技术创业者把长文发在官网博客后，在社交媒体转发一次，48 小时后流量便迅速归零。问题往往不在内容深度，而在**分发摩擦力过高**。

## 「一稿群发」的隐形代价

把完全相同的段落直接复制到 Dev.to、Medium 与 Substack，会带来两个容易被忽视的问题：

1. **读者语境错位**：Substack 订阅者期待持续的个人视角，而通过搜索进入 Medium 的读者更看重结构化的观点推演。
2. **Canonical 策略缺失**：缺少统一的规范链接配置，会让外部平台与自家主站争夺同一组关键词权重。

> 只有当每个渠道的内容都贴合当地读者的阅读习惯时，分发才会产生复利。

## 可持续的三版本编辑工作流

从同一份调研提纲出发，借助外部 AI 工具分别产出**三个定制版本**：

- **Dev.to 版本**：突出架构图、TypeScript 代码与可复现数据。
- **Medium 版本**：聚焦产品取舍、经验复盘与节奏明快的小标题。
- **Substack 版本**：补充创作者背景、每周指标复盘与读者互动提问。

---

当发布台能把三份草稿清晰隔离又统一校验时，多平台 SEO 分发就会从繁琐体力活变成轻松的每周习惯。`,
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
    ameba: {
      enabled: true,
      title: '用 Markdown 高效撰写 Ameba 博客 SEO 长文并一键转安全 HTML',
      seoTitle: 'Ameba 博客 Markdown 转 HTML 与 SEO 发文实操指南',
      body: `直接在网页富文本编辑器里敲长文，很容易出现标题层级混乱、表格错位和代码样式丢失。采用 Markdown 优先工作流，可以在本地定稿后一键转为干净安全的 Ameba HTML 并自动填入编辑页。

## 提升 Ameba 完读率的 3 个排版要点

Ameba 读者以移动端浏览为主，清晰的小标题与留白节奏远比大段文字更易阅读。

| 排版元素 | Markdown 写法 | Ameba HTML 输出 |
| --- | --- | --- |
| 章节小标题 | \`## 二级标题\` | 语义化 \`<h2>\` 标签 |
| 对比表格 | GFM 管道表格 | 自带浅灰边框的 \`<table>\` |
| 引用高亮 | \`> 引用文本\` | 标准 \`<blockquote>\` |

## Ameba 发布前检查建议

- 选填 **検索表示タイトル**（建议 ≤60 字符），优化搜索结果展示。
- 精选不超过 **10 个ハッシュタグ**（无需输入 \`#\`），精准进入话题流。
- 首次实测建议默认使用 **草稿（下書き保存）** 模式，确认排版无误后再正式投稿。

> 提示：在 Chrome 扩展中已登录 Ameba 时，一键发布将自动打开编辑页并填入全部字段。`,
      tags: ['アメブロ', 'SEO対策', 'Markdown', 'ブログ運営'],
      publishMode: 'draft',
    },
  }),

  ru: () => ({
    devto: {
      enabled: true,
      title: 'SEO-конвейер для Markdown на TypeScript без внешних зависимостей',
      body: `Публикация технических SEO-статей сразу на нескольких площадках быстро превращается в хаос, если копировать черновики вручную. В этом руководстве мы соберём предсказуемый конвейер на TypeScript для проверки заголовков, frontmatter и канонических ссылок до выхода материала.

## Зачем вести отдельный черновик для каждой площадки?

Поисковые системы хуже ранжируют дублирующийся текст, а аудитория Dev.to ждёт **рабочий код** и сжатые технические выводы вместо длинных рассылочных вступлений.

| Площадка | Ожидания читателя | Оптимальный формат |
| --- | --- | --- |
| Dev.to | Практические инженерные решения | Блоки кода, замеры, короткие H2-секции |
| Medium | Аналитика и продуктовые выводы | Сильный подзаголовок, цитаты, плавный ритм |
| Substack | Регулярная связь с подписчиками | Личный контекст, тезисы недели, вопрос в конце |

## Минимальный нормализатор тегов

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

## Чек-лист перед публикацией

- Держите длину заголовка в пределах **50–65 символов**, чтобы сниппет в поиске не обрезался.
- Указывайте \`canonical_url\` на основной домен при кросс-постинге.
- Ограничивайте теги на Dev.to **4 точными темами**, например \`typescript\`, \`seo\`, \`webdev\`.

> Совет: рассматривайте каждую версию как осознанную адаптацию, а не слепую копию.`,
      tags: ['typescript', 'seo', 'webdev', 'markdown'],
      canonicalUrl: 'https://example.dev/blog/markdown-seo-pipeline-typescript',
      coverImageUrl: 'https://example.dev/images/seo-pipeline-cover.png',
      series: 'Архитектура SEO для разработчиков',
      publishMode: 'draft',
    },
    medium: {
      enabled: true,
      title: 'Почему мультиканальные технические статьи обгоняют одиночный блог',
      subtitle:
        'Как независимые разработчики превращают одно исследование в три точных материала без санкций за дублирование контента.',
      body: `Большинство основателей выкладывают статью в корпоративный блог, один раз делятся ссылкой в соцсетях и через 48 часов видят нулевой трафик. Проблема почти никогда не в качестве текста — всё упирается в **трение при дистрибуции**.

## Миф о стратегии «написал один раз — вставил везде»

Копирование одного и того же текста в Dev.to, Medium и Substack создаёт две скрытые проблемы:

1. **Несовпадение контекста**: подписчик Substack ждёт авторский взгляд, тогда как читатель Medium из поиска ищет структурированный разбор.
2. **Потеря каноничности**: без дисциплины \`Canonical URL\` сторонние площадки начинают конкурировать с вашим же доменом.

> Дистрибуция даёт накопительный эффект только тогда, когда статья ощущается нативной на каждой площадке.

## Устойчивый процесс в три редакции

Начните с одного плана исследования и подготовьте **три независимых варианта**:

- **Версия для Dev.to**: архитектура, код на TypeScript и воспроизводимые метрики.
- **Версия для Medium**: продуктовые компромиссы, выводы и выразительные подзаголовки.
- **Версия для Substack**: закулисье недели, цифры и прямой вопрос подписчикам.

---

Когда рабочее пространство держит черновики раздельно и проверяет SEO заранее, мультиканальная публикация становится спокойной еженедельной привычкой.`,
      tags: ['SEO', 'Technical Writing', 'Content Strategy', 'Indie Hackers'],
      canonicalUrl: 'https://example.dev/blog/multi-channel-technical-writing',
      publishMode: 'draft',
    },
    substack: {
      enabled: true,
      title: 'Выпуск №14: почему AI-черновики для SEO застревают до индексации',
      subtitle:
        'Три практических приёма против шаблонных формулировок, слишком длинных заголовков и хаоса перед публикацией.',
      body: `На прошлой неделе я разобрал полугодовую органику вместе с тремя инди-разработчиками. Картина оказалась одинаковой: **проблема была не в количестве текстов, а в отсутствии спокойной финальной проверки под каждую площадку.**

## Три SEO-детали, которые решают исход

### 1. Дословный кросс-постинг размывает релевантность

Dev.to ценит инженерную конкретику, Medium — цельный нарратив, а Substack — регулярный диалог с читателем. Раздельные черновики одновременно повышают CTR и удержание.

### 2. Метаданные заполняются в последние пять минут

Даже сильные статьи теряют показы, когда превышен лимит тегов или забыт \`Canonical URL\`.

- Ориентируйтесь на **50–65 символов** в заголовке для чистого сниппета в выдаче.
- Проверяйте лимит тегов и формат канонических ссылок до запуска публикации.
- Просматривайте блоки кода и таблицы в живом превью перед отправкой.

> Хорошая студия публикаций не создаёт лишнего шума — она аккуратно доводит продуманный текст до нужного читателя.

---

На сегодня всё. Если вы тоже ведёте несколько площадок параллельно, ответьте на это письмо и расскажите, какой шаг отнимает больше всего времени.`,
      tags: ['SEO-практика', 'Контент-маркетинг', 'Инди-разработка'],
      audience: 'everyone',
      sendEmail: true,
      publishMode: 'draft',
    },
    ameba: {
      enabled: true,
      title: 'Как готовить SEO-статьи для Ameba Blog в Markdown и публиковать без ручной вёрстки',
      seoTitle: 'Markdown в безопасный HTML для Ameba Blog: пошаговый SEO-гайд',
      body: `Набирать длинные статьи прямо в визуальном редакторе неудобно: ломаются заголовки, таблицы и блоки кода. Подход Markdown-first позволяет спокойно отредактировать черновик и автоматически преобразовать его в чистый безопасный HTML для Ameba.

## Три правила оформления для читателей Ameba

Большинство читателей открывают Ameba со смартфона, поэтому короткие абзацы и чёткая структура напрямую влияют на дочитываемость.

| Элемент | Разметка Markdown | Вывод для Ameba HTML |
| --- | --- | --- |
| Подзаголовок | \`## Раздел\` | Семантический \`<h2>\` |
| Таблица | GFM-таблица | Аккуратная \`<table>\` с рамками |
| Цитата | \`> Тезис\` | Блок \`<blockquote>\` |

## Чек-лист перед сохранением в Ameba

- Задайте **SEO-заголовок для поиска** до 60 символов для точного сниппета.
- Добавьте до **10 хэштегов** без символа \`#\` для попадания в тематические ленты.
- Для первой проверки используйте режим **Черновик**, чтобы оценить верстку на стороне Ameba.

> Совет: в расширении Chrome автозаполнение сразу подставит заголовок, HTML-текст, SEO-заголовок и хэштеги.`,
      tags: ['AmebaBlog', 'SEO', 'Markdown', 'Блогинг'],
      publishMode: 'draft',
    },
  }),

  ja: () => ({
    devto: {
      enabled: true,
      title: 'TypeScriptで作るゼロ依存Markdown SEO配信チェックパイプライン',
      body: `複数の開発者向けプラットフォームへ技術SEO記事を配信するとき、手作業のコピー＆ペーストでは見出し崩れやタグ上限超過、Canonical URLの記入漏れが頻発します。本記事ではTypeScriptだけで完結する軽量な公開前検証パイプラインを設計します。

## なぜ媒体ごとに独立した下書きを持つべきか？

検索エンジンは同一文面の量産を評価しにくく、開発者コミュニティではメルマガ風の導入よりも**そのまま動かせるコード例**と簡潔な設計解説が好まれます。

| 媒体 | 読者の主な目的 | 最適な構成 |
| --- | --- | --- |
| Dev.to | 実装手順とコード解決策 | コードブロック、計測値、簡潔なH2構成 |
| Medium | 業界洞察とプロダクト論 | 明確なサブタイトル、引用、読みやすいリズム |
| Substack | 継続的な読者との関係構築 | 書き手の背景、要点まとめ、返信を促す締め |

## 最小限のFrontmatterタグ正規化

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

## 公開前チェックリスト

- 検索結果で省略されないようタイトルは **50〜65文字** 程度を目安に整える。
- 転載時は必ず自社ドメインを指す \`canonical_url\` を指定する。
- Dev.to のタグは \`typescript\`・\`seo\`・\`webdev\` など **最大4件** に絞る。

> ヒント：各媒体の原稿は単なる複製ではなく、読者文脈に合わせた意図的な再編集として扱いましょう。`,
      tags: ['typescript', 'seo', 'webdev', 'markdown'],
      canonicalUrl: 'https://example.dev/blog/markdown-seo-pipeline-typescript',
      coverImageUrl: 'https://example.dev/images/seo-pipeline-cover.png',
      series: 'Developer SEO Architecture',
      publishMode: 'draft',
    },
    medium: {
      enabled: true,
      title: '単一ブログSEOよりマルチチャネル技術発信が伸び続ける理由',
      subtitle:
        '1回のリサーチから重複コンテンツのペナルティを避けつつ、意図の異なる3本の記事へ展開する編集設計。',
      body: `多くの技術系ファウンダーは自社ブログに記事を公開し、SNSで一度だけ告知して、48時間後にアクセスが止まる経験をしています。原因は記事の質ではなく、**配信ワークフローの摩擦**にあります。

## 「1本書いて全部に貼る」の落とし穴

Dev.to・Medium・Substack へ同じ段落をそのまま貼り付けると、次の2つの問題が静かに蓄積します。

1. **読者期待のズレ**：Substack の購読者は継続的な視点を求め、検索経由の Medium 読者は体系的な整理を求めます。
2. **Canonical 設計の欠落**：正規URLを一貫して設定しないと、外部媒体が自社ドメインと検索順位を奪い合います。

> 各チャネルの読者にとって自然な表現へ整えたとき、初めて配信の複利が働き始めます。

## 無理なく続く3バージョン編集フロー

1つの調査アウトラインを起点に、外部AIツールも活用して**3つの専用ドラフト**を作成します。

- **Dev.to 版**：アーキテクチャ図、TypeScriptコード、再現手順を前面に出す。
- **Medium 版**：ビジネス上のトレードオフ、学び、明快な小見出しで組み立てる。
- **Substack 版**：開発の舞台裏、週次メトリクス、購読者への問いかけを添える。

---

ワークスペース上で下書きを分離しつつ一括検証できれば、マルチプラットフォームSEOは負担の大きい作業から穏やかな週次習慣へと変わります。`,
      tags: ['SEO', 'Technical Writing', 'Content Strategy', 'Indie Hackers'],
      canonicalUrl: 'https://example.dev/blog/multi-channel-technical-writing',
      publishMode: 'draft',
    },
    substack: {
      enabled: true,
      title: '第14号：AI生成のSEO記事がインデックス前に伸び悩む3つの原因',
      subtitle: '文面の画一化・タイトル文字数オーバー・公開直前のメタデータ漏れを防ぐ実践メモ',
      body: `先週、個人開発者3名と過去半年間の自然検索データを振り返ったところ、はっきりした共通点が見えました。**不足していたのは記事の本数ではなく、媒体ごとの最終仕上げと公開前チェックの仕組みでした。**

## 見落としやすい3つのSEOディテール

### 1. 同一本文の同時投稿はテーマ評価を分散させる

Dev.to は実装詳細、Medium は構造化された考察、Substack は読者との継続的な対話が強みです。タイトルと本文を分けて管理するだけでクリック率も完読率も安定します。

### 2. タグや正規URLを公開5分前に入力している

良質な長文でも、公開直前に慌ててメタ情報を埋めるとタグ上限超過や \`Canonical URL\` の記述ミスが起きやすくなります。

- タイトルは検索スニペットを意識して **50〜65文字** 前後に調整する
- 公開キューに入れる前にタグ件数とURL形式を自動チェックする
- 送信前にライブプレビューでコードブロックと表の崩れを確認する

> 良い配信スタジオはノイズを増やさず、丁寧に仕上げた原稿を的確な読者へ届けてくれます。

---

今号はここまでです。複数媒体での発信フローを運用している方は、一番手間がかかっている工程をぜひ返信で教えてください。`,
      tags: ['SEO実践', 'コンテンツ戦略', '個人開発'],
      audience: 'everyone',
      sendEmail: true,
      publishMode: 'draft',
    },
    ameba: {
      enabled: true,
      title: 'Markdown原稿からアメブロ用HTMLへ自動変換してSEO記事を快適に下書き保存する方法',
      seoTitle: 'アメブロSEO記事をMarkdownから安全HTMLへ変換して自動入力',
      body: `リッチテキストエディタで長文を直接編集すると、見出し階層の崩れや表レイアウトの調整に時間がかかりがちです。Markdownで原稿を整えておけば、AmebaブログのHTML表示に適した安全なHTMLへ一括変換できます。

## アメブロで読まれやすい3つの構成ポイント

スマートフォン読者が多いため、見出し・箇条書き・比較表を組み合わせて視認性を高めるのが効果的です。

| 要素 | Markdown記法 | Ameba向けHTML出力 |
| --- | --- | --- |
| セクション見出し | \`## 見出し\` | 検索評価に適した \`<h2>\` |
| 比較表 | GFMテーブル | 枠線付きの読みやすい \`<table>\` |
| 引用メモ | \`> 引用文\` | 標準の \`<blockquote>\` |

## 投稿前のSEOチェックリスト

- **検索表示タイトル**は60文字以内を目安に主要キーワードを前方に配置する
- **ハッシュタグ**は \`#\` なしで最大 **10件** に絞り、記事テーマと一致させる
- 初回テスト時は **下書き保存** モードで表示崩れを確認してから公開する

> ヒント：Chrome拡張から実行すると、ログイン済みのアメブロ編集画面へタイトル・本文・検索タイトル・ハッシュタグを自動で入力します。`,
      tags: ['アメブロ', 'SEO対策', 'ブログ運営', 'Markdown'],
      publishMode: 'draft',
    },
  }),

  ko: () => ({
    devto: {
      enabled: true,
      title: 'TypeScript로 만드는 제로 의존성 마크다운 SEO 발행 검증 파이프라인',
      body: `여러 개발자 플랫폼에 기술 SEO 글을 수동으로 복사·붙여넣기하다 보면 제목 잘림, 태그 한도 초과, Canonical URL 누락이 쉽게 발생합니다. 이 가이드에서는 TypeScript만으로 헤딩 구조와 프론트매터, 표준 링크를 사전 검증하는 파이프라인을 설계합니다.

## 왜 플랫폼마다 독립된 초안을 유지해야 할까요?

검색 엔진은 중복된 보일러플레이트를 낮게 평가하며, 개발자 커뮤니티 독자는 뉴스레터식 서론보다 **바로 실행 가능한 코드 예제**와 핵심 요약을 기대합니다.

| 플랫폼 | 주요 독자 의도 | 권장 구성 |
| --- | --- | --- |
| Dev.to | 실전 엔지니어링 해결책 | 코드 블록, 벤치마크, 간결한 H2 섹션 |
| Medium | 인사이트와 전략 서사 | 설득력 있는 부제목, 인용문, 매끄러운 호흡 |
| Substack | 구독자와의 정기적 관계 | 작성자 맥락, 핵심 요약, 독자 질문 CTA |

## 최소 프론트매터 태그 정규화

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

## 발행 전 체크리스트

- 검색 결과에서 잘리지 않도록 제목을 **50–65자** 안팎으로 유지하세요.
- 신디케이션 시에는 항상 기본 도메인을 가리키는 \`canonical_url\`을 명시하세요.
- Dev.to 태그는 \`typescript\`, \`seo\`, \`webdev\` 등 **최대 4개**로 집중하세요.

> 팁: 각 플랫폼 버전은 단순 복제가 아니라 해당 독자층에 맞춘 의도적인 각색으로 다뤄야 합니다.`,
      tags: ['typescript', 'seo', 'webdev', 'markdown'],
      canonicalUrl: 'https://example.dev/blog/markdown-seo-pipeline-typescript',
      coverImageUrl: 'https://example.dev/images/seo-pipeline-cover.png',
      series: 'Developer SEO Architecture',
      publishMode: 'draft',
    },
    medium: {
      enabled: true,
      title: '멀티 채널 기술 글쓰기가 단일 블로그 SEO를 앞서는 이유',
      subtitle:
        '1인 메이커가 중복 콘텐츠 페널티 없이 하나의 리서치를 세 가지 고의도 아티클로 확장하는 편집 워크플로우.',
      body: `대부분의 기술 창업자는 회사 블로그에 글을 올리고 소셜 미디어에 한 번 공유한 뒤 48시간 만에 트래픽이 멈추는 경험을 합니다. 문제는 리서치의 깊이가 아니라 **배포 과정의 마찰**입니다.

## '한 번 써서 모두 붙여넣기'의 함정

Dev.to, Medium, Substack에 완전히 동일한 문단을 복사하면 두 가지 문제가 조용히 쌓입니다.

1. **독자 맥락 불일치**: Substack 구독자는 일관된 에디토리얼 시선을 기대하지만, 검색으로 유입된 Medium 독자는 구조화된 정리를 원합니다.
2. **Canonical 전략 누락**: 일관된 표준 링크가 없으면 외부 플랫폼이 자사 도메인과 검색 순위를 두고 경쟁하게 됩니다.

> 배포의 복리 효과는 모든 채널의 글이 그곳 독자에게 자연스럽게 느껴질 때 비로소 시작됩니다.

## 지속 가능한 3버전 편집 워크플로우

하나의 핵심 리서치 개요에서 출발해 외부 AI 도구로 **세 가지 맞춤 버전**을 준비하세요.

- **Dev.to 버전**: 아키텍처 다이어그램, TypeScript 코드, 재현 가능한 수치를 전면에 배치합니다.
- **Medium 버전**: 비즈니스 트레이드오프, 배운 점, 선명한 소제목 중심으로 구성합니다.
- **Substack 버전**: 메이커의 배경 이야기, 주간 지표, 구독자에게 건네는 질문을 더합니다.

---

워크스페이스에서 각 버전을 깔끔하게 분리하면서도 한 번에 점검할 수 있다면, 멀티 플랫폼 SEO는 번거로운 숙제가 아니라 차분한 주간 습관이 됩니다.`,
      tags: ['SEO', 'Technical Writing', 'Content Strategy', 'Indie Hackers'],
      canonicalUrl: 'https://example.dev/blog/multi-channel-technical-writing',
      publishMode: 'draft',
    },
    substack: {
      enabled: true,
      title: '14호: AI로 작성한 SEO 초안이 색인 전에 멈추는 3가지 이유',
      subtitle: '콘텐츠 획일화, 과도한 제목 길이, 발행 직전 메타데이터 누락을 막는 실전 점검표',
      body: `지난주 인디 메이커 세 분과 최근 6개월간의 자연 검색 유입을 복기하면서 뚜렷한 공통점을 발견했습니다. **부족했던 건 글의 개수가 아니라 플랫폼별 맥락에 맞춰 최종 점검하는 워크플로우였습니다.**

## 놓치기 쉬운 3가지 SEO 디테일

### 1. 원문 그대로 동시 게시하면 주제 권위가 분산됩니다

Dev.to는 실행 가능한 코드, Medium은 구조화된 통찰, Substack은 구독자와의 꾸준한 호흡을 선호합니다. 세 플랫폼의 제목과 본문을 따로 관리하면 클릭률과 완독률이 함께 올라갑니다.

### 2. 발행 5분 전에 급하게 채우는 메타데이터

아무리 탄탄한 글도 마감 직전에 태그 한도를 넘기거나 \`Canonical URL\`을 빼먹으면 검색 노출 기회를 잃게 됩니다.

- 검색 스니펫에 깔끔하게 보이도록 제목을 **50–65자** 선으로 조율하세요.
- 발행 큐에 넣기 전에 태그 수와 URL 형식을 미리 검증하세요.
- 발송 전 실시간 미리보기로 코드 블록과 표 레이아웃을 훑어보세요.

> 좋은 발행 스튜디오는 소음을 늘리지 않고, 정성 들여 쓴 글이 알맞은 독자에게 닿도록 돕습니다.

---

이번 호는 여기까지입니다. 여러 채널에 글을 발행하고 계시다면 가장 시간이 오래 걸리는 단계가 무엇인지 답장으로 들려주세요.`,
      tags: ['SEO 실전', '콘텐츠 성장', '인디 메이커'],
      audience: 'everyone',
      sendEmail: true,
      publishMode: 'draft',
    },
    ameba: {
      enabled: true,
      title: '마크다운으로 Ameba 블로그 SEO 글을 작성하고 안전한 HTML로 자동 입력하는 워크플로우',
      seoTitle: 'Ameba 블로그 마크다운→HTML 변환 및 SEO 임시저장 가이드',
      body: `웹 리치 텍스트 편집기에서 긴 글을 직접 다듬으면 제목 계층과 표 서식이 쉽게 흐트러집니다. 마크다운으로 먼저 완성한 뒤 안전한 Ameba HTML로 변환하면 일관된 가독성을 유지할 수 있습니다.

## Ameba 모바일 가독성을 높이는 3가지 포인트

Ameba 블로그 독자는 모바일 비중이 높으므로 짧은 문단과 시각적 구분이 완독률을 좌우합니다.

| 구성 요소 | 마크다운 입력 | Ameba HTML 출력 |
| --- | --- | --- |
| 섹션 제목 | \`## 소제목\` | 시맨틱 \`<h2>\` 태그 |
| 비교표 | GFM 표 | 테두리가 깔끔한 \`<table>\` |
| 인용구 | \`> 핵심 문장\` | 표준 \`<blockquote>\` |

## Ameba 발행 전 점검표

- **검색 노출 제목**을 60자 이내로 입력해 검색 결과 스니펫을 최적화하세요.
- \`#\` 없이 핵심 **해시태그 최대 10개**를 선택해 주제 피드 노출을 높이세요.
- 첫 테스트에서는 **초안(임시저장)** 모드로 편집 화면을 먼저 확인하는 것을 권장합니다.

> 팁: Chrome 확장 프로그램에서는 로그인된 Ameba 세션을 사용해 제목·본문·검색 제목·해시태그를 자동으로 채워 줍니다.`,
      tags: ['Ameba블로그', 'SEO전략', '마크다운', '블로그운영'],
      publishMode: 'draft',
    },
  }),
};

export function getSampleArticles(locale: Locale = 'en'): PlatformArticleMap {
  const factory = SAMPLE_ARTICLES_BY_LOCALE[locale] ?? SAMPLE_ARTICLES_BY_LOCALE.en;
  return factory();
}

export function createSampleArticles(locale: Locale = 'en'): PlatformArticleMap {
  return getSampleArticles(locale);
}
