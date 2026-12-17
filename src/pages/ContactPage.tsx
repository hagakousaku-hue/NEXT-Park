import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Clock, HelpCircle, Mail } from 'lucide-react';
import { AuthModal } from '../components/AuthModal';
import { CartDrawer } from '../components/CartDrawer';
import { DownloadsModal } from '../components/DownloadsModal';
import { ShopHeader } from '../components/ShopHeader';
import { TermsModal } from '../components/TermsModal';
import { localizeSettings } from '../i18n/contentTranslations';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { CartTotals } from '../store/useShopStore';
import {
  CouponCode,
  DigitalOrder,
  DigitalProduct,
  Language,
  MemberUser,
  PaymentMethodType,
  SetDiscountConfig,
  SiteSettings,
} from '../types/shop';
import { downloadDigitalProduct } from '../utils/downloadPackage';

interface ContactPageProps {
  settings: SiteSettings;
  products: DigitalProduct[];
  setDiscount: SetDiscountConfig;
  coupons: CouponCode[];
  orders: DigitalOrder[];
  cartTotals: CartTotals;
  currentUser: MemberUser | null;
  lang: Language;
  onChangeLang: (lang: Language) => void;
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
  onRemoveFromCart: (productId: string) => void;
  onCheckout: (params: {
    customerName: string;
    customerEmail: string;
    userId?: string;
    paymentMethod?: PaymentMethodType;
    couponCode?: string;
    termsAccepted?: boolean;
  }) => DigitalOrder;
  onNavigateStorefront: (sectionId?: string) => void;
}

const FORMRUN_SDK_SRC = 'https://sdk.form.run/js/v2/embed.js';

