export type Locale = 'zh' | 'en' | 'ru' | 'ja' | 'ko';

export const SUPPORTED_LOCALES: readonly Locale[] = ['en', 'zh', 'ru', 'ja', 'ko'] as const;

export interface LocaleMeta {
  code: Locale;
  nativeLabel: string;
  htmlLang: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: {
    code: 'en',
    nativeLabel: 'English',
    htmlLang: 'en',
  },
  zh: {
    code: 'zh',
    nativeLabel: '简体中文',
    htmlLang: 'zh-CN',
  },
  ru: {
    code: 'ru',
    nativeLabel: 'Русский',
    htmlLang: 'ru',
  },
  ja: {
    code: 'ja',
    nativeLabel: '日本語',
    htmlLang: 'ja',
  },
  ko: {
    code: 'ko',
    nativeLabel: '한국어',
    htmlLang: 'ko',
  },
};

export interface TranslationDictionary {
  // App metadata & brand
  'app.pageTitle': string;
  'app.subtitle': string;
  'app.prototypeBadge': string;

  // Header bar
  'header.platformNavAria': string;
  'header.languageSwitcherAria': string;
  'header.savingDraft': string;
  'header.draftSaved': string;
  'header.autoSaveReady': string;
  'header.loadSamples': string;
  'header.clearAll': string;
  'header.publishAll': string;
  'header.status.ready': string;
  'header.status.incomplete': string;
  'header.status.disabled': string;

  // Sidebar & preflight
  'sidebar.ariaLabel': string;
  'sidebar.platformsHeading': string;
  'sidebar.independentHint': string;
  'sidebar.openPlatformTitle': string;
  'sidebar.visitPlatformAria': string;
  'sidebar.enablePlatformAria': string;
  'sidebar.disablePlatformAria': string;
  'sidebar.untitled': string;
  'sidebar.metricsFull': string;
  'sidebar.metricsEmpty': string;
  'sidebar.preflightHeading': string;
  'sidebar.preflightRatio': string;
  'sidebar.preflightSummary': string;
  'sidebar.preflightNoEnabled': string;
  'sidebar.preflightAllReady': string;

  // Readiness labels
  'readiness.ready': string;
  'readiness.missing_title': string;
  'readiness.missing_body': string;
  'readiness.empty': string;
  'readiness.disabled': string;

  // Validation messages
  'validation.empty': string;
  'validation.missing_title': string;
  'validation.missing_body': string;
  'validation.tag_limit': string;
  'validation.invalid_canonical_url': string;
  'validation.invalid_cover_url': string;

  // Platform copy
  'platform.devto.shortLabel': string;
  'platform.devto.description': string;
  'platform.devto.titlePlaceholder': string;
  'platform.devto.editorPlaceholder': string;
  'platform.medium.shortLabel': string;
  'platform.medium.description': string;
  'platform.medium.titlePlaceholder': string;
  'platform.medium.editorPlaceholder': string;
  'platform.substack.shortLabel': string;
  'platform.substack.description': string;
  'platform.substack.titlePlaceholder': string;
  'platform.substack.editorPlaceholder': string;
  'platform.ameba.shortLabel': string;
  'platform.ameba.description': string;
  'platform.ameba.titlePlaceholder': string;
  'platform.ameba.editorPlaceholder': string;

  // Workspace editor
  'editor.includeInPublish': string;
  'editor.importFileAria': string;
  'editor.importMd': string;
  'editor.importedNotice': string;
  'editor.copyFromOther': string;
  'editor.copyMenuHeading': string;
  'editor.copiedNotice': string;
  'editor.copyAmebaHtml': string;
  'editor.copiedAmebaHtmlNotice': string;
  'editor.copyAmebaHtmlFailed': string;
  'editor.untitledDraft': string;
  'editor.clearCurrent': string;
  'editor.viewModeAria': string;
  'editor.viewEdit': string;
  'editor.viewSplit': string;
  'editor.viewPreview': string;
  'editor.titleLabel': string;
  'editor.extractH1': string;
  'editor.titleLengthHint': string;
  'editor.bodyAria': string;

  // Markdown toolbar & format placeholders
  'toolbar.ariaLabel': string;
  'toolbar.h2': string;
  'toolbar.h3': string;
  'toolbar.bold': string;
  'toolbar.italic': string;
  'toolbar.link': string;
  'toolbar.inlineCode': string;
  'toolbar.codeBlock': string;
  'toolbar.quote': string;
  'toolbar.bulletList': string;
  'toolbar.hr': string;
  'toolbar.words': string;
  'toolbar.chars': string;
  'toolbar.readingTime': string;
  'toolbar.placeholder.h2': string;
  'toolbar.placeholder.h3': string;
  'toolbar.placeholder.bold': string;
  'toolbar.placeholder.italic': string;
  'toolbar.placeholder.inlineCode': string;
  'toolbar.placeholder.linkText': string;
  'toolbar.placeholder.codeBlock': string;
  'toolbar.placeholder.quote': string;
  'toolbar.placeholder.bulletList': string;

  // Live preview
  'preview.header': string;
  'preview.seriesBadge': string;
  'preview.seoTitleBadge': string;
  'preview.emptyTitle': string;
  'preview.emptyHint': string;
  'preview.noTitlePlaceholder': string;
  'preview.noBodyPlaceholder': string;

