import { BoxStyleConfig } from '../types/shop';
import { ResilientImage } from './ResilientImage';

interface SoftwareBox3DProps {
  title: string;
  imageUrl: string;
  use3DBox: boolean;
  boxStyle: BoxStyleConfig;
  compact?: boolean;
}

export function SoftwareBadgeMark({ type }: { type: BoxStyleConfig['softwareBadge'] }) {
  if (type === 'resolve') {
    return (
      <span
        className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-zinc-100 dark:bg-zinc-800/80"
        title="DaVinci Resolve対応"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
          <circle cx="12" cy="7.4" r="3.3" fill="#EF4444" />
          <circle cx="7.9" cy="14.7" r="3.3" fill="#22C55E" />
          <circle cx="16.1" cy="14.7" r="3.3" fill="#3B82F6" />
        </svg>
      </span>
    );
  }
  if (type === 'lightroom') {
    return (
      <span
        className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#001E36] text-[#31A8FF] text-[11px] font-bold tracking-tight"
        title="Lightroom対応"
      >
        Lr
      </span>
    );
  }
  if (type === 'camera') {
    return (
      <span
        className="inline-flex items-center justify-center px-1.5 h-6 rounded-md bg-zinc-900 dark:bg-zinc-800 text-white text-[10px] font-mono-nums font-semibold tracking-wider"
        title="LUT / Log対応"
      >
        LUT
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center justify-center px-1.5 h-6 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-[10px] font-mono-nums font-semibold"
      title="Digital Pack"
    >
      PACK
    </span>
  );
}

export function SoftwareBox3D({
  title,
  imageUrl,
  use3DBox,
  boxStyle,
  compact = false,
}: SoftwareBox3DProps) {
  if (!use3DBox) {
    return (
      <div className="w-full h-full overflow-hidden rounded-lg">
        <ResilientImage
          src={imageUrl}
          alt={title}
          fallbackTitle={title}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const isLightText = boxStyle.textColor === 'light';

  return (
    <div
      className="relative flex items-center justify-center w-full h-full select-none"
      style={{ perspective: '760px' }}
    >
      {/* Natural soft desk shadow */}
      <div
        className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-24 h-3.5 rounded-full bg-black/22 blur-md pointer-events-none"
        aria-hidden="true"
      />

      {/* 3D Software Package */}
      <div
        className={`relative transition-transform duration-200 ease-out group-hover:-translate-y-1 ${
          compact ? 'w-[92px] h-[126px]' : 'w-[122px] h-[168px]'
        }`}
        style={{
          transformStyle: 'preserve-3d',
          transform: 'rotateY(var(--box-ry, -24deg)) rotateX(var(--box-rx, 3deg))',
        }}
      >
        {/* Left Spine */}
        <div
          className="absolute top-0 bottom-0 left-0 origin-left"
          style={{
            width: compact ? '20px' : '26px',
            background: `linear-gradient(180deg, ${boxStyle.spineColor} 0%, ${boxStyle.bgTo} 100%)`,
            transform: 'rotateY(-90deg) translateX(-100%)',
            filter: 'brightness(0.78)',
            borderRadius: '2px 0 0 2px',
          }}
        />

        {/* Front Artwork Face */}
        <div
          className="relative w-full h-full rounded-r-[4px] rounded-l-[1px] overflow-hidden shadow-[8px_14px_24px_rgba(0,0,0,0.22)] flex flex-col justify-between p-3"
          style={{
            background: `linear-gradient(155deg, ${boxStyle.bgFrom} 0%, ${boxStyle.bgTo} 100%)`,
          }}
        >
          {/* Rich underlying artwork photo */}
          {imageUrl && (
            <img
              src={imageUrl}
              alt=""
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-45 pointer-events-none"
            />
          )}

          {/* Readability scrim */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: isLightText
                ? `linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.25) 45%, rgba(0,0,0,0.72) 100%)`
                : `linear-gradient(180deg, rgba(255,255,255,0.65) 0%, rgba(255,255,255,0.35) 50%, rgba(255,255,255,0.82) 100%)`,
            }}
            aria-hidden="true"
          />

          {/* Subtle paper/plastic edge specular highlight */}
          <div
            className="absolute inset-y-0 left-0 w-[2px] bg-white/30 pointer-events-none"
            aria-hidden="true"
          />

          {/* Top small label */}
          <div className="relative z-10">
            <span
              className={`block text-[7.5px] font-semibold tracking-[0.06em] uppercase truncate ${
                isLightText ? 'text-white/80' : 'text-zinc-800/80'
              }`}
            >
              {boxStyle.badgeLabel}
            </span>
          </div>

          {/* Center-bottom bold title */}
          <div className="relative z-10 mt-auto pt-4">
            <p
              className={`font-display font-bold leading-[1.15] tracking-tight [text-wrap:balance] ${
                compact ? 'text-[11px]' : 'text-[14px]'
              } ${isLightText ? 'text-white drop-shadow-xs' : 'text-zinc-950'}`}
            >
              {title}
            </p>
            <div
              className="mt-2 h-[2px] w-6 rounded-full"
              style={{ backgroundColor: boxStyle.spineColor }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
