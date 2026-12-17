import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronRight, Landmark, Lock, Plus } from 'lucide-react';
import { useMagneticButton, useSpotlightPointer } from '../hooks/usePointerMotion';
import { localizeProduct, localizeSetDiscount } from '../i18n/contentTranslations';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { calculateCartTotals } from '../store/useShopStore';
import {
  DigitalProduct,
  Language,
  MouseAnimationConfig,
  PaymentMethodsConfig,
  SetDiscountConfig,
} from '../types/shop';
import { formatJPY } from '../utils/theme';
import { SoftwareBox3D } from './SoftwareBox3D';

interface SetDiscountSectionProps {
  products: DigitalProduct[];
  setDiscount: SetDiscountConfig;
  lang: Language;
  mouseAnimations?: MouseAnimationConfig;
  paymentMethods?: PaymentMethodsConfig;
  onAddManyToCart: (productIds: string[]) => void;
  onOpenCart: () => void;
}

type SimulatorFilter = 'all' | 'plugin' | 'color';

export function SetDiscountSection({
  products,
  setDiscount,
  lang,
  mouseAnimations,
  paymentMethods,
  onAddManyToCart,
  onOpenCart,
}: SetDiscountSectionProps) {
  const { ref: spotRef, isActive: spotActive, spotlightProps } =
    useSpotlightPointer<HTMLElement>(mouseAnimations);
  const { ref: magRef, isActive: magActive, magneticProps } =
    useMagneticButton<HTMLButtonElement>(mouseAnimations);
  const t = UI_TRANSLATIONS[lang];
  const localizedDiscount = useMemo(
    () => localizeSetDiscount(setDiscount, lang),
    [setDiscount, lang]
  );
  const [filter, setFilter] = useState<SimulatorFilter>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const eligibleProducts = useMemo(
    () =>
      products
        .filter((p) => p.published && !p.excludeFromSetDiscount)
        .map((p) => localizeProduct(p, lang)),
    [products, lang]
  );

  const pluginCount = eligibleProducts.filter((p) => p.category === 'plugin').length;
  const colorCount = eligibleProducts.filter((p) => p.category === 'color').length;

  const visibleProducts = useMemo(() => {
    if (filter === 'all') return eligibleProducts;
    return eligibleProducts.filter((p) => p.category === filter);
  }, [eligibleProducts, filter]);

  const simTotals = useMemo(
    () => calculateCartTotals(selectedIds, eligibleProducts, setDiscount, lang),
    [selectedIds, eligibleProducts, setDiscount, lang]
  );

  const updateScrollBar = () => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setScrollProgress(0);
    } else {
      setScrollProgress(Math.min(1, Math.max(0, el.scrollLeft / maxScroll)));
    }
  };

  useEffect(() => {
    updateScrollBar();
  }, [visibleProducts.length]);

  const toggleSelect = (id: string) => {
    setAddedFeedback(false);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddSelectedToCart = () => {
    if (selectedIds.length === 0) return;
    onAddManyToCart(selectedIds);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 2500);
  };

  const scrollRight = () => {
    const el = scrollRef.current;
    if (!el) return;
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 12) {
      el.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      el.scrollBy({ left: 300, behavior: 'smooth' });
    }
  };

  const tier1Active =
    simTotals.eligibleCount >= setDiscount.tier1Threshold &&
    simTotals.eligibleCount < setDiscount.tier2Threshold;
  const tier2Active =
    simTotals.eligibleCount >= setDiscount.tier2Threshold &&
    simTotals.eligibleCount < setDiscount.tier3Threshold;
  const tier3Active = simTotals.eligibleCount >= setDiscount.tier3Threshold;

  return (
    <section
      id="set-discount"
      ref={spotRef}
      {...spotlightProps}
      className={`relative overflow-hidden bg-[#0B0B0D] text-zinc-100 py-16 lg:py-24 ${
        spotActive ? 'pointer-spotlight-surface' : ''
      }`}
    >
      {spotActive && (
        <div
          className="pointer-spotlight-glow pointer-events-none absolute inset-0 z-0"
          aria-hidden="true"
        />
      )}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        {/* Top Row: Eyebrow + Headline + Filter Pills on Left, Secure Payment aligned nicely */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left 6 columns */}
          <div className="lg:col-span-6 min-w-0">
            <p className="text-[11px] font-bold tracking-[0.14em] text-[#E11D48] uppercase mb-2">
              {localizedDiscount.eyebrow}
            </p>
            <h2 className="font-display text-2xl sm:text-[2rem] font-bold tracking-tight text-white leading-tight">
              {localizedDiscount.headline}
            </h2>

            {/* Category Filter Pills */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  filter === 'all'
                    ? 'bg-white text-zinc-950'
                    : 'bg-transparent text-zinc-300 border border-zinc-700 hover:border-zinc-500'
                }`}
              >
                {t.allFilter}{' '}
                <span className="font-mono-nums ml-1 opacity-70">{eligibleProducts.length}</span>
              </button>
              <button
                type="button"
                onClick={() => setFilter('plugin')}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  filter === 'plugin'
                    ? 'bg-white text-zinc-950'
                    : 'bg-transparent text-zinc-300 border border-zinc-700 hover:border-zinc-500'
                }`}
              >
                Plugins <span className="font-mono-nums ml-1 opacity-70">{pluginCount}</span>
              </button>
              <button
                type="button"
                onClick={() => setFilter('color')}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  filter === 'color'
                    ? 'bg-white text-zinc-950'
                    : 'bg-transparent text-zinc-300 border border-zinc-700 hover:border-zinc-500'
                }`}
              >
                Colors <span className="font-mono-nums ml-1 opacity-70">{colorCount}</span>
              </button>
            </div>

            {/* 2-row horizontal product cards with right-edge dark fade scrim */}
            <div className="relative mt-5">
              <div
                ref={scrollRef}
                onScroll={updateScrollBar}
                className="grid grid-flow-col grid-rows-2 auto-cols-[136px] sm:auto-cols-[140px] gap-2.5 overflow-x-auto pb-2 pr-12 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {visibleProducts.map((product) => {
                  const selected = selectedIds.includes(product.id);
                  return (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => toggleSelect(product.id)}
                      className={`group relative bg-white text-zinc-950 rounded-[14px] p-2.5 text-left flex flex-col justify-between transition-all cursor-pointer border-2 ${
                        selected ? 'border-[#E11D48]' : 'border-transparent hover:border-zinc-300'
                      }`}
                    >
                      <span
                        className={`absolute top-2 right-2 z-20 w-5 h-5 rounded-full flex items-center justify-center transition-colors ${
                          selected
                            ? 'bg-[#E11D48] text-white'
                            : 'bg-zinc-200/90 text-zinc-500 group-hover:bg-zinc-300'
                        }`}
                      >
                        {selected ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                      </span>

                      <div className="h-[108px] w-full flex items-center justify-center pt-1">
                        <SoftwareBox3D
                          title={product.title}
                          imageUrl={product.imageUrl}
                          use3DBox={product.use3DBox}
                          boxStyle={product.boxStyle}
                          compact
                        />
                      </div>

                      <div className="mt-1.5">
                        <p className="text-[11px] font-bold leading-tight line-clamp-2 min-h-[28px] text-zinc-900">
                          {product.title}
                        </p>
                        <p className="mt-1 font-mono-nums text-[11px] text-zinc-500 font-medium">
                          {formatJPY(product.price)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right-edge dark fade overlay */}
              <div
                className="pointer-events-none hidden sm:block absolute top-0 bottom-2 right-0 w-16 bg-gradient-to-l from-[#0B0B0D] via-[#0B0B0D]/80 to-transparent z-10"
                aria-hidden="true"
              />

              {/* Floating white circular arrow button */}
              <button
                type="button"
                onClick={scrollRight}
                aria-label="次の商品を見る"
                className="hidden sm:flex absolute -right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white text-zinc-950 shadow-lg items-center justify-center hover:scale-105 transition-transform cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Custom Sleek Scroll Progress Bar */}
            <div className="mt-2 h-[3px] w-full rounded-full bg-zinc-800/90 overflow-hidden">
              <div
                className="h-full w-1/3 rounded-full bg-zinc-400 transition-transform duration-150"
                style={{ transform: `translateX(${scrollProgress * 200}%)` }}
              />
            </div>

            <p className="mt-3 text-[11px] text-zinc-500 leading-relaxed">
              {localizedDiscount.footnote}
            </p>
          </div>

          {/* Center 3 columns: Live Calculator Card (aligned to sit cleanly beside grid & payment) */}
          <div className="lg:col-span-3 lg:pt-14">
            <div className="rounded-2xl bg-[#141417] border border-zinc-800 p-5 sm:p-6">
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono-nums text-[2rem] leading-none font-bold text-white">
                  {simTotals.eligibleCount}
                </span>
                <span className="text-xs font-medium text-zinc-300">{t.selectedItemsUnit}</span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div
                  className={`rounded-lg py-2 px-1 transition-colors ${
                    tier1Active
                      ? 'bg-amber-500/20 border border-amber-400 text-amber-300'
                      : 'bg-[#202024] border border-transparent text-zinc-400'
                  }`}
                >
                  <p className="font-mono-nums text-sm font-bold leading-none">
                    {setDiscount.tier1DiscountPercent}%
                  </p>
                  <p className="text-[9px] uppercase tracking-wider mt-0.5">OFF</p>
                  <p className="text-[10px] mt-1">
                    {setDiscount.tier1Threshold}
                    {t.tierCountUnit}
                  </p>
                </div>

                <div
                  className={`rounded-lg py-2 px-1 transition-colors ${
                    tier2Active
                      ? 'bg-amber-500/20 border border-amber-400 text-amber-300'
                      : 'bg-[#202024] border border-transparent text-zinc-400'
                  }`}
                >
                  <p className="font-mono-nums text-sm font-bold leading-none">
                    {setDiscount.tier2DiscountPercent}%
                  </p>
                  <p className="text-[9px] uppercase tracking-wider mt-0.5">OFF</p>
                  <p className="text-[10px] mt-1">
                    {setDiscount.tier2Threshold}
                    {t.tierCountRangeSep}
                    {setDiscount.tier3Threshold - 1}
                    {t.tierCountUnit}
                  </p>
                </div>

                <div
                  className={`rounded-lg py-2 px-1 transition-colors ${
                    tier3Active
                      ? 'bg-amber-500/20 border border-amber-400 text-amber-300'
                      : 'bg-[#202024] border border-transparent text-zinc-400'
                  }`}
                >
                  <p className="font-mono-nums text-sm font-bold leading-none">
                    {setDiscount.tier3DiscountPercent}%
                  </p>
                  <p className="text-[9px] uppercase tracking-wider mt-0.5">OFF</p>
                  <p className="text-[10px] mt-1">
                    {setDiscount.tier3Threshold}
                    {t.tierCountOrMore}
                  </p>
                </div>
              </div>

              <div className="mt-3 text-xs font-bold text-amber-400 min-h-[18px]">
                {simTotals.nextTierRemaining > 0 ? (
                  <span>
                    {t.addMoreForDiscount(simTotals.nextTierRemaining, simTotals.nextTierPercent)}
                  </span>
                ) : simTotals.discountPercent > 0 ? (
                  <span>{t.discountApplied(simTotals.discountPercent)}</span>
                ) : null}
              </div>

              <div className="mt-5 pt-4 border-t border-zinc-800/80 space-y-2 text-xs">
                <div className="flex items-center justify-between text-zinc-400">
                  <span>{t.listPrice}</span>
                  <span className="font-mono-nums">{formatJPY(simTotals.subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-rose-400">
                  <span>{t.discountLabel}</span>
                  <span className="font-mono-nums">
                    {simTotals.discountAmount > 0 ? `-${formatJPY(simTotals.discountAmount)}` : '—'}
                  </span>
                </div>
                <div className="flex items-baseline justify-between pt-3">
                  <span className="text-zinc-300 font-medium">{t.totalLabel}</span>
                  <span className="font-mono-nums text-[26px] leading-none font-bold text-white">
                    {formatJPY(simTotals.total)}
                  </span>
                </div>
              </div>

              <p className="mt-4 text-[10px] text-zinc-500 leading-relaxed">
                {t.simulatorNote}
              </p>

              <button
                ref={magRef}
                {...magneticProps}
                type="button"
                onClick={handleAddSelectedToCart}
                disabled={selectedIds.length === 0}
                className={`mt-4 w-full py-2.5 px-4 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  magActive && selectedIds.length > 0 ? 'magnetic-btn' : ''
                } ${
                  selectedIds.length === 0
                    ? 'bg-transparent border border-zinc-600 text-zinc-300 cursor-not-allowed'
                    : addedFeedback
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white text-zinc-950 hover:bg-zinc-200'
                }`}
              >
                {selectedIds.length === 0
                  ? t.selectItemsPrompt
                  : addedFeedback
                  ? t.addedToCartFeedback
                  : t.addSelectedSet}
              </button>

              <button
                type="button"
                onClick={onOpenCart}
                className="mt-3 w-full text-center text-xs font-semibold text-white underline underline-offset-4 hover:text-zinc-300 cursor-pointer"
              >
                {t.viewCartArrow}
              </button>
            </div>
          </div>

          {/* Right 3 columns: Secure Payment */}
          <div className="lg:col-span-3 lg:pt-8 space-y-4">
            <div>
              <div className="flex items-center gap-2 text-white">
                <Lock className="w-4 h-4 text-zinc-300" />
                <h3 className="font-display text-lg font-bold">{t.securePaymentTitle}</h3>
              </div>
              <p className="mt-1.5 text-xs text-zinc-400">{t.securePaymentSubtitle}</p>
              <div className="mt-3 flex items-center gap-2.5 text-xs text-zinc-400">
                <span>Powered by</span>
                <span className="font-display font-bold text-white text-base tracking-tight">
                  stripe
                </span>
                <span className="text-zinc-700">|</span>
                <span className="font-display font-bold italic text-white text-sm">P</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="h-14 rounded-xl bg-[#151518] border border-zinc-800/90 flex items-center justify-center">
                <span className="px-3 py-1 rounded bg-[#1A1F71] text-white font-display font-bold italic text-sm tracking-wider">
                  VISA
                </span>
              </div>
              <div className="h-14 rounded-xl bg-[#151518] border border-zinc-800/90 flex flex-col items-center justify-center">
                <div className="flex items-center -space-x-2">
                  <span className="w-5 h-5 rounded-full bg-[#EB001B] inline-block" />
                  <span className="w-5 h-5 rounded-full bg-[#F79E1B]/90 inline-block" />
                </div>
                <span className="text-[9px] text-zinc-300 mt-0.5">mastercard.</span>
              </div>
              <div className="h-14 rounded-xl bg-[#151518] border border-zinc-800/90 flex items-center justify-center">
                <span className="px-2 py-1 rounded bg-[#006FCF] text-white font-bold text-[10px] leading-tight text-center">
                  AMERICAN
                  <br />
                  EXPRESS
                </span>
              </div>
              <div className="h-14 rounded-xl bg-[#151518] border border-zinc-800/90 flex items-center justify-center">
                <div className="flex rounded overflow-hidden text-white font-bold text-xs">
                  <span className="px-1.5 py-1.5 bg-[#0E4C96]">J</span>
                  <span className="px-1.5 py-1.5 bg-[#C8102E]">C</span>
                  <span className="px-1.5 py-1.5 bg-[#007A33]">B</span>
                </div>
              </div>
              <div className="h-14 rounded-xl bg-[#151518] border border-zinc-800/90 flex items-center justify-center">
                <div className="w-12 h-8 rounded bg-[#0079BE] flex items-center justify-center">
                  <span className="w-5 h-5 rounded-full border-2 border-white text-white font-bold text-[10px] flex items-center justify-center">
                    D
                  </span>
                </div>
              </div>
              <div className="h-14 rounded-xl bg-[#151518] border border-zinc-800/90 flex items-center justify-center">
                <span className="px-2.5 py-1 rounded bg-zinc-200 text-zinc-950 font-bold text-[10px] tracking-wider border-b-2 border-orange-500">
                  DISCOVER
                </span>
              </div>
              {(paymentMethods?.bankTransfer ?? true) && (
                <div className="h-10 rounded-xl bg-[#151518] border border-zinc-800/90 flex items-center justify-center gap-1.5 text-[10px] text-zinc-300 font-medium px-2">
                  <Landmark className="w-3 h-3 text-rose-400 shrink-0" />
                  <span className="whitespace-nowrap truncate">{t.bankTransferLabel}</span>
                </div>
              )}
              {(paymentMethods?.paypal ?? true) && (
                <div className="h-10 rounded-xl bg-[#151518] border border-zinc-800/90 flex items-center justify-center gap-1.5 text-[10px] text-zinc-300 font-medium px-2">
                  <span className="font-display font-bold italic text-white text-xs">P</span>
                  <span className="whitespace-nowrap truncate">{t.paypalLabel}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
