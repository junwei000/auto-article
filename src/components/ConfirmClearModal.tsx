import { AlertTriangle } from 'lucide-react';

interface ConfirmClearModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmClearModal({ open, onCancel, onConfirm }: ConfirmClearModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="clear-all-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-[400px] rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <AlertTriangle className="h-4.5 w-4.5" />
          </span>
          <div>
            <h2 id="clear-all-title" className="text-sm font-semibold text-slate-900">
              确认清空全部平台草稿？
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              此操作将清空 Dev.to、Medium 与 Substack 当前工作台中的所有标题、正文与 SEO
              参数，且无法撤销。
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            取消
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700"
          >
            确认清空全部
          </button>
        </div>
      </div>
    </div>
  );
}