  // SEO & publishing settings panel
  'settings.sectionAria': string;
  'settings.heading': string;
  'settings.needsCheck': string;
  'settings.collapse': string;
  'settings.expand': string;
  'settings.summaryTags': string;
  'settings.summaryCanonicalSet': string;
  'settings.summarySeries': string;
  'settings.summarySubtitleSet': string;
  'settings.summaryAudienceEveryone': string;
  'settings.summaryAudiencePaid': string;
  'settings.summarySendEmail': string;
  'settings.summaryWebOnly': string;
  'settings.summarySeoTitleSet': string;
  'settings.tagsLabel': string;
  'settings.tagsCountUnlimited': string;
  'settings.tagsOverLimit': string;
  'settings.tagsDefaultPlaceholder': string;
  'settings.tagsAddMorePlaceholder': string;
  'settings.tagsAddAria': string;
  'settings.tagsRemoveAria': string;
  'settings.devtoTagsPlaceholder': string;
  'settings.mediumTagsPlaceholder': string;
  'settings.substackTagsPlaceholder': string;
  'settings.amebaTagsPlaceholder': string;
  'settings.amebaSeoTitleLabel': string;
  'settings.amebaSeoTitlePlaceholder': string;
  'settings.amebaSeoTitleHint': string;
  'settings.amebaPublishModeFillHint': string;
  'settings.amebaPublishModeDraftHint': string;
  'settings.amebaPublishModePublishHint': string;
  'settings.canonicalUrlLabel': string;
  'settings.canonicalUrlPlaceholder': string;
  'settings.invalidUrlError': string;
  'settings.coverImageLabel': string;
  'settings.coverImagePlaceholder': string;
  'settings.invalidCoverUrlError': string;
  'settings.seriesLabel': string;
  'settings.seriesPlaceholder': string;
  'settings.publishStatusLabel': string;
  'settings.mediumSubtitleLabel': string;
  'settings.mediumSubtitlePlaceholder': string;
  'settings.substackSubtitleLabel': string;
  'settings.substackSubtitlePlaceholder': string;
  'settings.audienceLabel': string;
  'settings.audienceEveryone': string;
  'settings.audiencePaid': string;
  'settings.sendEmailLabel': string;
  'settings.disabledHint': string;

  // Publish modes
  'publishMode.fill': string;
  'publishMode.draft': string;
  'publishMode.publish': string;
  'publishMode.unlisted': string;

  // One-click publish confirmation modal
  'publishModal.title': string;
  'publishModal.subtitle': string;
  'publishModal.closeAria': string;
  'publishModal.uiOnlyNotice': string;
  'publishModal.hybridNotice': string;
  'publishModal.realExecutionBadge': string;
  'publishModal.uiDemoBadge': string;
  'publishModal.amebaDevFallbackBadge': string;
  'publishModal.amebaSeoTitleBadge': string;
  'publishModal.doneSummary': string;
  'publishModal.doneSummaryReal': string;
  'publishModal.doneSummaryWithErrors': string;
  'publishModal.disabledSkipped': string;
  'publishModal.wordsCount': string;
  'publishModal.tagsCount': string;
  'publishModal.canonicalSetBadge': string;
  'publishModal.emailIncludedBadge': string;
  'publishModal.webOnlyBadge': string;
  'publishModal.fixNow': string;
  'publishModal.step.idle': string;
  'publishModal.step.queued': string;
  'publishModal.step.validating': string;
  'publishModal.step.filling': string;
  'publishModal.step.completed': string;
  'publishModal.step.failed': string;
  'publishModal.step.skipped': string;
  'publishModal.amebaStep.validating': string;
  'publishModal.amebaStep.filling': string;
  'publishModal.amebaStep.filled': string;
  'publishModal.amebaStep.draft_saved': string;
  'publishModal.amebaStep.published': string;
  'publishModal.progressStep1': string;
  'publishModal.progressStep2': string;
  'publishModal.progressStep3': string;
  'publishModal.amebaProgressStep1': string;
  'publishModal.amebaProgressStep2': string;
  'publishModal.amebaProgressStep3': string;
  'publishModal.amebaFilledDetail': string;
  'publishModal.amebaMethodHtml': string;
  'publishModal.amebaMethodIframe': string;
  'publishModal.focusAmebaTab': string;
  'publishModal.amebaError.NOT_LOGGED_IN': string;
  'publishModal.amebaError.CAPTCHA_DETECTED': string;
  'publishModal.amebaError.EDITOR_TIMEOUT': string;
  'publishModal.amebaError.BODY_FILL_FAILED': string;
  'publishModal.amebaError.SUBMIT_BUTTON_NOT_FOUND': string;
  'publishModal.amebaError.TAB_LOAD_TIMEOUT': string;
  'publishModal.amebaError.SCRIPT_INJECTION_FAILED': string;
  'publishModal.amebaError.UNEXPECTED_ERROR': string;
  'publishModal.footerNoReady': string;
  'publishModal.footerRunning': string;
  'publishModal.footerRunningHybrid': string;
  'publishModal.footerDone': string;
  'publishModal.footerDoneHybrid': string;
  'publishModal.footerReady': string;
  'publishModal.footerReadyHybrid': string;
  'publishModal.resetDemo': string;
  'publishModal.resetQueue': string;
  'publishModal.close': string;
  'publishModal.runningCta': string;
  'publishModal.runningRealCta': string;
  'publishModal.startSimulation': string;
  'publishModal.startRealAndDemo': string;

  // Confirm clear modal
  'clearModal.title': string;
  'clearModal.description': string;
  'clearModal.cancel': string;
  'clearModal.confirm': string;
}

export type TranslationKey = keyof TranslationDictionary;
export type TranslationParams = Record<string, string | number>;
