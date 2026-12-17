import { useState } from 'react';
import { Download, LogOut, ShieldCheck, User, X } from 'lucide-react';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { AccentColorKey, Language, MemberUser } from '../types/shop';
import { ACCENT_TOKENS } from '../utils/theme';

interface AuthModalProps {
  isOpen: boolean;
  lang: Language;
  accentColor: AccentColorKey;
  currentUser: MemberUser | null;
  allowRegistration: boolean;
  allowDemoLogin: boolean;
  onClose: () => void;
  onLogin: (
    email: string,
    password: string
  ) => Promise<{ ok: true; user: MemberUser } | { ok: false; errorCode: 'BAD_CREDENTIALS' }>;
  onRegister: (
    name: string,
    email: string,
    password: string
  ) => Promise<
    { ok: true; user: MemberUser } | { ok: false; errorCode: 'INVALID' | 'SHORT_PW' | 'EXISTS' }
  >;
  onDemoLogin: (displayName?: string) => Promise<MemberUser>;
  onLogout: () => void;
  onOpenDownloads: () => void;
}

export function AuthModal({
  isOpen,
  lang,
  accentColor,
  currentUser,
  allowRegistration,
  allowDemoLogin,
  onClose,
  onLogin,
  onRegister,
  onDemoLogin,
  onLogout,
  onOpenDownloads,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const t = UI_TRANSLATIONS[lang];
  const accent = ACCENT_TOKENS[accentColor] ?? ACCENT_TOKENS.crimson;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const res = await onLogin(email, password);
        if (!res.ok) {
          setError(t.authBadCredentials);
          return;
        }
        onClose();
      } else {
        const res = await onRegister(name, email, password);
        if (!res.ok) {
          if (res.errorCode === 'SHORT_PW') setError(t.authShortPassword);
          else if (res.errorCode === 'EXISTS') setError(t.authEmailExists);
          else setError(t.authInvalidInput);
          return;
        }
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async () => {
    setSubmitting(true);
    try {
      await onDemoLogin(lang === 'ja' ? 'クリエイター会員' : lang === 'zh' ? '创作者会员' : 'Creator Member');
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.accountTitle}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#141418] text-zinc-900 dark:text-zinc-100 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-zinc-500" />
            <h2 className="font-display text-base font-bold">{t.accountTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="p-2 rounded-full text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {currentUser ? (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-[#111113] dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center font-display font-bold text-base shrink-0">
                  {currentUser.name.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.loggedInAs}</p>
                  <p className="text-sm font-bold truncate">{currentUser.name}</p>
                  <p className="text-xs text-zinc-500 truncate">{currentUser.email}</p>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDownloads();
                  }}
                  className={`w-full py-2.5 px-4 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer ${accent.solidBtn}`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.openLibraryBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    onClose();
                  }}
                  className="w-full py-2.5 px-4 rounded-full text-xs font-medium border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t.signOutBtn}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {allowRegistration && (
                <div className="grid grid-cols-2 p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError('');
                    }}
                    className={`py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      mode === 'login'
                        ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {t.loginTab}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setError('');
                    }}
                    className={`py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      mode === 'register'
                        ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-xs'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {t.registerTab}
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3.5">
                {mode === 'register' && (
                  <div>
                    <label htmlFor="auth-name" className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                      {t.customerNameLabel}
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.customerNamePlaceholder}
                      required
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="auth-email" className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                    {t.customerEmailLabel}
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.customerEmailPlaceholder}
                    required
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
                  />
                </div>

                <div>
                  <label htmlFor="auth-pw" className="block text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                    {t.passwordLabel}
                  </label>
                  <input
                    id="auth-pw"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.passwordPlaceholder}
                    required
                    minLength={6}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white"
                  />
                </div>

                {error && (
                  <p className="text-xs text-rose-500 font-medium" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-4 rounded-full text-sm font-semibold bg-[#111113] dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 transition-opacity cursor-pointer"
                >
                  {mode === 'login' ? t.loginSubmitBtn : t.registerSubmitBtn}
                </button>
              </form>

              {allowDemoLogin && (
                <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={handleDemo}
                    disabled={submitting}
                    className="w-full py-2.5 px-4 rounded-full text-xs font-semibold border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{t.demoLoginBtn}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