export function ContactPage({
  settings,
  products,
  setDiscount,
  coupons,
  orders,
  cartTotals,
  currentUser,
  lang,
  onChangeLang,
  onLogin,
  onRegister,
  onDemoLogin,
  onLogout,
  onRemoveFromCart,
  onCheckout,
  onNavigateStorefront,
}: ContactPageProps) {
  const t = UI_TRANSLATIONS[lang];
  const localizedSettings = useMemo(() => localizeSettings(settings, lang), [settings, lang]);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isDownloadsOpen, setIsDownloadsOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [termsAcceptedInCart, setTermsAcceptedInCart] = useState(false);
  const [isFormLoading, setIsFormLoading] = useState(true);

  const embedRef = useRef<HTMLDivElement | null>(null);

  const userPurchasedIds = useMemo(() => {
    if (settings.requireLoginForCheckout && !currentUser) return new Set<string>();
    const relevantOrders = currentUser
      ? orders.filter(
          (o) =>
            o.userId === currentUser.id ||
            o.customerEmail.toLowerCase() === currentUser.email.toLowerCase()
        )
      : orders;
    return new Set(relevantOrders.flatMap((o) => o.items.map((item) => item.productId)));
  }, [orders, currentUser, settings.requireLoginForCheckout]);

  useEffect(() => {
    const container = embedRef.current;
    if (!container) return;

    setIsFormLoading(true);

    // Clear stale DOM attributes/children inside the mount node before re-running Formrun SDK
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }

    const observer = new MutationObserver(() => {
      if (container.querySelector('iframe') || container.children.length > 0) {
        setIsFormLoading(false);
      }
    });
    observer.observe(container, { childList: true, subtree: true });

    const existingScripts = document.querySelectorAll('script[data-formrun-embed-sdk="true"]');
    existingScripts.forEach((node) => node.parentNode?.removeChild(node));

    const script = document.createElement('script');
    script.src = FORMRUN_SDK_SRC;
    script.async = true;
    script.setAttribute('data-formrun-embed-sdk', 'true');
    script.onload = () => {
      window.setTimeout(() => setIsFormLoading(false), 1200);
    };
    script.onerror = () => {
      setIsFormLoading(false);
    };
    document.body.appendChild(script);

    const fallbackTimer = window.setTimeout(() => {
      setIsFormLoading(false);
    }, 5000);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallbackTimer);
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  const handleDownload = async (product: DigitalProduct, orderNumber?: string) => {
    await downloadDigitalProduct(
      product,
      settings.brandName,
      orderNumber,
      settings.downloadLicenseNote
    );
  };

  return (
    <div
      id="top"
      className="min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-[#0D0D10] text-zinc-900 dark:text-zinc-100 transition-colors"
    >
      <ShopHeader
        settings={localizedSettings}
        lang={lang}
        currentUser={currentUser}
        currentRoute="contact"
        onChangeLang={onChangeLang}
        cartCount={cartTotals.items.length}
        purchasedCount={userPurchasedIds.size}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenDownloads={() => setIsDownloadsOpen(true)}
        onNavigateContact={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        onNavigateStorefront={onNavigateStorefront}
      />

      <main className="flex-1 py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Info Column */}
            <div className="lg:col-span-4 space-y-6">
              <button
                type="button"
                onClick={() => onNavigateStorefront()}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{t.contactBackToStore}</span>
              </button>

              <div>
                <p className="text-[11px] font-bold tracking-[0.14em] text-rose-500 uppercase">
                  {t.contactEyebrow}
                </p>
                <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white">
                  {t.contactHeading}
                </h1>
                <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {t.contactSubtitle}
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-[#141418] p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-zinc-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {t.contactSupportHoursLabel}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                      {t.contactSupportHoursValue}
                    </p>
                  </div>
                </div>

                {localizedSettings.supportEmail && (
                  <div className="flex items-start gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                    <Mail className="w-4 h-4 text-zinc-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {t.contactEmailLabel}
                      </p>
                      <p className="mt-0.5 text-xs font-mono-nums text-zinc-500 dark:text-zinc-400">
                        {localizedSettings.supportEmail}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                  <HelpCircle className="w-4 h-4 text-zinc-500 mt-0.5 shrink-0" />
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    {t.contactPrePurchaseNote}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Embedded Formrun Card */}
            <div className="lg:col-span-8">
              <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white shadow-sm p-4 sm:p-8 min-h-[520px] relative overflow-hidden">
                {isFormLoading && (
                  <div className="flex items-center justify-center py-10 text-xs font-medium text-zinc-500">
                    {t.contactFormLoading}
                  </div>
                )}
                <div
                  ref={embedRef}
                  className="formrun-embed w-full"
                  data-formrun-form="@kou-g8t43j6TvS3W4Hqb7JtP"
                  data-formrun-redirect="true"
                />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Editorial Footer (Strictly no Editor link) */}
      <footer className="border-t border-zinc-200 dark:border-zinc-800/80 bg-[#FAFAFA] dark:bg-[#0D0D10] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-display text-base font-bold text-zinc-950 dark:text-white">
              {localizedSettings.brandName}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 max-w-md">
              {localizedSettings.footerDescription}
            </p>
            {localizedSettings.supportEmail && (
              <p className="mt-1 text-[11px] font-mono-nums text-zinc-400">
                {localizedSettings.supportEmail}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-zinc-600 dark:text-zinc-400">
            <button
              type="button"
              onClick={() => onNavigateStorefront('store')}
              className="hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              {t.navStore}
            </button>
            <button
              type="button"
              onClick={() => setIsDownloadsOpen(true)}
              className="hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              {t.purchasedDownloadsLink}
            </button>
            <button
              type="button"
              onClick={() => setIsTermsOpen(true)}
              className="hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              {t.termsNavLink}
            </button>
            <span className="text-zinc-950 dark:text-white font-semibold">
              {t.navContact}
            </span>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 mt-8 pt-6 border-t border-zinc-200/70 dark:border-zinc-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-zinc-500">
          <span>{localizedSettings.copyrightText}</span>
        </div>
      </footer>

      <CartDrawer
        isOpen={isCartOpen}
        settings={settings}
        lang={lang}
        currentUser={currentUser}
        cartTotals={cartTotals}
        setDiscount={setDiscount}
        coupons={coupons}
        allProducts={products}
        termsAcceptedExternal={termsAcceptedInCart}
        onTermsAcceptedChange={setTermsAcceptedInCart}
        onClose={() => setIsCartOpen(false)}
        onOpenLogin={() => setIsAuthOpen(true)}
        onOpenTerms={() => setIsTermsOpen(true)}
        onOpenDownloads={() => setIsDownloadsOpen(true)}
        onLogout={onLogout}
        onRemoveItem={onRemoveFromCart}
        onCheckout={onCheckout}
        onDownloadProduct={handleDownload}
      />

      <DownloadsModal
        isOpen={isDownloadsOpen}
        lang={lang}
        orders={orders}
        products={products}
        accentColor={settings.accentColor}
        currentUser={currentUser}
        requireLogin={settings.requireLoginForCheckout}
        onOpenLogin={() => setIsAuthOpen(true)}
        onClose={() => setIsDownloadsOpen(false)}
        onDownloadProduct={handleDownload}
      />

      <AuthModal
        isOpen={isAuthOpen}
        lang={lang}
        accentColor={settings.accentColor}
        currentUser={currentUser}
        allowRegistration={settings.allowRegistration}
        allowDemoLogin={settings.allowDemoLogin}
        onClose={() => setIsAuthOpen(false)}
        onLogin={onLogin}
        onRegister={onRegister}
        onDemoLogin={onDemoLogin}
        onLogout={onLogout}
        onOpenDownloads={() => setIsDownloadsOpen(true)}
      />

      <TermsModal
        isOpen={isTermsOpen}
        lang={lang}
        terms={settings.terms}
        onClose={() => setIsTermsOpen(false)}
        onAgreeAndClose={
          isCartOpen ? () => setTermsAcceptedInCart(true) : undefined
        }
      />
    </div>
  );
}
