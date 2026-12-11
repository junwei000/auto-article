<div align="center">

# Auto Article

**Dev.to, Medium, Substack, Ameba 블로그를 위한 멀티 플랫폼 SEO 마크다운 발행 스튜디오**

하나의 깔끔한 브라우저 탭에서 플랫폼별 독립 마크다운 초안을 관리하고, 안전한 GFM 실시간 미리보기와 SEO 사전 점검은 물론 **Ameba 블로그 Chrome MV3 실제 자동 입력·임시저장·발행**까지 실행하는 확장 프로그램입니다.

[English](../README.md) | [简体中文](./README.zh-CN.md) | [Русский](./README.ru.md) | [日本語](./README.ja.md) | **한국어**

[![License: MIT](https://img.shields.io/badge/License-MIT-slate.svg)](../LICENSE)
[![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-0F172A.svg)](../public/manifest.json)
[![i18n: 5 Languages](https://img.shields.io/badge/i18n-EN%20%7C%20ZH%20%7C%20RU%20%7C%20JA%20%7C%20KO-1A8917.svg)](#지원-언어)

</div>

> **현재 지원 범위:** **Ameba 블로그**는 로그인된 Chrome 세션을 활용한 **실제 자동 입력·임시저장·발행**을 지원합니다(안전한 Markdown → Ameba HTML 변환기 내장). **Dev.to, Medium, Substack**은 현재 로컬 UI 시뮬레이션으로 동작합니다(외부 요청 없음). 권한은 최소한으로 제한됩니다: `storage`, `scripting`, 그리고 `https://blog.ameba.jp/*`와 `https://www.ameba.jp/*`에 한정된 `host_permissions`(**광범위한 `tabs` 권한 미사용**).

![Auto Article 분할 워크스페이스](./screenshots/workspace-en.png)

---

## 빠른 시작 (설치 및 실행)

### 사전 요구 사항

- **Node.js 20+** (Node.js 22 권장) 및 **npm**
- Chromium 기반 브라우저 (**Chrome**, **Edge**, **Brave**, **Arc**)

### 방법 1: Chrome 확장 프로그램으로 로드 (권장)

저장소를 복제하고 `dist/` 디렉터리에 Manifest V3 번들을 빌드합니다.

```bash
git clone https://github.com/junwei000/auto-article.git
cd auto-article
npm ci
npm run build
```

이어서 브라우저에 확장 프로그램을 로드합니다.

1. 주소창에 `chrome://extensions`를 입력해 엽니다.
2. 오른쪽 상단의 **개발자 모드(Developer mode)** 스위치를 켭니다.
3. **압축해제된 확장 프로그램을 로드합니다(Load unpacked)** 버튼을 누르고 생성된 `dist/` 폴더를 선택합니다.
4. 브라우저 툴바의 퍼즐 아이콘을 눌러 **Auto Article을 고정(Pin)** 합니다.
5. 툴바의 **Auto Article** 아이콘을 클릭하면 독립 탭으로 SEO 발행 스튜디오가 열립니다(이미 열려 있다면 해당 탭으로 포커스 이동).

### 방법 2: 로컬 개발 프리뷰 모드

확장 프로그램을 설치하지 않고 일반 브라우저 탭에서 UI를 바로 체험하거나 수정하려면 다음 명령을 실행하세요.

```bash
npm run dev
```

Vite가 출력하는 로컬 주소(기본 `http://localhost:5173`)를 엽니다. Chrome 확장 API가 없는 환경에서는 `chrome.storage.local` 대신 `window.localStorage`로 자동 전환되어 초안과 언어 설정이 로컬에 그대로 유지됩니다.

---

## 4단계 사용 가이드

### Step 1: 외부 AI 도구로 플랫폼별 맞춤 SEO 마크다운 원고 준비

사용 중인 AI 작성 도구에서 Dev.to, Medium, Substack, Ameba 각 독자층에 맞춘 마크다운 원고를 준비합니다. Auto Article은 `.md` 파일 가져오기 시 YAML Frontmatter를 자동 파싱합니다. 아래 템플릿을 복사해 바로 활용해 보세요:

```markdown
---
title: TypeScript로 만드는 제로 의존성 마크다운 SEO 발행 검증 파이프라인
subtitle: 멀티 플랫폼 기술 글 발행 전에 제목, 태그, Canonical URL을 자동 검증하는 실전 가이드
tags: [typescript, seo, webdev, markdown]
canonical_url: https://yourdomain.com/blog/markdown-seo-pipeline
cover_image: https://yourdomain.com/images/seo-pipeline-cover.png
series: Developer SEO Architecture
---

## 왜 플랫폼마다 독립된 초안을 유지해야 할까요?

각 커뮤니티의 독자 기대에 맞춰 글을 다듬으면 검색 성과와 클릭률이 모두 높아집니다...
```

지원하는 Frontmatter 키: `title`, `subtitle`(또는 `description`), `seo_title` / `seoTitle` / `search_title`(Ameba 검색 노출 제목), `tags` / `hashtags`(인라인 배열, 쉼표 구분, YAML 목록), `canonical_url` / `canonicalUrl`, `cover_image` / `coverImage` / `cover_image_url`, `series`.

### Step 2: 독립 발행 스튜디오 열기 및 즉시 체험

1. 툴바에 고정한 **Auto Article** 아이콘을 클릭해 전체 화면 워크스페이스를 엽니다.
2. 오른쪽 상단의 지구본 메뉴에서 5가지 UI 언어(**English**, **简体中文**, **Русский**, **日本語**, **한국어**)를 자유롭게 전환할 수 있습니다. 최초 실행 시 브라우저 언어를 자동 감지하며 선택 내용은 로컬에 저장됩니다.
3. 처음 사용해 본다면 헤더의 **샘플 불러오기(Load Samples)** 를 눌러 현재 언어에 맞춘 4개 플랫폼 SEO 샘플 기사를 한 번에 채우고 전체 흐름을 빠르게 둘러보세요.

### Step 3: 플랫폼별 원고 입력 및 SEO 메타데이터 설정

왼쪽 사이드바나 상단 상태 필에서 **Dev.to**, **Medium**, **Substack**, **Ameba**를 전환합니다. 모든 플랫폼의 초안과 설정은 서로 덮어쓰지 않고 완전히 분리 관리됩니다.

빠르게 글을 채우는 4가지 방법:
- **마크다운 직접 붙여넣기 / 편집**: 서식 도구 모음, `Tab` 들여쓰기, 다국어(라틴·키릴·한중일) 단어/글자/읽기 시간 계산, **편집 / 분할 / 미리보기** 전환을 지원합니다. **Ameba**에서는 **Ameba HTML 복사** 버튼으로 안전한 HTML을 언제든 클립보드에 복사할 수 있습니다.
- **`.md` 파일 가져오기**: **.md 가져오기(Import .md)** 를 클릭하면 YAML Frontmatter에서 제목, 부제목, 검색 노출 제목, 태그/해시태그, Canonical URL, 커버 이미지, 시리즈, 본문을 자동 입력합니다.
- **`# H1` 제목 원클릭 추출**: 제목이 비어 있고 본문 첫 줄이 `# 제목`으로 시작하면 **본문 # H1에서 추출** 버튼으로 깔끔하게 제목 칸으로 분리할 수 있습니다.
- **플랫폼 간 명시적 복사**: 기존 초안을 바탕으로 다른 플랫폼 버전을 작성할 때는 **다른 플랫폼에서 복사** 메뉴로 의도적으로만 복사할 수 있습니다.

**SEO 및 발행 설정** 패널을 펼치면 플랫폼별 전용 옵션과 검증 규칙이 제공됩니다:

| 플랫폼 | 사이트 | 전용 SEO 및 발행 설정 | 내장 사전 검증 규칙 | 실행 모드 |
| --- | --- | --- | --- | --- |
| **Dev.to** | [dev.to](https://dev.to/) | 태그(최대 4개), Canonical URL, 커버 이미지 URL, 시리즈, 초안 / 즉시 발행 | 제목·본문 필수, 태그 수 `<= 4`, Canonical 및 커버 URL `http(s)://` 형식 검증 | UI 시뮬레이션 |
| **Medium** | [medium.com](https://medium.com/) | 부제목, 토픽 태그(최대 5개), Canonical URL, 초안 / 즉시 발행 / 일부 공개 | 제목·본문 필수, 태그 수 `<= 5`, Canonical URL `http(s)://` 형식 검증 | UI 시뮬레이션 |
| **Substack** | [substack.com](https://substack.com/) | 부제목 / 이메일 요약, 태그, 공개 대상(전체 독자 / 유료 구독자), 이메일 발송 토글, 초안 / 즉시 발행 | 제목·본문 필수 | UI 시뮬레이션 |
| **Ameba** | [ameba.jp](https://www.ameba.jp/home) | 검색 노출 제목(선택, 60자 이하 권장), 해시태그(최대 10개, `#` 자동 제거), 입력만 / 초안(임시저장) / 즉시 발행 | 제목·본문 필수, 해시태그 `<= 10`개 | **Chrome 확장 실제 실행** (`npm run dev`에서는 UI 데모) |

### Step 4: 발행 전 점검 및 일괄 발행 시작

- 상단 **플랫폼 상태 필**(준비됨 / 작성 중 / 비활성)과 왼쪽 하단 **발행 전 점검** 체크리스트에서 누락된 제목·본문, 태그 한도 초과, 잘못된 URL을 즉시 확인하고 클릭 한 번으로 해당 플랫폼으로 이동해 수정할 수 있습니다.
- 이번 발행에서 제외할 플랫폼은 토글 스위치만 끄면 초안을 유지한 채 건너뜁니다.
- 준비가 끝나면 오른쪽 상단의 **일괄 발행 (N)** 을 클릭해 확인 모달에서 큐를 점검하고 발행을 시작하세요.

![일괄 발행 확인 모달](./screenshots/publish-modal-en.png)

### Chrome 확장에서 Ameba 실제 자동 입력 테스트 방법

1. Chrome에서 Ameba 계정(`https://www.ameba.jp/home`)에 미리 로그인합니다. Auto Article은 계정 정보를 저장하지 않으며 로그인이나 CAPTCHA를 우회하지 않습니다.
2. `npm run build` 실행 후 `chrome://extensions`에서 `dist/` 폴더를 로드(또는 새로고침)하고 Auto Article 탭을 엽니다.
3. **Ameba**를 선택해 마크다운을 입력(또는 **샘플 불러오기**)하고, **SEO 및 발행 설정**에서 검색 노출 제목·해시태그(최대 10개)·모드(첫 테스트는 **초안** 권장)를 선택합니다.
4. **일괄 발행 (N)** 을 눌러 Ameba 항목의 초록색 **실제 실행 · Chrome 확장** 배지를 확인한 뒤 **발행 시작**을 클릭합니다.
5. 확장 프로그램이 `https://blog.ameba.jp/ucs/entry/srventryinsertinput.do` 탭을 열어 제목, 안전한 HTML 본문, 검색 제목, 해시태그를 자동 입력하고 선택한 동작을 수행합니다. 미로그인 상태라면 안전하게 중단하고 `NOT_LOGGED_IN` 오류를 표시합니다.

---

## 지원 언어

컴파일 타임 키 일치 검증이 적용된 5개 언어 UI 사전과 Chrome MV3 `_locales` 카탈로그를 제공합니다.

| 코드 | 언어 | UI 사전 | Chrome `_locales` |
| --- | --- | --- | --- |
| `en` | English (기본) | `src/i18n/locales/en.ts` | `public/_locales/en/messages.json` |
| `zh` | 简体中文 | `src/i18n/locales/zh.ts` | `public/_locales/zh_CN/messages.json` |
| `ru` | Русский | `src/i18n/locales/ru.ts` | `public/_locales/ru/messages.json` |
| `ja` | 日本語 | `src/i18n/locales/ja.ts` | `public/_locales/ja/messages.json` |
| `ko` | 한국어 | `src/i18n/locales/ko.ts` | `public/_locales/ko/messages.json` |

---

## 자주 묻는 질문 (FAQ)

### 왜 플랫폼마다 별도의 원고를 입력해야 하나요?
완전히 동일한 문서를 여러 사이트에 그대로 올리면 검색 엔진의 중복 콘텐츠 평가로 노출이 분산될 수 있고, 커뮤니티별 기대도 다릅니다. Dev.to는 실행 가능한 코드, Medium은 구조화된 인사이트, Substack은 구독자와의 꾸준한 소통, Ameba는 모바일 친화적 HTML 구성과 해시태그가 중요하므로 초안을 분리해 관리하는 편이 훨씬 효과적입니다.

### 초안과 언어 설정은 어디에 저장되나요?
모든 데이터는 **100% 브라우저 로컬**에만 저장됩니다. Chrome 확장 실행 시 `chrome.storage.local`을 사용하며, 로컬 개발 프리뷰(`npm run dev`)에서는 `window.localStorage`로 자동 저장됩니다. 외부 서버로 기사나 메타데이터를 전송하지 않습니다.

### 지금 "일괄 발행"을 누르면 내 계정에 실제로 글이 올라가나요?
- **Ameba 블로그 (Chrome 확장 내):** 네. 로그인된 브라우저 세션으로 Ameba 편집기를 열어 선택한 모드(**입력만**, **초안**, **즉시 발행**)를 실행합니다. `npm run dev`에서는 UI 시뮬레이션으로 전환됩니다.
- **Dev.to, Medium, Substack:** 아니요. 로컬 UI 시뮬레이션만 실행되며 외부 요청을 보내지 않습니다.

---

## 개발 스크립트

```bash
npm run dev        # 로컬 Vite 개발 서버 실행 (localStorage 폴백)
npm run test       # Vitest + React Testing Library 테스트 실행
npx tsc --noEmit   # TypeScript 엄격 타입 검사
npm run lint       # ESLint 코드 검사
npm run build      # 타입 검사 및 Chrome MV3 빌드 (dist/)
```

## 로드맵

- **Phase 1 (완료):** 4개 플랫폼 독립 마크다운 에디터, 안전한 GFM 실시간 미리보기, YAML Frontmatter 가져오기, SEO 사전 검증, 5개 언어 i18n, **Ameba 블로그 실제 Chrome MV3 자동 입력·임시저장·발행 엔진**.
- **Phase 2 (예정):** 최소 권한 옵트인 방식의 Dev.to API, Medium, Substack 실제 발행 어댑터 및 Dry-run 미리보기.

## 기여 및 라이선스

기여는 언제나 환영합니다! Pull Request를 열기 전에 [CONTRIBUTING.md](../CONTRIBUTING.md)를 확인해 주세요.

[MIT License](../LICENSE)에 따라 배포됩니다.
