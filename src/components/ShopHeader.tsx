import { useState } from 'react';
import { Globe, ShoppingBag, User, X } from 'lucide-react';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { Language, MemberUser, SiteSettings } from '../types/shop';

interface ShopHeaderProps {
  settings: SiteSettings;
  lang: Language;
  currentUser: MemberUser | null;
  currentRoute?: 'storefront' | 'contact';
  onChangeLang: (lang: Language) => void;
  cartCount: number;
  purchasedCount: number;
  onOpenAuth: () => void;
  onOpenCart: () => void;
  onOpenDownloads: () => void;
  onNavigateContact?: () => void;
  onNavigateStorefront?: (sectionId?: string) => void;
}

export function ShopHeader({
  settings,
  lang,
  currentUser,
  currentRoute = 'storefront',
  onChangeLang,
  cartCount,
  purchasedCount,
  onOpenAuth,
  onOpenCart,
  onOpenDownloads,
  onNavigateContact,
  onNavigateStorefront,
}: ShopHeaderProps) {
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const t = UI_TRANSLATIONS[lang];

  const handleSectionLink = (e: React.MouseEvent<HTMLAnchorElement>, sectionId?: string) => {
    if (currentRoute === 'contact' && onNavigateStorefront) {
      e.preventDefault();
      onNavigateStorefront(sectionId);
    }
  };

  return (
    <div className="sticky top-0 z-40">
      {settings.announcementEnabled && !bannerDismissed && settings.announcementText && (
        <div className="bg-[#111113] text-zinc-100 border-b border-zinc-800 px-4 py-1.5 text-xs flex items-center justify-center relative">
          <p className="truncate max-w-3xl text-center font-medium pr-6">
            {settings.announcementText}
          </p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label={t.closeAnnouncement}
            className="absolute right-3 p-1 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header className="bg-white/95 dark:bg-[#0D0D10]/95 backdrop-blur-md border-b border-zinc-200/70 dark:border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => handleSectionLink(e)}
            className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-white whitespace-nowrap shrink-0"
          >
            {settings.brandName}
          </a>

          {/* Zone 2: Clean single-line text nav links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 text-[13px] font-medium text-zinc-600 dark:text-zinc-400"
          >
            {settings.sectionVisibility.news && (
              <a
                href="#news"
                onClick={(e) => handleSectionLink(e, 'news')}
                className="hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {t.navNews}
              </a>
            )}
            <a
              href="#store"
              onClick={(e) => handleSectionLink(e, 'store')}
              className="hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.navStore}
            </a>
            {settings.sectionVisibility.setDiscount && (
              <a
                href="#set-discount"
                onClick={(e) => handleSectionLink(e, 'set-discount')}
                className="hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {t.navSetDiscount}
              </a>
            )}
            {settings.sectionVisibility.tutorials && (
              <a
                href="#tutorials"
                onClick={(e) => handleSectionLink(e, 'tutorials')}
                className="hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {t.navTutorials}
              </a>
            )}
            <button
              type="button"
              onClick={onOpenDownloads}
              className="hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.navDownloads}
              {purchasedCount > 0 ? ` (${purchasedCount})` : ''}
            </button>
            {onNavigateContact && (
              <button
                type="button"
                onClick={onNavigateContact}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  currentRoute === 'contact'
                    ? 'text-zinc-950 dark:text-white font-semibold'
                    : 'hover:text-zinc-950 dark:hover:text-white'
                }`}
              >
                {t.navContact}
              </button>
            )}
          </nav>

          {/* Zone 3: Language, Member Login & Cart Action */}
          <div className="flex items-center gap-2 shrink-0">
            <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-zinc-400 transition-colors cursor-pointer">
              <Globe className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              <select
                aria-label="Language"
                value={lang}
                onChange={(e) => onChangeLang(e.target.value as Language)}
                className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer pr-0.5"
              >
                <option value="ja" className="text-zinc-900 bg-white">
                  日本語
                </option>
                <option value="en" className="text-zinc-900 bg-white">
                  English
                </option>
                <option value="zh" className="text-zinc-900 bg-white">
                  中文
                </option>
              </select>
            </label>

            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:border-zinc-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer max-w-[130px]"
            >
              <User className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{currentUser ? currentUser.name : t.signInBtn}</span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-full bg-[#111113] dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{t.navCart}</span>
              {cartCount > 0 && <span className="font-mono-nums">{cartCount}</span>}
            </button>
          </div>
        </div>
      </header>
    </div>
  );
}
