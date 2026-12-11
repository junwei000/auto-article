import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ConfirmClearModal } from './components/ConfirmClearModal';
import { HeaderBar } from './components/HeaderBar';
import { PlatformSidebar } from './components/PlatformSidebar';
import { PublishModal } from './components/PublishModal';
import { WorkspaceEditor } from './components/WorkspaceEditor';
import {
  createEmptyAmebaArticle,
  createEmptyArticles,
  createEmptyDevtoArticle,
  createEmptyMediumArticle,
  createEmptySubstackArticle,
  createInitialWorkspaceState,
  PLATFORM_ORDER,
} from './data/platforms';
import { getSampleArticles } from './data/samples';
import type { Locale } from './i18n';
import { I18nContext, useI18n } from './i18n/context';
import { I18nProvider } from './i18n/I18nProvider';
import { normalizeHashtag } from './lib/ameba-html';
import type { ParsedMarkdownFile } from './lib/markdown';
import { loadWorkspaceState, saveWorkspaceState } from './lib/storage';
import { getPreflightSummary } from './lib/validation';
import type {
  AmebaArticle,
  DevtoArticle,
  MediumArticle,
  PlatformId,
  SubstackArticle,
  ViewMode,
  WorkspaceState,
} from './types/article';

interface AppProps {
  publishStepDelayMs?: number;
  initialLocale?: Locale;
}

