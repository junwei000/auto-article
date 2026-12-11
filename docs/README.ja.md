<div align="center">

# Auto Article

**Dev.to・Medium・Substack・Ameba ブログ向けマルチプラットフォーム SEO Markdown 配信スタジオ**

独立した Markdown 下書きの管理、安全な GFM ライブプレビュー、SEO メタデータ検証に加え、**Ameba ブログ（アメブロ）への実際の自動入力・下書き保存・投稿**を 1 つのタブから実行できる Chrome Manifest V3 拡張機能です。

[English](../README.md) | [简体中文](./README.zh-CN.md) | [Русский](./README.ru.md) | **日本語** | [한국어](./README.ko.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-slate.svg)](../LICENSE)
[![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-0F172A.svg)](../public/manifest.json)
[![i18n: 5 Languages](https://img.shields.io/badge/i18n-EN%20%7C%20ZH%20%7C%20RU%20%7C%20JA%20%7C%20KO-1A8917.svg)](#対応言語)

</div>

> **現在の提供範囲：** **Ameba ブログ**はログイン済み Chrome セッションを使った**実際の自動入力・下書き保存・投稿**に対応しています（安全な Markdown → Ameba HTML 変換器を内蔵）。**Dev.to・Medium・Substack** は UI シミュレーション動作です（外部通信ゼロ）。宣言する権限は最小限の `storage`・`scripting` と `https://blog.ameba.jp/*`・`https://www.ameba.jp/*` の `host_permissions` のみです（広範な `tabs` 権限は使用しません）。

![Auto Article 分割ワークスペース](./screenshots/workspace-en.png)

---

## クイックスタート（インストールと起動）

### 動作環境

- **Node.js 20+**（Node.js 22 推奨）および **npm**
- Chromium 系ブラウザ（**Chrome** / **Edge** / **Brave** / **Arc**）

### 方法 1：Chrome 拡張機能として読み込む（推奨）

リポジトリを取得し、`dist/` へ Manifest V3 パッケージをビルドします。

```bash
git clone https://github.com/junwei000/auto-article.git
cd auto-article
npm ci
npm run build
```

続いてブラウザへ読み込みます。

1. アドレスバーで `chrome://extensions` を開きます。
2. 右上の **デベロッパー モード（Developer mode）** をオンにします。
3. **パッケージ化されていない拡張機能を読み込む（Load unpacked）** をクリックし、生成された `dist/` フォルダを選択します。
4. ブラウザ右上のパズルアイコンから **Auto Article をツールバーにピン留め** します。
5. ツールバーの **Auto Article** アイコンをクリックすると、専用タブで SEO 配信スタジオが開きます（既に開いている場合はフォーカスします）。

### 方法 2：ローカル開発プレビューモード

拡張機能を読み込まずに通常のブラウザタブで UI を確認・開発したい場合は以下を実行します。

```bash
npm run dev
```

Vite が出力する URL（既定 `http://localhost:5173`）を開いてください。Chrome 拡張 API が利用できない環境では自動的に `chrome.storage.local` から `window.localStorage` へフォールバックし、下書きと言語設定がローカルに保存されます。

---

## 使い方ガイド（4 ステップ）

### Step 1：外部 AI ツールで媒体別 SEO Markdown 原稿を用意する

普段使っている AI ツールで、Dev.to・Medium・Substack・Ameba それぞれに最適化した Markdown 原稿を作成します。Auto Article は YAML Frontmatter 付き `.md` の自動解析に対応しています。以下のテンプレートをそのまま流用できます：

```markdown
---
title: TypeScriptで作るゼロ依存Markdown SEO配信チェックパイプライン
subtitle: 複数媒体への技術発信前に見出し・タグ・正規URLを自動検証する実践ガイド
tags: [typescript, seo, webdev, markdown]
canonical_url: https://yourdomain.com/blog/markdown-seo-pipeline
cover_image: https://yourdomain.com/images/seo-pipeline-cover.png
series: Developer SEO Architecture
---

## なぜ媒体ごとに独立した下書きを持つべきか？

各コミュニティの読者文脈に合わせて原稿を整えることで、クリック率と検索評価が安定します...
```

対応 Frontmatter キー：`title`、`subtitle`（または `description`）、`seo_title` / `seoTitle` / `search_title`（Ameba 検索表示タイトル）、`tags` / `hashtags`（インライン配列・カンマ区切り・YAML リスト）、`canonical_url` / `canonicalUrl`、`cover_image` / `coverImage` / `cover_image_url`、`series`。

### Step 2：配信スタジオを開いてすぐに体験する

1. ツールバーにピン留めした **Auto Article** アイコンをクリックして専用タブを起動します。
2. 右上の地球アイコンから表示言語（**English** / **简体中文** / **Русский** / **日本語** / **한국어**）を切り替えられます。初回起動時はブラウザ言語を自動判定し、選択内容はローカルに保存されます。
3. まずはヘッダーの **サンプル読込（Load Samples）** を押すと、選択中の言語に合わせた 4 媒体分の実践 SEO サンプル記事が一括で入り、全機能をすぐに試せます。

### Step 3：媒体ごとの原稿入力と SEO メタデータ設定

左サイドバーまたは上部ステータスバーで **Dev.to**・**Medium**・**Substack**・**Ameba** を切り替えます。各媒体の下書きと設定は完全に独立して保持されます。

効率的な 4 つの入力方法：
- **Markdown を直接貼り付け・編集**：書式ツールバー、`Tab` インデント、多言語対応の語数・文字数・読了時間カウント（ラテン・キリル・日中韓対応）、**編集 / 分割 / プレビュー** 切替を利用できます。**Ameba** では **Ameba HTMLをコピー** ボタンで安全な HTML をいつでも手動コピーできます。
- **`.md` ファイル読み込み**：**.md読込（Import .md）** で YAML Frontmatter からタイトル・サブタイトル・検索表示タイトル・タグ/ハッシュタグ・Canonical URL・カバー画像・シリーズ・本文を自動入力します。
- **先頭 `# H1` のワンクリック抽出**：タイトル欄が空で本文先頭に `# 見出し` がある場合、**本文の # H1 から抽出** ボタンでタイトル欄へスムーズに移動できます。
- **他媒体からの明示コピー**：別媒体の原稿をベースに書き換えたいときは **他媒体からコピー** から意図的にコピーでき、誤上書きを防ぎます。

**SEO・公開設定** パネルを展開すると、各プラットフォーム固有の設定と検証が使えます：

| プラットフォーム | 公式サイト | 専用 SEO・公開設定 | 組み込み検証ルール | 実行モード |
| --- | --- | --- | --- | --- |
| **Dev.to** | [dev.to](https://dev.to/) | タグ（最大 4 件）、Canonical URL、カバー画像 URL、シリーズ、下書き / 今すぐ公開 | タイトル・本文必須、タグ数 `<= 4`、Canonical・カバー画像 URL は `http(s)://` 形式 | UI デモ |
| **Medium** | [medium.com](https://medium.com/) | サブタイトル、トピックタグ（最大 5 件）、Canonical URL、下書き / 今すぐ公開 / 限定公開 | タイトル・本文必須、タグ数 `<= 5`、Canonical URL は `http(s)://` 形式 | UI デモ |
| **Substack** | [substack.com](https://substack.com/) | サブタイトル / メール要約、タグ、公開対象（全員 / 有料購読者のみ）、メール配信トグル、下書き / 今すぐ公開 | タイトル・本文必須 | UI デモ |
| **Ameba** | [ameba.jp](https://www.ameba.jp/home) | `検索表示タイトル`（任意・推奨 `<= 60` 文字）、`ハッシュタグ`（最大 10 件・`#` 自動除去）、入力のみ / 下書き保存 / 投稿する | タイトル・本文必須、ハッシュタグ `<= 10` 件 | **Chrome拡張で実動作**（`npm run dev` では UI デモ） |

### Step 4：公開前チェックと一括公開の実行

- 上部の **ステータスバッジ**（準備完了 / 未完了 / 無効）と左下の **公開前チェック** で、タイトル・本文の欠落、タグ上限超過、URL 形式エラーをリアルタイム確認できます。項目をクリックすると該当媒体へ即座に移動します。
- 今回は配信しない媒体はトグルスイッチをオフにすれば、下書きを消さずに一括公開から除外できます。
- 準備が整ったら右上の **一括公開 (N)** をクリックし、確認モーダルで全体を確認して実行します。

![一括公開確認モーダル](./screenshots/publish-modal-en.png)

### Ameba ブログ Chrome 拡張での実機テスト手順

1. Chrome で Ameba（`https://www.ameba.jp/home`）にログインしておきます。本拡張は認証情報を保存せず、ログイン画面や CAPTCHA を回避することも一切ありません。
2. `npm run build` 後、`chrome://extensions` から `dist/` を読み込み（または更新）、Auto Article タブを開きます。
3. **Ameba** を選択して Markdown を入力（または **サンプル読込**）し、必要に応じて **SEO・公開設定** で `検索表示タイトル`・`ハッシュタグ`（最大 10 件）・モード（初回は **下書き** 推奨）を選びます。
4. 右上の **一括公開 (N)** を押し、Ameba 行に緑色の **実動作 · Chrome拡張** バッジが出ていることを確認して **公開を実行** をクリックします。
5. `https://blog.ameba.jp/ucs/entry/srventryinsertinput.do` が前面タブで開き、`HTML表示`（失敗時は通常表示 iframe へ自動フォールバック）経由でタイトル・安全な HTML 本文・検索表示タイトル・ハッシュタグを入力後、指定アクションを実行します。未ログイン時は安全に中断し `NOT_LOGGED_IN` を通知します。

---

## 対応言語

コンパイル時にキー一致を検証する 5 言語 UI 辞書と、Chrome MV3 公式 `_locales` を同梱しています。

| コード | 言語 | UI 辞書 | Chrome `_locales` |
| --- | --- | --- | --- |
| `en` | English（既定） | `src/i18n/locales/en.ts` | `public/_locales/en/messages.json` |
| `zh` | 简体中文 | `src/i18n/locales/zh.ts` | `public/_locales/zh_CN/messages.json` |
| `ru` | Русский | `src/i18n/locales/ru.ts` | `public/_locales/ru/messages.json` |
| `ja` | 日本語 | `src/i18n/locales/ja.ts` | `public/_locales/ja/messages.json` |
| `ko` | 한국어 | `src/i18n/locales/ko.ts` | `public/_locales/ko/messages.json` |

---

## よくある質問（FAQ）

### なぜプラットフォームごとに別の原稿を入力する設計なのですか？
完全に同一の文章を複数サイトへ転載すると検索評価が分散しやすく、さらに読者の期待も異なります（Dev.to はコードと実装手順、Medium は構造化された考察、Substack は購読者との継続的な対話、Ameba はモバイルで見やすい HTML 構成とハッシュタグ）。媒体別に独立管理することで、重複ペナルティを避けながら成果の高い配信フローを作れます。

### 下書きデータや言語設定はどこに保存されますか？
すべて**ブラウザのローカルのみ**に保存されます。Chrome 拡張実行時は `chrome.storage.local`、ローカル開発プレビュー（`npm run dev`）では `window.localStorage` を使用し、外部サーバーへ記事やテレメトリを送信することはありません。

### 今「一括公開」を押すと自分のアカウントに本当に投稿されますか？
- **Ameba ブログ（Chrome 拡張内）：はい。** ログイン済みのセッションで編集画面を開き、選択したモード（入力のみ／下書き保存／投稿する）を実行します。`npm run dev` では UI デモにフォールバックします。
- **Dev.to・Medium・Substack：** いいえ。現在はローカルの UI シミュレーションのみで外部通信は行われません。

---

## 開発コマンド

```bash
npm run dev        # ローカル開発サーバー起動（localStorage フォールバック）
npm run test       # Vitest + React Testing Library テスト実行
npx tsc --noEmit   # TypeScript 厳格型チェック
npm run lint       # ESLint チェック
npm run build      # 型チェックおよび Chrome MV3 ビルド（dist/）
```

## ロードマップ

- **Phase 1（完了）：** 4 媒体独立 Markdown エディタ、安全な GFM ライブプレビュー、YAML Frontmatter 読込、SEO 事前検証、5 言語対応、および **Ameba ブログ Chrome MV3 実自動入力・下書き保存・投稿機能**。
- **Phase 2（計画中）：** 最小権限かつオプトイン方式の Dev.to API・Medium・Substack 公開アダプタおよび Dry-run 機能。

## コントリビュートとライセンス

Issue や Pull Request を歓迎します。詳細は [CONTRIBUTING.md](../CONTRIBUTING.md) をご覧ください。

[MIT License](../LICENSE) の下で公開されています。
