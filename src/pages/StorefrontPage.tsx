import { useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronRight, Search, X } from 'lucide-react';
import { AuthModal } from '../components/AuthModal';
import { CartDrawer } from '../components/CartDrawer';
import { DownloadsModal } from '../components/DownloadsModal';
import { InteractiveProductCard } from '../components/InteractiveProductCard';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { SetDiscountSection } from '../components/SetDiscountSection';
import { ShopHeader } from '../components/ShopHeader';
import { SoftwareBox3D } from '../components/SoftwareBox3D';
import { TermsModal } from '../components/TermsModal';
import { TutorialsSection } from '../components/TutorialsSection';
import { useMagneticButton, useSpotlightPointer } from '../hooks/usePointerMotion';
import { localizeNews, localizeProduct, localizeSettings } from '../i18n/contentTranslations';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { CartTotals } from '../store/useShopStore';
import {
  CouponCode,
  DigitalOrder,
  DigitalProduct,
  Language,
  MemberUser,
  NewsItem,
  PaymentMethodType,
  ProductCategory,
  SetDiscountConfig,
  SiteSettings,
  TutorialItem,
} from '../types/shop';
import { downloadDigitalProduct } from '../utils/downloadPackage';
import { formatJPY } from '../utils/theme';

interface StorefrontPageProps {
  settings: SiteSettings;
  products: DigitalProduct[];
  news: NewsItem[];
  tutorials: TutorialItem[];
  setDiscount: SetDiscountConfig;
  coupons: CouponCode[];
  orders: DigitalOrder[];
  cartIds: string[];
  cartTotals: CartTotals;
  purchasedProductIds: Set<string>;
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
  onAddToCart: (productId: string) => void;
  onAddManyToCart: (productIds: string[]) => void;
  onRemoveFromCart: (productId: string) => void;
  onCheckout: (params: {
    customerName: string;
    customerEmail: string;
    userId?: string;
    paymentMethod?: PaymentMethodType;
    couponCode?: string;
    termsAccepted?: boolean;
  }) => DigitalOrder;
  onNavigateContact: () => void;
}

