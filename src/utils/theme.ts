import { AccentColorKey } from '../types/shop';

export interface AccentTokens {
  label: string;
  swatchClass: string;
  solidBtn: string;
  textAccent: string;
  ringAccent: string;
  subtleBorder: string;
}

export const ACCENT_TOKENS: Record<AccentColorKey, AccentTokens> = {
  cobalt: {
    label: 'シネマコバルト',
    swatchClass: 'bg-blue-600',
    solidBtn:
      'bg-blue-600 hover:bg-blue-500 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500',
    textAccent: 'text-blue-600 dark:text-blue-400',
    ringAccent: 'focus:ring-blue-500',
    subtleBorder: 'border-blue-600/40 dark:border-blue-400/40',
  },
  amber: {
    label: 'タングステンアンバー',
    swatchClass: 'bg-amber-600',
    solidBtn:
      'bg-amber-600 hover:bg-amber-500 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500',
    textAccent: 'text-amber-600 dark:text-amber-400',
    ringAccent: 'focus:ring-amber-500',
    subtleBorder: 'border-amber-600/40 dark:border-amber-400/40',
  },
  emerald: {
    label: 'フォレストエメラルド',
    swatchClass: 'bg-emerald-600',
    solidBtn:
      'bg-emerald-600 hover:bg-emerald-500 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500',
    textAccent: 'text-emerald-600 dark:text-emerald-400',
    ringAccent: 'focus:ring-emerald-500',
    subtleBorder: 'border-emerald-600/40 dark:border-emerald-400/40',
  },
  crimson: {
    label: 'フィルムクリムゾン',
    swatchClass: 'bg-rose-600',
    solidBtn:
      'bg-rose-600 hover:bg-rose-500 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500',
    textAccent: 'text-rose-600 dark:text-rose-400',
    ringAccent: 'focus:ring-rose-500',
    subtleBorder: 'border-rose-600/40 dark:border-rose-400/40',
  },
};

export function formatJPY(value: number): string {
  return `¥${Math.round(value).toLocaleString('ja-JP')}`;
}
