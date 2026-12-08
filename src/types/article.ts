export type PlatformId = 'devto' | 'medium' | 'substack';

export type ViewMode = 'edit' | 'split' | 'preview';

export type DevtoPublishMode = 'draft' | 'publish';
export type MediumPublishMode = 'draft' | 'publish' | 'unlisted';
export type SubstackPublishMode = 'draft' | 'publish';
export type SubstackAudience = 'everyone' | 'paid';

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

export interface PlatformArticleMap {
  devto: DevtoArticle;
  medium: MediumArticle;
  substack: SubstackArticle;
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
  | 'skipped';
