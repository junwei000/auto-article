export type PlatformId = 'devto' | 'medium' | 'substack' | 'ameba';

export type ViewMode = 'edit' | 'split' | 'preview';

export type DevtoPublishMode = 'draft' | 'publish';
export type MediumPublishMode = 'draft' | 'publish' | 'unlisted';
export type SubstackPublishMode = 'draft' | 'publish';
export type SubstackAudience = 'everyone' | 'paid';
export type AmebaPublishMode = 'fill' | 'draft' | 'publish';

export interface BaseArticle {
  enabled: boolean;
  title: string;
  body: string;
  tags: string[];
}

export interface DevtoArticle extends BaseArticle {
  canonicalUrl: string;
  coverImageUrl: string;
  series: string;
  publishMode: DevtoPublishMode;
}

export interface MediumArticle extends BaseArticle {
  subtitle: string;
  canonicalUrl: string;
  publishMode: MediumPublishMode;
}

export interface SubstackArticle extends BaseArticle {
  subtitle: string;
  audience: SubstackAudience;
  sendEmail: boolean;
  publishMode: SubstackPublishMode;
}

export interface AmebaArticle extends BaseArticle {
  seoTitle: string;
  publishMode: AmebaPublishMode;
}

export type AmebaArticleDraft = AmebaArticle;

export interface PlatformArticleMap {
  devto: DevtoArticle;
  medium: MediumArticle;
  substack: SubstackArticle;
  ameba: AmebaArticle;
}

export type AnyPlatformArticle = PlatformArticleMap[PlatformId];

export interface WorkspaceState {
  activePlatform: PlatformId;
  viewMode: ViewMode;
  articles: PlatformArticleMap;
  updatedAt: number | null;
}

export type ReadinessStatus =
  | 'ready'
  | 'missing_title'
  | 'missing_body'
  | 'empty'
  | 'disabled';

export interface ValidationIssue {
  platform: PlatformId;
  severity: 'error' | 'warning';
  code:
    | 'missing_title'
    | 'missing_body'
    | 'empty'
    | 'tag_limit'
    | 'invalid_canonical_url'
    | 'invalid_cover_url';
  message: string;
}

export type PublishStepState =
  | 'idle'
  | 'queued'
  | 'validating'
  | 'filling'
  | 'completed'
  | 'failed'
  | 'skipped';

export const AMEBA_HOME_URL = 'https://www.ameba.jp/home' as const;
export const AMEBA_EDITOR_URL = 'https://blog.ameba.jp/ucs/entry/srventryinsertinput.do' as const;
export const AMEBA_PUBLISH_MESSAGE_TYPE = 'AUTO_ARTICLE_PUBLISH_AMEBA' as const;

export interface AmebaPublishPayload {
  title: string;
  bodyHtml: string;
  seoTitle: string;
  tags: string[];
  publishMode: AmebaPublishMode;
}

export type AmebaPublishErrorCode =
  | 'NOT_LOGGED_IN'
  | 'CAPTCHA_DETECTED'
  | 'CAPTCHA_REQUIRED'
  | 'EDITOR_TIMEOUT'
  | 'BODY_FILL_FAILED'
  | 'SUBMIT_BUTTON_NOT_FOUND'
  | 'TAB_LOAD_TIMEOUT'
  | 'SCRIPT_INJECTION_FAILED'
  | 'UNEXPECTED_ERROR';

export type AmebaPublishAction = 'filled' | 'draft_saved' | 'published';

export interface AmebaStepLog {
  step: string;
  status: 'done' | 'warning' | 'failed' | 'skipped';
  detail?: string;
}

export interface AmebaFilledSummary {
  title: boolean;
  bodyMethod: 'html_mode' | 'iframe_fallback' | 'none';
  bodyTextLength: number;
  seoTitle: boolean;
  tagsAdded: number;
  tagsRequested: number;
}

export interface AmebaPublishResult {
  ok: boolean;
  action?: AmebaPublishAction;
  code?: AmebaPublishErrorCode;
  message?: string;
  tabId?: number;
  url?: string;
  warnings: string[];
  steps: AmebaStepLog[];
  filled?: AmebaFilledSummary;
}

export interface AmebaPublishMessage {
  type: typeof AMEBA_PUBLISH_MESSAGE_TYPE;
  payload: AmebaPublishPayload;
}
