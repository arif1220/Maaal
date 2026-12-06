import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Compass,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import type { CmsContent, Language, PageRoute } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { PWAInstallButton } from './PWAInstallButton';
import { ResilientImage } from './ResilientImage';
import { Tilt3DCard } from './Tilt3DCard';

interface Hero3DStageProps {
  cms: CmsContent;
  lang: Language;
  onNavigate: (route: PageRoute) => void;
}

type WingKey = 'couture' | 'primemart' | 'joyland';
type SlideDirection = 'right' | 'up' | 'left' | 'down';

const WING_ORDER: WingKey[] = ['couture', 'primemart', 'joyland'];
const DIRECTION_CYCLE: SlideDirection[] = ['right', 'up', 'left', 'down'];

const SLIDE_ANIMATION_CLASS: Record<SlideDirection, string> = {
  right: 'mq-slide-right',
  left: 'mq-slide-left',
  up: 'mq-slide-up',
  down: 'mq-slide-down',
};

export function Hero3DStage({ cms, lang, onNavigate }: Hero3DStageProps) {
  const t = TRANSLATIONS[lang];
  const [slide, setSlide] = useState<{ idx: number; dirStep: number; dir: SlideDirection }>({
    idx: 0,
    dirStep: 0,
    dir: 'right',
  });
  const [paused, setPaused] = useState(false);

  const activeIdx = slide.idx;
  const slideDir = slide.dir;
  const activeWing = WING_ORDER[activeIdx];

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setSlide((prev) => {
        const nextDirStep = (prev.dirStep + 1) % DIRECTION_CYCLE.length;
        return {
          idx: (prev.idx + 1) % WING_ORDER.length,
          dirStep: nextDirStep,
          dir: DIRECTION_CYCLE[nextDirStep],
        };
      });
    }, 2800);
    return () => window.clearInterval(timer);
  }, [paused]);

  const wingMeta: Record<
    WingKey,
    { title: string; subtitle: string; route: PageRoute; image: string; fit: 'contain' | 'cover' }
  > = {
    couture: {
      title: lang === 'ur' ? 'رواج لگژری کوٹیور' : 'Riwaj Flagship Couture',
      subtitle: '1st Floor · Bridal, Men’s Sherwanis, Kids & Fine Accessories',
      route: 'womens',
      image: cms.sliders[0]?.image || '/assets/aistudio/A_0bca34d9.png',
      fit: 'contain',
    },
    primemart: {
      title: lang === 'ur' ? 'پرائم مارٹ سپر مارکیٹ' : 'Prime Mart Hypermarket',
      subtitle: 'Ground Floor · Curated Daily Groceries & Household Essentials',
      route: 'prime-mart',
      image: cms.heroBannerImage,
      fit: 'cover',
    },
    joyland: {
      title: lang === 'ur' ? 'جوائے لینڈ فیملی پارک' : 'Joyland Indoor Family Park',
      subtitle: `3rd Floor · Carousel, VR Arena & Rides from Rs. ${cms.joylandTicketPrice}`,
      route: 'joyland',
      image: cms.joylandBannerImage || '/assets/aistudio/U_1b6032ff.png',
      fit: 'contain',
    },
  };

  const triggerSlide = (delta: number, direction: SlideDirection) => {
    setSlide((prev) => ({
      idx: (prev.idx + delta + WING_ORDER.length) % WING_ORDER.length,
      dirStep: DIRECTION_CYCLE.indexOf(direction),
      dir: direction,
    }));
  };

  const selectSlide = (idx: number) => {
    const dirStep = idx % DIRECTION_CYCLE.length;
    setSlide({
      idx,
      dirStep,
      dir: DIRECTION_CYCLE[dirStep],
    });
  };

  return (
    <section className="relative overflow-hidden border-b border-[#E6DFD3] bg-gradient-to-br from-[#FFFFFF] via-[#FAF8F4] to-[#F3EFE7] text-[#1F1A17]">
      {/* Sunlit champagne ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_20%,rgba(184,139,56,0.14),transparent_48%),radial-gradient(circle_at_12%_82%,rgba(122,28,51,0.07),transparent_50%)]"
      />

      <div className="relative mx-auto grid max-w-7xl items-stretch gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-14">
        {/* Left Editorial Column */}
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="font-royal text-[11px] font-semibold uppercase tracking-[0.24em] text-[#7A1C33]">
            {t.brandBy} · Main Lari Adda, Qadirabad
          </p>
          <h1 className="font-display mt-3 text-4xl font-semibold leading-[1.06] text-[#1F1A17] sm:text-5xl lg:text-[3.65rem]">
            {(() => {
              const titleText = lang === 'ur' ? cms.heroTitleUr : cms.heroTitle;
              const match = lang !== 'ur' ? /^(.*?)\s+(by\s+riwaj)$/i.exec(titleText) : null;
              if (match) {
                return (
                  <>
                    <span>{match[1]}</span>
                    <span className="font-editorial-italic mt-1 block font-medium text-[#7A1C33]">
                      {match[2]}
                    </span>
                  </>
                );
              }
              return titleText;
            })()}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#645A52]">
            {lang === 'ur' ? cms.heroSubtitleUr : cms.heroSubtitle}
          </p>

          {/* Primary Single Dominant CTA + Secondary Route + App Install */}
          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('shop-all')}
              className="inline-flex h-12 shrink-0 items-center gap-2 whitespace-nowrap bg-[#7A1C33] px-6 text-sm font-semibold tracking-wide text-white shadow-[0_12px_28px_-8px_rgba(122,28,51,0.35)] transition hover:bg-[#92243F]"
            >
              <span>{t.shopNow}</span>
              <ArrowRight className="h-4 w-4 text-[#F5ECD7]" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('joyland')}
              className="inline-flex h-12 shrink-0 items-center gap-2 whitespace-nowrap border border-[#D8CEBE] bg-white px-4 text-sm font-semibold text-[#1F1A17] transition hover:border-[#7A1C33] hover:text-[#7A1C33]"
            >
              <Sparkles className="h-4 w-4 text-[#B88B38]" />
              <span>{t.visitJoyland}</span>
            </button>
            <PWAInstallButton variant="light" lang={lang} />
          </div>

          {/* 3D Architectural Wing Slide Selector */}
          <div className="mt-9 border-t border-[#E6DFD3] pt-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#645A52]">
                Interactive Mall Wings · Live Showcase
              </p>
              <span className="font-mono-tabular shrink-0 whitespace-nowrap text-[11px] font-semibold text-[#7A1C33]">
                0{activeIdx + 1} / 0{WING_ORDER.length}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {WING_ORDER.map((wing, idx) => (
                <button
                  key={wing}
                  type="button"
                  onClick={() => selectSlide(idx)}
                  className={`border px-3 py-2.5 text-left text-xs transition ${
                    activeWing === wing
                      ? 'border-[#7A1C33] bg-[#7A1C33] text-white shadow-sm'
                      : 'border-[#E6DFD3] bg-white text-[#1F1A17] hover:border-[#B88B38]'
                  }`}
                >
                  <span className="block font-semibold">
                    {wing === 'couture' ? 'Riwaj Fashion' : wing === 'primemart' ? 'Prime Mart' : 'Joyland Park'}
                  </span>
                  <span className={`mt-0.5 block text-[11px] ${activeWing === wing ? 'text-[#F5ECD7]' : 'text-[#645A52]'}`}>
                    {wing === 'couture' ? '1st Floor' : wing === 'primemart' ? 'Ground Floor' : '3rd Floor'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right 3D Layered Perspective Multi-Directional Slide Showcase */}
        <div className="flex items-stretch lg:col-span-6">
          <Tilt3DCard maxTilt={4} className="relative w-full">
            <div className="luxury-light-3d-shadow flex h-full min-h-[430px] flex-col overflow-hidden border border-[#D8CEBE] bg-white lg:min-h-[480px]">
              {/* Dedicated Light Stage Bar for 4-Way Directional Controls (Unobstructed Artwork) */}
              <div className="flex items-center justify-between gap-2 border-b border-[#E6DFD3] bg-[#FAF8F4] px-3.5 py-2 sm:px-4">
                <span className="font-royal text-[11px] font-bold uppercase tracking-[0.16em] text-[#7A1C33]">
                  {activeWing === 'couture' ? '1st Floor · Couture' : activeWing === 'primemart' ? 'Ground Floor · Mart' : '3rd Floor · Joyland'}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={paused ? 'Play hero slides' : 'Pause hero slides'}
                    className="flex h-7 w-7 items-center justify-center border border-[#E6DFD3] bg-white text-[#1F1A17] transition hover:border-[#7A1C33] hover:text-[#7A1C33]"
                  >
                    {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerSlide(-1, 'left')}
                    aria-label="Slide left"
                    className="flex h-7 w-7 items-center justify-center border border-[#E6DFD3] bg-white text-[#1F1A17] transition hover:border-[#7A1C33] hover:bg-[#7A1C33] hover:text-white"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerSlide(1, 'up')}
                    aria-label="Slide up"
                    className="flex h-7 w-7 items-center justify-center border border-[#E6DFD3] bg-white text-[#1F1A17] transition hover:border-[#7A1C33] hover:bg-[#7A1C33] hover:text-white"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerSlide(-1, 'down')}
                    aria-label="Slide down"
                    className="flex h-7 w-7 items-center justify-center border border-[#E6DFD3] bg-white text-[#1F1A17] transition hover:border-[#7A1C33] hover:bg-[#7A1C33] hover:text-white"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerSlide(1, 'right')}
                    aria-label="Slide right"
                    className="flex h-7 w-7 items-center justify-center border border-[#E6DFD3] bg-white text-[#1F1A17] transition hover:border-[#7A1C33] hover:bg-[#7A1C33] hover:text-white"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="relative flex-1 overflow-hidden">
                <div
                  key={`${activeWing}-${slideDir}-${activeIdx}`}
                  className={`h-full w-full ${SLIDE_ANIMATION_CLASS[slideDir]}`}
                >
                  <ResilientImage
                    src={wingMeta[activeWing].image}
                    alt={wingMeta[activeWing].title}
                    title={wingMeta[activeWing].title}
                    className={`h-full w-full ${
                      wingMeta[activeWing].fit === 'contain'
                        ? 'bg-[#FAF8F4] object-contain px-3 pt-3 pb-28 sm:px-4 sm:pt-4 sm:pb-28'
                        : 'object-cover'
                    }`}
                  />
                </div>

                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white/95 via-white/35 to-transparent" />

                {/* Floating 3D Light Plaque */}
                <div
                  style={{ transform: 'translateZ(24px)' }}
                  className="absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-between gap-3 border border-[#D8CEBE] bg-white/95 p-3.5 shadow-md backdrop-blur-md sm:inset-x-5 sm:bottom-5 sm:p-4"
                >
                  <div>
                    <p className="font-editorial-italic text-[13px] font-medium text-[#7A1C33]">{wingMeta[activeWing].subtitle}</p>
                    <h2 className="font-display mt-0.5 text-2xl font-semibold text-[#1F1A17]">
                      {wingMeta[activeWing].title}
                    </h2>
                    <div className="mt-2 flex items-center gap-1.5" role="tablist" aria-label="Hero showcase slides">
                      {WING_ORDER.map((wing, idx) => (
                        <button
                          key={wing}
                          type="button"
                          role="tab"
                          aria-selected={activeIdx === idx}
                          aria-label={`Show ${wing} slide`}
                          onClick={() => selectSlide(idx)}
                          className={`h-1.5 transition-all ${
                            activeIdx === idx ? 'w-6 bg-[#7A1C33]' : 'w-2 bg-[#D8CEBE] hover:bg-[#B88B38]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate(wingMeta[activeWing].route)}
                    className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap bg-[#7A1C33] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#92243F]"
                  >
                    <Compass className="h-3.5 w-3.5 text-[#F5ECD7]" />
                    Enter Wing
                  </button>
                </div>
              </div>
            </div>
          </Tilt3DCard>
        </div>
      </div>

      {/* Full-width Light Architectural Proof & Services Bar */}
      <div className="border-t border-[#E6DFD3] bg-[#F3EFE7]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-[#E6DFD3] px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="py-4 pr-4">
            <p className="font-royal text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A1C33]">Flagship House</p>
            <p className="mt-1 font-display text-base font-semibold text-[#1F1A17]">Riwaj Couture & Menswear</p>
          </div>
          <div className="px-4 py-4">
            <p className="font-royal text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A1C33]">Daily Supermarket</p>
            <p className="mt-1 font-display text-base font-semibold text-[#1F1A17]">Prime Mart Grocery</p>
          </div>
          <div className="px-4 py-4">
            <p className="font-royal text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A1C33]">Family Amusement</p>
            <p className="font-mono-tabular mt-1 text-sm font-semibold text-[#7A1C33]">
              Joyland from Rs. {cms.joylandTicketPrice}
            </p>
          </div>
          <div className="py-4 pl-4">
            <p className="font-royal text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7A1C33]">Nationwide Payments</p>
            <p className="mt-1 font-display text-base font-semibold text-[#1F1A17]">COD · JazzCash · Easypaisa</p>
          </div>
        </div>
      </div>
    </section>
  );
}
