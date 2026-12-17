import { useState } from 'react';
import { Check, Download, FileArchive, SlidersHorizontal, X } from 'lucide-react';
import { localizeProduct } from '../i18n/contentTranslations';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { AccentColorKey, DigitalProduct, Language } from '../types/shop';
import { ACCENT_TOKENS, formatJPY } from '../utils/theme';
import { ResilientImage } from './ResilientImage';
import { SoftwareBadgeMark, SoftwareBox3D } from './SoftwareBox3D';

interface ProductDetailModalProps {
  product: DigitalProduct | null;
  lang: Language;
  accentColor: AccentColorKey;
  isInCart: boolean;
  isPurchased: boolean;
  onClose: () => void;
  onAddToCart: (productId: string) => void;
  onBuyNow: (productId: string) => void;
  onDownload: (product: DigitalProduct) => void;
}

export function ProductDetailModal({
  product,
  lang,
  accentColor,
  isInCart,
  isPurchased,
  onClose,
  onAddToCart,
  onBuyNow,
  onDownload,
}: ProductDetailModalProps) {
  const [splitPercent, setSplitPercent] = useState(55);
  const [downloading, setDownloading] = useState(false);

  if (!product) return null;

  const t = UI_TRANSLATIONS[lang];
  const localized = localizeProduct(product, lang);
  const accent = ACCENT_TOKENS[accentColor] ?? ACCENT_TOKENS.crimson;

  const handleDownloadClick = async () => {
    setDownloading(true);
    try {
      await onDownload(product);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#141418] text-zinc-900 dark:text-zinc-100 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-zinc-100 dark:bg-zinc-800/90 text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left: 3D Package / Interactive LUT Preview */}
          <div className="lg:col-span-6 bg-[#F6F6F8] dark:bg-zinc-900 flex flex-col justify-between p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-zinc-800">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200/70 dark:border-zinc-800 flex items-center justify-center p-4">
              {localized.supportsLutPreview ? (
                <>
                  <ResilientImage
                    src={localized.imageUrl}
                    alt={`${localized.title} LUT After`}
                    fallbackTitle={localized.title}
                    className="w-full h-full object-cover rounded-lg"
                    style={{
                      filter: localized.lutFilterCss || 'contrast(1.15) saturate(1.2)',
                    }}
                  />
                  <div
                    className="absolute inset-4 overflow-hidden rounded-lg"
                    style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
                  >
                    <ResilientImage
                      src={localized.imageUrl}
                      alt={`${localized.title} Before`}
                      fallbackTitle={localized.title}
                      className="w-full h-full object-cover"
                      style={{
                        filter: 'contrast(0.76) saturate(0.55) brightness(1.04)',
                      }}
                    />
                  </div>
                  <div
                    className="absolute top-4 bottom-4 w-0.5 bg-white shadow-md pointer-events-none"
                    style={{ left: `calc(${splitPercent}% * 0.92 + 4%)` }}
                  />
                  <div className="absolute bottom-6 left-6 text-[10px] font-mono-nums tracking-wider text-white bg-black/70 px-2 py-0.5 rounded">
                    LOG (BEFORE)
                  </div>
                  <div className="absolute bottom-6 right-6 text-[10px] font-mono-nums tracking-wider text-white bg-black/70 px-2 py-0.5 rounded">
                    LUT (AFTER)
                  </div>
                </>
              ) : (
                <SoftwareBox3D
                  title={localized.title}
                  imageUrl={localized.imageUrl}
                  use3DBox={localized.use3DBox}
                  boxStyle={localized.boxStyle}
                />
              )}
            </div>

            {localized.supportsLutPreview && (
              <div className="mt-4 flex items-center gap-3">
                <SlidersHorizontal className="w-4 h-4 text-zinc-500 shrink-0" />
                <label
                  htmlFor="lut-compare-slider"
                  className="text-xs font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap"
                >
                  {t.lutSliderLabel}
                </label>
                <input
                  id="lut-compare-slider"
                  type="range"
                  min={5}
                  max={95}
                  value={splitPercent}
                  onChange={(e) => setSplitPercent(Number(e.target.value))}
                  className="w-full accent-zinc-900 dark:accent-white cursor-pointer"
                />
                <span className="font-mono-nums text-xs text-zinc-500 w-9 text-right">
                  {splitPercent}%
                </span>
              </div>
            )}

            <div className="mt-6 pt-5 border-t border-zinc-200 dark:border-zinc-800">
              <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-3">
                {t.includedFilesHeading}
              </p>
              <ul className="space-y-1.5 text-xs font-mono-nums text-zinc-600 dark:text-zinc-400">
                {localized.includedFiles.map((file, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <FileArchive className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    <span className="truncate">{file}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <SoftwareBadgeMark type={localized.boxStyle.softwareBadge} />
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  <span>{localized.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t.instantDownload}</span>
                  {localized.excludeFromSetDiscount && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{t.bundleExcluded}</span>
                    </>
                  )}
                </div>
              </div>

              <h2
                id="pdp-title"
                className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-white leading-snug"
              >
                {localized.title}
              </h2>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {localized.subtitle}
              </p>

              <div className="mt-5 flex items-baseline gap-3">
                <span className="font-mono-nums text-2xl font-bold text-zinc-950 dark:text-white">
                  {formatJPY(localized.price)}
                </span>
                {localized.compareAtPrice && localized.compareAtPrice > localized.price && (
                  <span className="font-mono-nums text-sm text-zinc-400 line-through">
                    {formatJPY(localized.compareAtPrice)}
                  </span>
                )}
                <span className="text-xs text-zinc-500">{t.taxInclDigitalOnly}</span>
              </div>

              <div className="mt-6 pt-5 border-t border-zinc-200 dark:border-zinc-800 space-y-3 text-sm">
                <div>
                  <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                    {t.compatibilityLabel}
                  </span>
                  <span className="text-zinc-800 dark:text-zinc-200 font-medium">
                    {localized.compatibility}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                      {t.fileFormatLabel}
                    </span>
                    <span className="font-mono-nums text-xs text-zinc-800 dark:text-zinc-200">
                      {localized.fileFormat}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                      {t.fileSizeLabel}
                    </span>
                    <span className="font-mono-nums text-xs text-zinc-800 dark:text-zinc-200">
                      {localized.fileSize}
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-5 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {localized.description}
              </p>
            </div>

            <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
              {isPurchased ? (
                <button
                  type="button"
                  onClick={handleDownloadClick}
                  disabled={downloading}
                  className={`w-full py-3 px-4 rounded-full text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${accent.solidBtn}`}
                >
                  <Download className="w-4 h-4" />
                  <span>{downloading ? t.generatingPackage : t.downloadZipPurchased}</span>
                </button>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onAddToCart(localized.id)}
                    className={`w-full py-3 px-4 rounded-full text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      isInCart
                        ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
                        : 'border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {isInCart ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>{t.addedToCart}</span>
                      </>
                    ) : (
                      <span>{t.addToCartWithPrice(formatJPY(localized.price))}</span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onBuyNow(localized.id)}
                    className={`w-full py-3 px-4 rounded-full text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-opacity hover:opacity-90 cursor-pointer ${accent.solidBtn}`}
                  >
                    <span>{t.buyNowBtn}</span>
                  </button>
                </div>
              )}
              <p className="text-xs text-zinc-500 dark:text-zinc-400 text-center">
                {t.inSiteInstantNote}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