function WorkspaceApp({ publishStepDelayMs }: Pick<AppProps, 'publishStepDelayMs'>) {
  const { locale } = useI18n();
  const [workspace, setWorkspace] = useState<WorkspaceState>(() => createInitialWorkspaceState());
  const [hydrated, setHydrated] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [clearAllModalOpen, setClearAllModalOpen] = useState(false);

  const skipInitialSaveRef = useRef(true);
  const userMutatedRef = useRef(false);

  const updateWorkspace = useCallback(
    (updater: (prev: WorkspaceState) => WorkspaceState) => {
      userMutatedRef.current = true;
      setWorkspace(updater);
    },
    [],
  );

  useEffect(() => {
    let active = true;
    void loadWorkspaceState().then((loaded) => {
      if (!active) return;
      if (!userMutatedRef.current) {
        setWorkspace(loaded);
        if (loaded.updatedAt !== null) {
          setSaveStatus('saved');
        }
      }
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (skipInitialSaveRef.current && !userMutatedRef.current) {
      skipInitialSaveRef.current = false;
      return;
    }
    skipInitialSaveRef.current = false;

    setSaveStatus('saving');
    const timer = window.setTimeout(() => {
      void saveWorkspaceState(workspace).then(() => {
        setSaveStatus('saved');
      });
    }, 180);

    return () => window.clearTimeout(timer);
  }, [workspace, hydrated]);

  const preflight = useMemo(
    () => getPreflightSummary(workspace.articles, locale),
    [workspace.articles, locale],
  );

  const hasAnyContent = useMemo(
    () =>
      PLATFORM_ORDER.some((id) => {
        const a = workspace.articles[id];
        return a.title.trim().length > 0 || a.body.trim().length > 0 || a.tags.length > 0;
      }),
    [workspace.articles],
  );

  const handleSelectPlatform = useCallback(
    (platform: PlatformId) => {
      updateWorkspace((prev) => ({
        ...prev,
        activePlatform: platform,
      }));
    },
    [updateWorkspace],
  );

  const handleChangeViewMode = useCallback(
    (viewMode: ViewMode) => {
      updateWorkspace((prev) => ({
        ...prev,
        viewMode,
      }));
    },
    [updateWorkspace],
  );

  const handleTogglePlatform = useCallback(
    (platform: PlatformId, enabled: boolean) => {
      updateWorkspace((prev) => ({
        ...prev,
        updatedAt: Date.now(),
        articles: {
          ...prev.articles,
          [platform]: {
            ...prev.articles[platform],
            enabled,
          },
        },
      }));
    },
    [updateWorkspace],
  );

  const handleUpdateTitle = useCallback(
    (platform: PlatformId, title: string) => {
      updateWorkspace((prev) => ({
        ...prev,
        updatedAt: Date.now(),
        articles: {
          ...prev.articles,
          [platform]: {
            ...prev.articles[platform],
            title,
          },
        },
      }));
    },
    [updateWorkspace],
  );

  const handleUpdateBody = useCallback(
    (platform: PlatformId, body: string) => {
      updateWorkspace((prev) => ({
        ...prev,
        updatedAt: Date.now(),
        articles: {
          ...prev.articles,
          [platform]: {
            ...prev.articles[platform],
            body,
          },
        },
      }));
    },
    [updateWorkspace],
  );

  const handleUpdateDevto = useCallback(
    (patch: Partial<DevtoArticle>) => {
      updateWorkspace((prev) => ({
        ...prev,
        updatedAt: Date.now(),
        articles: {
          ...prev.articles,
          devto: {
            ...prev.articles.devto,
            ...patch,
          },
        },
      }));
    },
    [updateWorkspace],
  );

  const handleUpdateMedium = useCallback(
    (patch: Partial<MediumArticle>) => {
      updateWorkspace((prev) => ({
        ...prev,
        updatedAt: Date.now(),
        articles: {
          ...prev.articles,
          medium: {
            ...prev.articles.medium,
            ...patch,
          },
        },
      }));
    },
    [updateWorkspace],
  );

  const handleUpdateSubstack = useCallback(
    (patch: Partial<SubstackArticle>) => {
      updateWorkspace((prev) => ({
        ...prev,
        updatedAt: Date.now(),
        articles: {
          ...prev.articles,
          substack: {
            ...prev.articles.substack,
            ...patch,
          },
        },
      }));
    },
    [updateWorkspace],
  );

  const handleUpdateAmeba = useCallback(
    (patch: Partial<AmebaArticle>) => {
      updateWorkspace((prev) => ({
        ...prev,
        updatedAt: Date.now(),
        articles: {
          ...prev.articles,
          ameba: {
            ...prev.articles.ameba,
            ...patch,
          },
        },
      }));
    },
    [updateWorkspace],
  );

  const handleImportMarkdown = useCallback(
    (platform: PlatformId, parsed: ParsedMarkdownFile) => {
      const { frontmatter, body } = parsed;
      updateWorkspace((prev) => {
        const current = prev.articles;
        if (platform === 'devto') {
          return {
            ...prev,
            updatedAt: Date.now(),
            articles: {
              ...current,
              devto: {
                ...current.devto,
                title: frontmatter.title ?? current.devto.title,
                body,
                tags: frontmatter.tags ?? current.devto.tags,
                canonicalUrl: frontmatter.canonicalUrl ?? current.devto.canonicalUrl,
                coverImageUrl: frontmatter.coverImageUrl ?? current.devto.coverImageUrl,
                series: frontmatter.series ?? current.devto.series,
              },
            },
          };
        }

        if (platform === 'medium') {
          return {
            ...prev,
            updatedAt: Date.now(),
            articles: {
              ...current,
              medium: {
                ...current.medium,
                title: frontmatter.title ?? current.medium.title,
                subtitle: frontmatter.subtitle ?? current.medium.subtitle,
                body,
                tags: frontmatter.tags ?? current.medium.tags,
                canonicalUrl: frontmatter.canonicalUrl ?? current.medium.canonicalUrl,
              },
            },
          };
        }

        if (platform === 'substack') {
          return {
            ...prev,
            updatedAt: Date.now(),
            articles: {
              ...current,
              substack: {
                ...current.substack,
                title: frontmatter.title ?? current.substack.title,
                subtitle: frontmatter.subtitle ?? current.substack.subtitle,
                body,
                tags: frontmatter.tags ?? current.substack.tags,
              },
            },
          };
        }

        const normalizedAmebaTags = frontmatter.tags
          ? frontmatter.tags.map((tag) => normalizeHashtag(tag)).filter(Boolean)
          : current.ameba.tags;

        return {
          ...prev,
          updatedAt: Date.now(),
          articles: {
            ...current,
            ameba: {
              ...current.ameba,
              title: frontmatter.title ?? current.ameba.title,
              seoTitle: frontmatter.seoTitle ?? current.ameba.seoTitle,
              body,
              tags: normalizedAmebaTags,
            },
          },
        };
      });
    },
    [updateWorkspace],
  );

  const handleCopyFromPlatform = useCallback(
    (source: PlatformId, target: PlatformId) => {
      updateWorkspace((prev) => {
        const src = prev.articles[source];
        return {
          ...prev,
          updatedAt: Date.now(),
          articles: {
            ...prev.articles,
            [target]: {
              ...prev.articles[target],
              title: src.title,
              body: src.body,
            },
          },
        };
      });
    },
    [updateWorkspace],
  );

  const handleClearPlatform = useCallback(
    (platform: PlatformId) => {
      updateWorkspace((prev) => {
        const enabled = prev.articles[platform].enabled;
        const cleared =
          platform === 'devto'
            ? createEmptyDevtoArticle(enabled)
            : platform === 'medium'
              ? createEmptyMediumArticle(enabled)
              : platform === 'substack'
                ? createEmptySubstackArticle(enabled)
                : createEmptyAmebaArticle(enabled);

        return {
          ...prev,
          updatedAt: Date.now(),
          articles: {
            ...prev.articles,
            [platform]: cleared,
          },
        };
      });
    },
    [updateWorkspace],
  );

  const handleFillSamples = useCallback(() => {
    updateWorkspace((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      articles: getSampleArticles(locale),
    }));
  }, [locale, updateWorkspace]);

  const handleConfirmClearAll = useCallback(() => {
    updateWorkspace((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      articles: createEmptyArticles(),
    }));
    setClearAllModalOpen(false);
  }, [updateWorkspace]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8FA] lg:h-screen lg:overflow-hidden">
      <HeaderBar
        activePlatform={workspace.activePlatform}
        articles={workspace.articles}
        readyCount={preflight.readyCount}
        saveStatus={saveStatus}
        hasAnyContent={hasAnyContent}
        onSelectPlatform={handleSelectPlatform}
        onFillSamples={handleFillSamples}
        onRequestClearAll={() => setClearAllModalOpen(true)}
        onOpenPublishModal={() => setPublishModalOpen(true)}
      />

      <div className="mx-auto flex w-full max-w-[1680px] flex-1 flex-col lg:min-h-0 lg:flex-row lg:overflow-hidden">
        <PlatformSidebar
          activePlatform={workspace.activePlatform}
          articles={workspace.articles}
          preflight={preflight}
          onSelectPlatform={handleSelectPlatform}
          onTogglePlatform={handleTogglePlatform}
        />

        <WorkspaceEditor
          activePlatform={workspace.activePlatform}
          viewMode={workspace.viewMode}
          articles={workspace.articles}
          onChangeViewMode={handleChangeViewMode}
          onTogglePlatform={handleTogglePlatform}
          onUpdateTitle={handleUpdateTitle}
          onUpdateBody={handleUpdateBody}
          onUpdateDevto={handleUpdateDevto}
          onUpdateMedium={handleUpdateMedium}
          onUpdateSubstack={handleUpdateSubstack}
          onUpdateAmeba={handleUpdateAmeba}
          onImportMarkdown={handleImportMarkdown}
          onCopyFromPlatform={handleCopyFromPlatform}
          onClearPlatform={handleClearPlatform}
        />
      </div>

      <PublishModal
        open={publishModalOpen}
        articles={workspace.articles}
        stepDelayMs={publishStepDelayMs}
        onClose={() => setPublishModalOpen(false)}
        onJumpToPlatform={handleSelectPlatform}
      />

      <ConfirmClearModal
        open={clearAllModalOpen}
        onCancel={() => setClearAllModalOpen(false)}
        onConfirm={handleConfirmClearAll}
      />
    </div>
  );
}

export default function App({ publishStepDelayMs, initialLocale }: AppProps) {
  const existingContext = useContext(I18nContext);
  if (existingContext) {
    return <WorkspaceApp publishStepDelayMs={publishStepDelayMs} />;
  }

  return (
    <I18nProvider initialLocale={initialLocale}>
      <WorkspaceApp publishStepDelayMs={publishStepDelayMs} />
    </I18nProvider>
  );
}
