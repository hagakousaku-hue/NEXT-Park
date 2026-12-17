import { FileCheck2, X } from 'lucide-react';
import { localizeTerms } from '../i18n/contentTranslations';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { Language, TermsConfig } from '../types/shop';

interface TermsModalProps {
  isOpen: boolean;
  lang: Language;
  terms: TermsConfig;
  onClose: () => void;
  onAgreeAndClose?: () => void;
}

export function TermsModal({
  isOpen,
  lang,
  terms,
  onClose,
  onAgreeAndClose,
}: TermsModalProps) {
  if (!isOpen) return null;

  const t = UI_TRANSLATIONS[lang];
  const localized = localizeTerms(terms, lang);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={localized.title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[85vh] flex flex-col bg-white dark:bg-[#141418] text-zinc-900 dark:text-zinc-100 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-zinc-500" />
            <h2 className="font-display text-base font-bold">{localized.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="p-2 rounded-full text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
            {localized.content}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 flex justify-end gap-2.5 bg-zinc-50 dark:bg-zinc-900/50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-xs font-medium border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            {t.close}
          </button>
          {onAgreeAndClose && (
            <button
              type="button"
              onClick={() => {
                onAgreeAndClose();
                onClose();
              }}
              className="px-5 py-2 rounded-full text-xs font-semibold bg-[#111113] dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 cursor-pointer"
            >
              {t.agreeAndCloseTerms}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
