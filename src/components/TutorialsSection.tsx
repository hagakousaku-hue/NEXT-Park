import { useMemo, useState } from 'react';
import { ArrowRight, Pause, Play, X } from 'lucide-react';
import { useTiltPointer } from '../hooks/usePointerMotion';
import { localizeSettings, localizeTutorial } from '../i18n/contentTranslations';
import { UI_TRANSLATIONS } from '../i18n/translations';
import { Language, SiteSettings, TutorialItem } from '../types/shop';

interface TutorialsSectionProps {
  settings: SiteSettings;
  tutorials: TutorialItem[];
  lang: Language;
}

export function TutorialsSection({ settings, tutorials, lang }: TutorialsSectionProps) {
  const { ref: playerRef, isActive: tiltActive, pointerProps } =
    useTiltPointer<HTMLDivElement>(settings.mouseAnimations);
  const t = UI_TRANSLATIONS[lang];
  const localizedSettings = useMemo(() => localizeSettings(settings, lang), [settings, lang]);
  const localizedTutorials = useMemo(
    () => tutorials.map((item) => localizeTutorial(item, lang)),
    [tutorials, lang]
  );

  const videoItems = localizedTutorials.filter((tItem) => tItem.type === 'video');
  const blogItems = localizedTutorials.filter((tItem) => tItem.type === 'blog');

  const [activeId, setActiveId] = useState<string>(
    videoItems[0]?.id || localizedTutorials[0]?.id || ''
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [readerItemId, setReaderItemId] = useState<string | null>(null);
  const [showAllModal, setShowAllModal] = useState(false);

  const activeTutorial =
    localizedTutorials.find((item) => item.id === activeId) || videoItems[0] || localizedTutorials[0];
  const readerItem = readerItemId
    ? localizedTutorials.find((item) => item.id === readerItemId) || null
    : null;

  const activeIndex = Math.max(
    0,
    localizedTutorials.findIndex((item) => item.id === activeTutorial?.id)
  );
  const playheadPercent =
    tutorials.length > 0
      ? Math.min(92, Math.max(10, ((activeIndex + 0.5) / tutorials.length) * 100))
      : 50;

  return (
    <section
      id="tutorials"
      className="py-16 lg:py-24 bg-white dark:bg-[#0D0D10] text-zinc-900 dark:text-zinc-100"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Studio Window Video Player & Timeline */}
          <div className="lg:col-span-6">
            <div
              ref={playerRef}
              {...pointerProps}
              className={`rounded-2xl overflow-hidden bg-[#141417] border border-zinc-800 shadow-2xl text-white relative ${
                tiltActive ? 'pointer-tilt-card' : ''
              }`}
            >
              {tiltActive && (
                <div
                  className="pointer-glare-layer pointer-events-none absolute inset-0 z-30"
                  aria-hidden="true"
                />
              )}
              <div className="px-4 py-2.5 bg-[#1C1C21] border-b border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
                </div>
                <span className="text-[11px] font-medium text-zinc-400">
                  {settings.brandName} — Tutorials
                </span>
                <span className="w-10" />
              </div>

              {activeTutorial && (
                <div
                  className="relative aspect-[16/10] p-6 flex flex-col justify-between overflow-hidden"
                  style={{
                    background: `linear-gradient(145deg, ${activeTutorial.accentFrom} 0%, ${activeTutorial.accentTo} 100%)`,
                  }}
                >
                  <img
                    src="/src/assets/images/hero_cinema_studio_1797496070987.jpg"
                    alt=""
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-luminosity pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/45 pointer-events-none" />

                  <div className="relative z-10 flex items-center justify-between text-xs">
                    <span className="px-2.5 py-1 rounded bg-black/55 text-zinc-100 font-medium">
                      {activeTutorial.productLabel}
                    </span>
                    <span className="font-display font-bold text-white/90">
                      {settings.brandName}
                    </span>
                  </div>

                  <div className="relative z-10 my-auto flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-white/80 mb-1">
                        {activeTutorial.productLabel}
                      </p>
                      <h3 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white">
                        Tutorial
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-white/85">
                        {lang === 'en'
                          ? 'Usage & Installation Guide'
                          : lang === 'zh'
                          ? '安装与使用指南'
                          : '使い方・インストールガイド'}{' '}
                        · {activeTutorial.software}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      aria-label={isPlaying ? 'Pause' : 'Play'}
                      className="w-14 h-14 rounded-full bg-white text-zinc-950 flex items-center justify-center shadow-xl hover:scale-105 transition-transform shrink-0 cursor-pointer"
                    >
                      {isPlaying ? (
                        <Pause className="w-5 h-5 fill-current" />
                      ) : (
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      )}
                    </button>
                  </div>

                  <div className="relative z-10 flex items-center justify-between text-[11px] text-white/75">
                    <span>{activeTutorial.title}</span>
                    <button
                      type="button"
                      onClick={() => setReaderItemId(activeTutorial.id)}
                      className="underline hover:text-white cursor-pointer"
                    >
                      {t.readFullGuide}
                    </button>
                  </div>
                </div>
              )}

              {/* Timeline */}
              <div className="bg-[#111114] border-t border-zinc-800 px-4 py-3">
                <div className="flex justify-between text-[9px] font-mono-nums text-zinc-500 mb-1.5 pl-6">
                  <span>00:00:00</span>
                  <span>00:01:00</span>
                  <span>00:02:00</span>
                  <span>00:03:00</span>
                  <span>00:04:00</span>
                  <span>00:05:00</span>
                </div>

                <div className="relative">
                  <div
                    className="absolute -top-1 bottom-0 w-0.5 bg-[#E11D48] z-20 pointer-events-none transition-all duration-300"
                    style={{ left: `calc(${playheadPercent}% + 12px)` }}
                  >
                    <span className="block -ml-[4px] -mt-1 w-2.5 h-2.5 bg-[#E11D48] rotate-45" />
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono-nums text-zinc-500 w-4">V1</span>
                    <div className="flex-1 grid grid-cols-5 gap-1">
                      {localizedTutorials.slice(0, 5).map((item) => {
                        const selected = item.id === activeTutorial?.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setActiveId(item.id);
                              setIsPlaying(true);
                            }}
                            className={`h-9 rounded px-1.5 text-left flex flex-col justify-end overflow-hidden transition-all cursor-pointer border ${
                              selected
                                ? 'border-white'
                                : 'border-zinc-700/70 opacity-75 hover:opacity-100'
                            }`}
                            style={{
                              background: `linear-gradient(135deg, ${item.accentFrom}, ${item.accentTo})`,
                            }}
                          >
                            <span className="text-[8px] font-semibold text-white truncate">
                              {item.productLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-[10px] font-mono-nums text-zinc-500 w-4">A1</span>
                    <div className="flex-1 h-4 rounded bg-emerald-950/60 border border-emerald-800/40 flex items-center gap-[2px] px-1 overflow-hidden">
                      {Array.from({ length: 48 }).map((_, idx) => (
                        <span
                          key={idx}
                          className="flex-1 bg-emerald-500/70 rounded-xs"
                          style={{ height: `${25 + ((idx * 17) % 65)}%` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Video & Blog Lists */}
          <div className="lg:col-span-6">
            <p className="text-[11px] font-bold tracking-[0.12em] text-[#E11D48] uppercase mb-2">
              {localizedSettings.tutorialsEyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
              {localizedSettings.tutorialsHeading}
            </h2>
            <p className="mt-2.5 text-sm text-zinc-600 dark:text-zinc-400">
              {localizedSettings.tutorialsSubtitle}
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 pb-2.5 border-b border-zinc-200 dark:border-zinc-800">
                  {t.videoLabel}
                </h3>
                <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800">
                  {videoItems.slice(0, 3).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveId(item.id);
                        setIsPlaying(true);
                      }}
                      className="w-full py-3.5 flex items-center gap-3 text-left group cursor-pointer"
                    >
                      <div
                        className="w-16 h-10 rounded-md shrink-0 flex items-center justify-center text-[9px] font-bold text-white border border-black/10"
                        style={{
                          background: `linear-gradient(135deg, ${item.accentFrom}, ${item.accentTo})`,
                        }}
                      >
                        Tutorial
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate group-hover:underline">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                          {item.subtitle}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 pb-2.5 border-b border-zinc-200 dark:border-zinc-800">
                  {t.blogLabel}
                </h3>
                <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800">
                  {blogItems.slice(0, 3).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setReaderItemId(item.id)}
                      className="w-full py-3.5 flex items-center gap-3 text-left group cursor-pointer"
                    >
                      <div
                        className="w-16 h-10 rounded-md shrink-0 flex items-center justify-center text-[9px] font-bold text-white border border-black/10"
                        style={{
                          background: `linear-gradient(135deg, ${item.accentFrom}, ${item.accentTo})`,
                        }}
                      >
                        {item.software}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 line-clamp-2 group-hover:underline leading-snug">
                          {item.title}
                        </p>
                        {item.date && (
                          <p className="text-[10px] font-mono-nums text-zinc-500 dark:text-zinc-400 mt-0.5">
                            {item.date}
                          </p>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowAllModal(true)}
              className="mt-6 inline-flex items-center gap-4 px-7 py-2.5 rounded-full bg-zinc-400/90 hover:bg-zinc-600 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>{t.showAll}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {readerItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setReaderItemId(null)}
        >
          <div
            className="w-full max-w-xl bg-white dark:bg-[#141418] text-zinc-900 dark:text-zinc-100 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setReaderItemId(null)}
              aria-label={t.close}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <p className="text-xs font-semibold text-[#E11D48]">
              {readerItem.type === 'video' ? 'VIDEO TUTORIAL' : 'BLOG GUIDE'} · {readerItem.software}
            </p>
            <h3 className="mt-2 font-display text-xl font-bold">{readerItem.title}</h3>
            {readerItem.date && (
              <p className="mt-1 text-xs font-mono-nums text-zinc-500">{readerItem.date}</p>
            )}
            <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
              {readerItem.content}
            </p>
          </div>
        </div>
      )}

      {showAllModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowAllModal(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-white dark:bg-[#141418] text-zinc-900 dark:text-zinc-100 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowAllModal(false)}
              aria-label={t.close}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-display text-xl font-bold mb-4">{t.allTutorialsTitle}</h3>
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {localizedTutorials.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setShowAllModal(false);
                    setReaderItemId(item.id);
                  }}
                  className="w-full py-4 text-left hover:bg-zinc-50 dark:hover:bg-zinc-900/50 px-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2 text-xs text-zinc-500">
                    <span className="font-semibold text-[#E11D48] uppercase">{item.type}</span>
                    <span>·</span>
                    <span>{item.software}</span>
                    {item.date && (
                      <>
                        <span>·</span>
                        <span className="font-mono-nums">{item.date}</span>
                      </>
                    )}
                  </div>
                  <p className="mt-1 text-sm font-bold">{item.title}</p>
                  <p className="mt-1 text-xs text-zinc-500 line-clamp-2">{item.content}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