export function StorefrontPage({
  settings,
  products,
  news,
  tutorials,
  setDiscount,
  coupons,
  orders,
  cartIds,
  cartTotals,
  purchasedProductIds,
  currentUser,
  lang,
  onChangeLang,
  onLogin,
  onRegister,
  onDemoLogin,
  onLogout,
  onAddToCart,
  onAddManyToCart,
  onRemoveFromCart,
  onCheckout,
  onNavigateContact,
}: StorefrontPageProps) {
  const t = UI_TRANSLATIONS[lang];
  const localizedSettings = useMemo(() => localizeSettings(settings, lang), [settings, lang]);
  const localizedNews = useMemo(() => news.map((n) => localizeNews(n, lang)), [news, lang]);
  const localizedProducts = useMemo(
    () => products.map((p) => localizeProduct(p, lang)),
    [products, lang]
  );

  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isDownloadsOpen, setIsDownloadsOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [termsAcceptedInCart, setTermsAcceptedInCart] = useState(false);

  const [selectedNewsId, setSelectedNewsId] = useState<string | null>(null);
  const [showAllNews, setShowAllNews] = useState(false);

  const [catalogModalCategory, setCatalogModalCategory] = useState<'all' | ProductCategory | null>(
    null
  );
  const [catalogSearch, setCatalogSearch] = useState('');

  // Pointer-reactive hooks for Featured showcase parallax + magnetic Show All buttons
  const {
    ref: showcaseRef,
    isActive: showcaseSpotActive,
    spotlightProps: showcaseSpotlightProps,
  } = useSpotlightPointer<HTMLButtonElement>(settings.mouseAnimations);
  const parallaxEnabled =
    settings.mouseAnimations.enabled && settings.mouseAnimations.parallaxShowcase;

  const magNews = useMagneticButton<HTMLButtonElement>(settings.mouseAnimations);
  const magPlugins = useMagneticButton<HTMLButtonElement>(settings.mouseAnimations);
  const magColors = useMagneticButton<HTMLButtonElement>(settings.mouseAnimations);

  const selectedProduct = selectedProductId
    ? products.find((p) => p.id === selectedProductId) || null
    : null;
  const selectedNews = selectedNewsId
    ? localizedNews.find((n) => n.id === selectedNewsId) || null
    : null;

  const pluginsRowRef = useRef<HTMLDivElement | null>(null);
  const colorsRowRef = useRef<HTMLDivElement | null>(null);

  const publishedProducts = useMemo(
    () => localizedProducts.filter((p) => p.published),
    [localizedProducts]
  );

  const pluginProducts = useMemo(
    () =>
      publishedProducts.filter(
        (p) => p.category === 'plugin' || p.category === 'font' || p.category === 'sound'
      ),
    [publishedProducts]
  );

  const colorProducts = useMemo(
    () => publishedProducts.filter((p) => p.category === 'color'),
    [publishedProducts]
  );

  const featuredNews = useMemo(
    () => localizedNews.find((n) => n.featured) || localizedNews[0],
    [localizedNews]
  );

  const showcaseBoxes = useMemo(() => {
    const preferredSlugs = [
      'background-pack',
      'pro-font-pack',
      'cool-text-pack',
      'text-base-pack',
    ];
    const matched = preferredSlugs
      .map((slug) => publishedProducts.find((p) => p.slug === slug))
      .filter((p): p is DigitalProduct => Boolean(p));
    if (matched.length >= 4) return matched;
    return publishedProducts.slice(0, 4);
  }, [publishedProducts]);

  const modalProducts = useMemo(() => {
    if (!catalogModalCategory) return [];
    const q = catalogSearch.trim().toLowerCase();
    return publishedProducts.filter((p) => {
      if (catalogModalCategory !== 'all' && p.category !== catalogModalCategory) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.compatibility.toLowerCase().includes(q)
      );
    });
  }, [publishedProducts, catalogModalCategory, catalogSearch]);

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

  const handleDownload = async (product: DigitalProduct, orderNumber?: string) => {
    await downloadDigitalProduct(
      product,
      settings.brandName,
      orderNumber,
      settings.downloadLicenseNote
    );
  };

  const handleBuyNow = (productId: string) => {
    onAddToCart(productId);
    setSelectedProductId(null);
    setIsCartOpen(true);
  };

  const scrollRow = (ref: React.RefObject<HTMLDivElement | null>) => {
    ref.current?.scrollBy({ left: 320, behavior: 'smooth' });
  };

  const parallaxDepthFactor =
    settings.mouseAnimations.intensity === 'dynamic'
      ? 10
      : settings.mouseAnimations.intensity === 'subtle'
      ? 3
      : 6;

  return (
    <div
      id="top"
      className="min-h-screen bg-[#FAFAFA] dark:bg-[#0D0D10] text-zinc-900 dark:text-zinc-100 transition-colors"
    >
      <ShopHeader
        settings={localizedSettings}
        lang={lang}
        currentUser={currentUser}
        currentRoute="storefront"
        onChangeLang={onChangeLang}
        cartCount={cartTotals.items.length}
        purchasedCount={userPurchasedIds.size}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenDownloads={() => setIsDownloadsOpen(true)}
        onNavigateContact={onNavigateContact}
      />

      <main>
        {/* Section 1: News Section */}
        {settings.sectionVisibility.news && (
          <section id="news" className="pt-12 pb-14 lg:pt-16 lg:pb-18">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left 3 cols: News Title + Magnetic Show All Pill Button */}
                <div className="lg:col-span-3">
                  <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white">
                    {localizedSettings.newsHeading}
                  </h1>
                  <button
                    ref={magNews.ref}
                    {...magNews.magneticProps}
                    type="button"
                    onClick={() => setShowAllNews(true)}
                    className={`mt-5 inline-flex items-center gap-1 group cursor-pointer ${
                      magNews.isActive ? 'magnetic-btn' : ''
                    }`}
                  >
                    <span className="px-7 py-2.5 rounded-full bg-[#111113] dark:bg-white text-white dark:text-zinc-950 text-xs font-semibold group-hover:opacity-90 transition-opacity">
                      {t.showAll}
                    </span>
                    <span className="w-9 h-9 rounded-full bg-[#111113] dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                </div>

                {/* Right 9 cols: Featured News Horizontal Split Card with Mouse Parallax & Spotlight */}
                <div className="lg:col-span-9">
                  {featuredNews ? (
                    <button
                      ref={showcaseRef}
                      {...showcaseSpotlightProps}
                      type="button"
                      onClick={() => setSelectedNewsId(featuredNews.id)}
                      className={`relative w-full text-left rounded-2xl overflow-hidden border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-[#141418] shadow-sm hover:shadow-md transition-shadow grid grid-cols-1 md:grid-cols-12 cursor-pointer group ${
                        showcaseSpotActive ? 'pointer-spotlight-surface' : ''
                      }`}
                    >
                      {/* Left Visual Showcase: 4 angled 3D boxes with pointer parallax */}
                      <div className="md:col-span-6 bg-white p-6 flex items-center justify-center -space-x-4 overflow-hidden min-h-[210px]">
                        {showcaseBoxes.map((boxProd, idx) => (
                          <div
                            key={boxProd.id}
                            className="transition-transform duration-200 ease-out group-hover:scale-[1.03]"
                            style={{
                              zIndex: 10 + idx,
                              transform: parallaxEnabled
                                ? `translate3d(calc(var(--nx, 0) * ${(idx - 1.5) * parallaxDepthFactor}px), calc(var(--ny, 0) * ${(idx % 2 === 0 ? 1 : -1) * (parallaxDepthFactor * 0.6)}px), 0)`
                                : undefined,
                            }}
                          >
                            <SoftwareBox3D
                              title={boxProd.title}
                              imageUrl={boxProd.imageUrl}
                              use3DBox
                              boxStyle={boxProd.boxStyle}
                              compact
                            />
                          </div>
                        ))}
                      </div>

                      {/* Right Dark Info Panel */}
                      <div className="relative overflow-hidden md:col-span-6 bg-[#111113] text-white p-7 sm:p-9 flex flex-col justify-center">
                        {showcaseSpotActive && (
                          <div
                            className="pointer-spotlight-glow pointer-events-none absolute inset-0 z-0"
                            aria-hidden="true"
                          />
                        )}
                        <div className="relative z-10">
                          <p className="text-[11px] font-bold tracking-[0.12em] text-rose-500 uppercase">
                            {featuredNews.categoryLabel}
                          </p>
                          <h2 className="mt-2.5 font-display text-lg sm:text-xl font-bold leading-snug text-white [text-wrap:balance]">
                            {featuredNews.title}
                          </h2>
                          <p className="mt-3 font-mono-nums text-xs text-zinc-400">
                            {featuredNews.date}
                          </p>
                        </div>
                      </div>
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Section 2: Store Section — Plugins & Colors */}
        {(settings.sectionVisibility.plugins || settings.sectionVisibility.colors) && (
          <section id="store" className={`pb-16 lg:pb-24 ${!settings.sectionVisibility.news ? 'pt-14' : ''}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
              {/* Store Heading + Script Tagline */}
              <div className="flex flex-wrap items-start gap-2.5 mb-10">
                <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white">
                  {localizedSettings.storeHeading}
                </h2>
                <span
                  className="font-serif text-lg sm:text-2xl font-semibold italic tracking-tight bg-gradient-to-r from-[#E05260] to-[#4F6EF7] bg-clip-text text-transparent -mt-1 sm:mt-0 leading-tight max-w-[14ch]"
                  style={{ transform: 'rotate(-4deg)' }}
                >
                  {localizedSettings.storeScriptTagline}
                </span>
              </div>

              {/* Category Row 1: Plugins */}
              {settings.sectionVisibility.plugins && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-3">
                    <h3 className="font-display text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
                      {localizedSettings.pluginsHeading || 'Plugins'}
                    </h3>
                    <button
                      ref={magPlugins.ref}
                      {...magPlugins.magneticProps}
                      type="button"
                      onClick={() => setCatalogModalCategory('plugin')}
                      className={`mt-4 inline-flex items-center gap-1 group cursor-pointer ${
                        magPlugins.isActive ? 'magnetic-btn' : ''
                      }`}
                    >
                      <span className="px-7 py-2.5 rounded-full bg-[#111113] dark:bg-white text-white dark:text-zinc-950 text-xs font-semibold group-hover:opacity-90 transition-opacity">
                        {t.showAll}
                      </span>
                      <span className="w-9 h-9 rounded-full bg-[#111113] dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  </div>

                  <div className="lg:col-span-9 relative min-w-0">
                    <div
                      ref={pluginsRowRef}
                      className="flex gap-4 overflow-x-auto pb-4 pr-10 snap-x"
                    >
                      {pluginProducts.map((product) => (
                        <InteractiveProductCard
                          key={product.id}
                          product={product}
                          lang={lang}
                          purchased={userPurchasedIds.has(product.id)}
                          mouseAnimations={settings.mouseAnimations}
                          cardRadius={settings.cardRadius}
                          onSelect={setSelectedProductId}
                          onDownload={(p) => handleDownload(p)}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => scrollRow(pluginsRowRef)}
                      aria-label="Next"
                      className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#111113] text-white shadow-lg border border-black/15 items-center justify-center hover:scale-105 transition-transform cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Category Row 2: Colors */}
              {settings.sectionVisibility.colors && (
                <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-3">
                    <h3 className="font-display text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
                      {localizedSettings.colorsHeading || 'Colors'}
                    </h3>
                    <button
                      ref={magColors.ref}
                      {...magColors.magneticProps}
                      type="button"
                      onClick={() => setCatalogModalCategory('color')}
                      className={`mt-4 inline-flex items-center gap-1 group cursor-pointer ${
                        magColors.isActive ? 'magnetic-btn' : ''
                      }`}
                    >
                      <span className="px-7 py-2.5 rounded-full bg-[#111113] dark:bg-white text-white dark:text-zinc-950 text-xs font-semibold group-hover:opacity-90 transition-opacity">
                        {t.showAll}
                      </span>
                      <span className="w-9 h-9 rounded-full bg-[#111113] dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  </div>

                  <div className="lg:col-span-9 relative min-w-0">
                    <div
                      ref={colorsRowRef}
                      className="flex gap-4 overflow-x-auto pb-4 pr-10 snap-x"
                    >
                      {colorProducts.map((product) => (
                        <InteractiveProductCard
                          key={product.id}
                          product={product}
                          lang={lang}
                          purchased={userPurchasedIds.has(product.id)}
                          mouseAnimations={settings.mouseAnimations}
                          cardRadius={settings.cardRadius}
                          onSelect={setSelectedProductId}
                          onDownload={(p) => handleDownload(p)}
                        />
                      ))}
                    </div>

                    {colorProducts.length > 3 && (
                      <button
                        type="button"
                        onClick={() => scrollRow(colorsRowRef)}
                        aria-label="Next"
                        className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#111113] text-white shadow-xl border border-zinc-700 items-center justify-center hover:scale-105 transition-transform cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Section 3: TRY THE SET DISCOUNT & Secure Payment */}
        {setDiscount.enabled && settings.sectionVisibility.setDiscount && (
          <SetDiscountSection
            products={products}
            setDiscount={setDiscount}
            lang={lang}
            mouseAnimations={settings.mouseAnimations}
            paymentMethods={settings.paymentMethods}
            onAddManyToCart={onAddManyToCart}
            onOpenCart={() => setIsCartOpen(true)}
          />
        )}

        {/* Section 4: LEARN THE WORKFLOW — Tutorials Section */}
        {settings.sectionVisibility.tutorials && (
          <TutorialsSection settings={settings} tutorials={tutorials} lang={lang} />
        )}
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
            {settings.sectionVisibility.news && (
              <a href="#news" className="hover:text-zinc-950 dark:hover:text-white transition-colors">
                {t.navNews}
              </a>
            )}
            <a href="#store" className="hover:text-zinc-950 dark:hover:text-white transition-colors">
              {t.navStore}
            </a>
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
            <button
              type="button"
              onClick={onNavigateContact}
              className="hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              {t.navContact}
            </button>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 mt-8 pt-6 border-t border-zinc-200/70 dark:border-zinc-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-zinc-500">
          <span>{localizedSettings.copyrightText}</span>
        </div>
      </footer>

      {/* Show All Catalog Modal */}
      {catalogModalCategory !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setCatalogModalCategory(null)}
        >
          <div
            className="w-full max-w-4xl max-h-[88vh] flex flex-col bg-white dark:bg-[#141418] text-zinc-900 dark:text-zinc-100 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <h3 className="font-display text-lg font-bold">{t.storeCatalogTitle}</h3>
                <div className="flex items-center gap-1.5">
                  {(['all', 'plugin', 'color'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCatalogModalCategory(cat)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                        catalogModalCategory === cat
                          ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300'
                      }`}
                    >
                      {cat === 'all' ? t.allFilter : cat === 'plugin' ? 'Plugins' : 'Colors'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="pl-8 pr-3 py-1.5 text-xs rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setCatalogModalCategory(null)}
                  aria-label={t.close}
                  className="p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {modalProducts.map((product) => (
                <div
                  key={product.id}
                  className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 flex flex-col justify-between bg-[#FAFAFA] dark:bg-zinc-900/50"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setCatalogModalCategory(null);
                      setSelectedProductId(product.id);
                    }}
                    className="h-40 flex items-center justify-center cursor-pointer"
                  >
                    <SoftwareBox3D
                      title={product.title}
                      imageUrl={product.imageUrl}
                      use3DBox={product.use3DBox}
                      boxStyle={product.boxStyle}
                      compact
                    />
                  </button>
                  <div className="mt-3">
                    <p className="text-sm font-bold truncate">{product.title}</p>
                    <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">{product.subtitle}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="font-mono-nums text-xs font-bold">
                        {formatJPY(product.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setCatalogModalCategory(null);
                          setSelectedProductId(product.id);
                        }}
                        className="text-xs font-semibold underline cursor-pointer"
                      >
                        {t.viewDetails}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Selected News Detail Modal */}
      {selectedNews && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedNewsId(null)}
        >
          <div
            className="w-full max-w-xl bg-white dark:bg-[#141418] text-zinc-900 dark:text-zinc-100 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedNewsId(null)}
              aria-label={t.close}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <p className="text-[11px] font-bold tracking-[0.12em] text-rose-500 uppercase">
              {selectedNews.categoryLabel}
            </p>
            <h3 className="mt-2 font-display text-xl font-bold leading-snug">
              {selectedNews.title}
            </h3>
            <p className="mt-1 font-mono-nums text-xs text-zinc-500">{selectedNews.date}</p>
            <p className="mt-5 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
              {selectedNews.body}
            </p>
          </div>
        </div>
      )}

      {/* Show All News Modal */}
      {showAllNews && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowAllNews(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-white dark:bg-[#141418] text-zinc-900 dark:text-zinc-100 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowAllNews(false)}
              aria-label={t.close}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-display text-2xl font-bold mb-4">{t.newsArchiveTitle}</h3>
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {localizedNews.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setShowAllNews(false);
                    setSelectedNewsId(item.id);
                  }}
                  className="w-full py-4 text-left hover:bg-zinc-50 dark:hover:bg-zinc-900/60 px-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-rose-500 uppercase">{item.categoryLabel}</span>
                    <span className="text-zinc-400">·</span>
                    <span className="font-mono-nums text-zinc-500">{item.date}</span>
                  </div>
                  <p className="mt-1 text-sm font-bold">{item.title}</p>
                  <p className="mt-1 text-xs text-zinc-500 line-clamp-2">{item.summary}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <ProductDetailModal
        product={selectedProduct}
        lang={lang}
        accentColor={settings.accentColor}
        isInCart={selectedProduct ? cartIds.includes(selectedProduct.id) : false}
        isPurchased={selectedProduct ? userPurchasedIds.has(selectedProduct.id) : false}
        onClose={() => setSelectedProductId(null)}
        onAddToCart={onAddToCart}
        onBuyNow={handleBuyNow}
        onDownload={(p) => handleDownload(p)}
      />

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
