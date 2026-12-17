import { Download } from 'lucide-react';
import { useTiltPointer } from '../hooks/usePointerMotion';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { CardRadiusStyle, DigitalProduct, Language, MouseAnimationConfig } from '../types/shop';
import { formatJPY } from '../utils/theme';
import { SoftwareBadgeMark, SoftwareBox3D } from './SoftwareBox3D';

interface InteractiveProductCardProps {
  product: DigitalProduct;
  lang: Language;
  purchased: boolean;
  mouseAnimations: MouseAnimationConfig;
  cardRadius: CardRadiusStyle;
  onSelect: (id: string) => void;
  onDownload: (product: DigitalProduct) => void;
}

const RADIUS_CLASS: Record<CardRadiusStyle, string> = {
  rounded: 'rounded-2xl',
  sharp: 'rounded-md',
  soft: 'rounded-3xl',
};

export function InteractiveProductCard({
  product,
  lang,
  purchased,
  mouseAnimations,
  cardRadius,
  onSelect,
  onDownload,
}: InteractiveProductCardProps) {
  const t = UI_TRANSLATIONS[lang];
  const { ref, isActive, pointerProps } = useTiltPointer<HTMLElement>(mouseAnimations);
  const radiusClass = RADIUS_CLASS[cardRadius] ?? 'rounded-2xl';

  return (
    <article
      ref={ref}
      {...pointerProps}
      className={`group relative overflow-hidden snap-start shrink-0 w-[200px] sm:w-[214px] ${radiusClass} bg-white dark:bg-[#141418] border border-zinc-200/90 dark:border-zinc-800 p-4 flex flex-col justify-between hover:shadow-md ${
        isActive ? 'pointer-tilt-card' : 'transition-all duration-200 hover:-translate-y-0.5'
      }`}
    >
      {isActive && (
        <div
          className="pointer-glare-layer pointer-events-none absolute inset-0 z-10"
          aria-hidden="true"
        />
      )}

      <div className="relative z-20 flex items-center justify-between">
        <SoftwareBadgeMark type={product.boxStyle.softwareBadge} />
        {purchased && (
          <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
            {t.purchasedBadge}
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={() => onSelect(product.id)}
        className="relative z-20 my-3 h-[176px] w-full flex items-center justify-center cursor-pointer"
      >
        <SoftwareBox3D
          title={product.title}
          imageUrl={product.imageUrl}
          use3DBox={product.use3DBox}
          boxStyle={product.boxStyle}
        />
      </button>

      <div className="relative z-20">
        <h4 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 leading-snug line-clamp-2 min-h-[36px]">
          <button
            type="button"
            onClick={() => onSelect(product.id)}
            className="text-left hover:underline cursor-pointer"
          >
            {product.title}
          </button>
        </h4>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <span className="font-mono-nums text-xs font-semibold text-zinc-600 dark:text-zinc-400">
            {formatJPY(product.price)}{' '}
            <span className="text-[10px] font-normal">{t.taxIncluded}</span>
          </span>
          {purchased && (
            <button
              type="button"
              onClick={() => onDownload(product)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              <Download className="w-3 h-3" />
              <span>{t.dlShort}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
