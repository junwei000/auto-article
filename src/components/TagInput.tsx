import { useState, type KeyboardEvent } from 'react';
import { X } from 'lucide-react';
import { useI18n } from '../i18n/context';

interface TagInputProps {
  tags: string[];
  maxTags: number | null;
  placeholder?: string;
  onChange: (nextTags: string[]) => void;
}

export function TagInput({ tags, maxTags, placeholder, onChange }: TagInputProps) {
  const { t } = useI18n();
  const [draft, setDraft] = useState('');

  const addTagsFromRaw = (raw: string) => {
    const incoming = raw
      .split(/[,，]/)
      .map((item) => item.trim().replace(/^[#＃]+/, '').trim())
      .filter(Boolean);
    if (incoming.length === 0) return;

    const existingLower = new Set(tags.map((tag) => tag.toLowerCase()));
    const merged = [...tags];
    for (const tag of incoming) {
      if (!existingLower.has(tag.toLowerCase())) {
        merged.push(tag);
        existingLower.add(tag.toLowerCase());
      }
    }
    onChange(merged);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',' || event.key === '，') {
      event.preventDefault();
      if (draft.trim()) {
        addTagsFromRaw(draft);
        setDraft('');
      }
    } else if (event.key === 'Backspace' && !draft && tags.length > 0) {
      onChange(tags.slice(0, -1));
    }
  };

  const handleBlur = () => {
    if (draft.trim()) {
      addTagsFromRaw(draft);
      setDraft('');
    }
  };

  const removeTag = (target: string) => {
    onChange(tags.filter((tag) => tag !== target));
  };

  const isOverLimit = maxTags !== null && tags.length > maxTags;
  const resolvedPlaceholder = placeholder ?? t('settings.tagsDefaultPlaceholder');

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-medium text-slate-600">{t('settings.tagsLabel')}</span>
        <span
          className={`text-[11px] font-medium tabular-nums ${
            isOverLimit ? 'text-amber-600' : 'text-slate-400'
          }`}
        >
          {maxTags !== null
            ? `${tags.length}/${maxTags}`
            : t('settings.tagsCountUnlimited', { count: tags.length })}
          {isOverLimit ? ` · ${t('settings.tagsOverLimit')}` : ''}
        </span>
      </div>
      <div
        className={`flex min-h-[38px] flex-wrap items-center gap-1.5 rounded-lg border bg-white px-2.5 py-1.5 transition-colors focus-within:border-slate-400 ${
          isOverLimit ? 'border-amber-300 bg-amber-50/30' : 'border-slate-200'
        }`}
      >
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700"
          >
            <span>#{tag}</span>
            <button
              type="button"
              onClick={() => removeTag(tag)}
              aria-label={t('settings.tagsRemoveAria', { tag })}
              className="rounded-xs p-0.5 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          id="tag-input-field"
          name="tags"
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          placeholder={tags.length === 0 ? resolvedPlaceholder : t('settings.tagsAddMorePlaceholder')}
          aria-label={t('settings.tagsAddAria')}
          className="min-w-[140px] flex-1 bg-transparent py-0.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none"
        />
      </div>
    </div>
  );
}
