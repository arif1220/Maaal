import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Pause,
  Play,
} from 'lucide-react';
import type { CmsContent, Language, PageRoute, Product } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { Hero3DStage } from './Hero3DStage';
import { ProductCard } from './ProductCard';
import { ResilientImage } from './ResilientImage';
import { Tilt3DCard } from './Tilt3DCard';

interface HomeViewProps {
  cms: CmsContent;
  products: Product[];
  lang: Language;
  favoriteIds: number[];
  onToggleFavorite: (id: number) => void;
  onSelectProduct: (p: Product) => void;
  onQuickAdd: (p: Product) => void;
  onNavigate: (r: PageRoute) => void;
}

type SlideDirection = 'right' | 'up' | 'left' | 'down';

const DIRECTION_CYCLE: SlideDirection[] = ['right', 'up', 'left', 'down'];
const SLIDE_ANIMATION_CLASS: Record<SlideDirection, string> = {
  right: 'mq-slide-right',
  left: 'mq-slide-left',
  up: 'mq-slide-up',
  down: 'mq-slide-down',
};

export function HomeView({
  cms,
  products,
  lang,
  favoriteIds,
  onToggleFavorite,
  onSelectProduct,
  onQuickAdd,
  onNavigate,
}: HomeViewProps) {
  const t = TRANSLATIONS[lang];
  const fashionProducts = products.filter((p) => p.storeType === 'fashion');
  const featuredPool = fashionProducts.filter((p) => p.isFeatured);
  const featured = [...featuredPool, ...fashionProducts.filter((p) => !p.isFeatured)].slice(0, 12);

  // Responsive visible cards per slide (3 desktop, 2 tablet, 1 mobile)
  const [cardsPerView, setCardsPerView] = useState(3);
  const [featuredState, setFeaturedState] = useState<{ idx: number; dirStep: number; dir: SlideDirection }>({
    idx: 0,
    dirStep: 0,
    dir: 'right',
  });
  const [featuredPaused, setFeaturedPaused] = useState(false);

  const [destState, setDestState] = useState<{ idx: number; dirStep: number; dir: SlideDirection }>({
    idx: 0,
    dirStep: 1,
    dir: 'up',
  });
  const [destPaused, setDestPaused] = useState(false);

  useEffect(() => {
    const syncBreakpoint = () => {
      if (window.innerWidth < 640) setCardsPerView(1);
      else if (window.innerWidth < 1024) setCardsPerView(2);
      else setCardsPerView(3);
    };
    syncBreakpoint();
    window.addEventListener('resize', syncBreakpoint);
    return () => window.removeEventListener('resize', syncBreakpoint);
  }, []);

  const totalFeaturedPages = Math.max(1, Math.ceil(featured.length / cardsPerView));

  useEffect(() => {
    setFeaturedState((prev) => ({
      ...prev,
      idx: Math.min(prev.idx, totalFeaturedPages - 1),
    }));
  }, [totalFeaturedPages]);

  useEffect(() => {
    if (featuredPaused || totalFeaturedPages <= 1) return;
    const timer = window.setInterval(() => {
      setFeaturedState((prev) => {
        const nextDirStep = (prev.dirStep + 1) % DIRECTION_CYCLE.length;
        return {
          idx: (prev.idx + 1) % totalFeaturedPages,
          dirStep: nextDirStep,
          dir: DIRECTION_CYCLE[nextDirStep],
        };
      });
    }, 3000);
    return () => window.clearInterval(timer);
  }, [featuredPaused, totalFeaturedPages]);

  const sliders = cms.sliders.length > 0 ? cms.sliders : [];

  useEffect(() => {
    if (destPaused || sliders.length <= 1) return;
    const timer = window.setInterval(() => {
      setDestState((prev) => {
        const nextDirStep = (prev.dirStep + 1) % DIRECTION_CYCLE.length;
        return {
          idx: (prev.idx + 1) % sliders.length,
          dirStep: nextDirStep,
          dir: DIRECTION_CYCLE[nextDirStep],
        };
      });
    }, 3400);
    return () => window.clearInterval(timer);
  }, [destPaused, sliders.length]);

  const featuredPages: Product[][] = [];
  for (let i = 0; i < featured.length; i += cardsPerView) {
    featuredPages.push(featured.slice(i, i + cardsPerView));
  }

  const featuredSlide = featuredState.idx;
  const featuredDir = featuredState.dir;
  const destSlide = destState.idx;
  const destDir = destState.dir;

  const activeFeaturedGroup = featuredPages[featuredSlide] ?? [];
  const activeDestSlide = sliders[destSlide];

  const stepFeatured = (delta: number, direction: SlideDirection) => {
    setFeaturedState((prev) => ({
      idx: (prev.idx + delta + totalFeaturedPages) % totalFeaturedPages,
      dirStep: DIRECTION_CYCLE.indexOf(direction),
      dir: direction,
    }));
  };

  const selectFeaturedPage = (idx: number) => {
    const dirStep = idx % DIRECTION_CYCLE.length;
    setFeaturedState({
      idx,
      dirStep,
      dir: DIRECTION_CYCLE[dirStep],
    });
  };

  const stepDest = (delta: number, direction: SlideDirection) => {
    setDestState((prev) => ({
      idx: (prev.idx + delta + sliders.length) % sliders.length,
      dirStep: DIRECTION_CYCLE.indexOf(direction),
      dir: direction,
    }));
  };

  const selectDestSlide = (idx: number) => {
    const dirStep = idx % DIRECTION_CYCLE.length;
    setDestState({
      idx,
      dirStep,
      dir: DIRECTION_CYCLE[dirStep],
    });
  };

  return (
    <div>
      {/* Section 1: Light Luxury 3D Multi-Directional Hero Stage */}
      <Hero3DStage cms={cms} lang={lang} onNavigate={onNavigate} />

      {/* Section 2: Curated Signature Collection 4-Way Slide Carousel */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6DFD3] pb-5">
          <div>
            <p className="font-royal text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A1C33]">
              Riwaj Atelier · Seasonal Selection
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#1F1A17] sm:text-4xl">
              {lang === 'ur' ? 'نمایاں فیشن کلیکشن' : 'Featured Luxury Editions'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { route: 'mens', label: t.mensWear },
                { route: 'womens', label: t.womensWear },
                { route: 'kids', label: t.kidsCollection },
                { route: 'accessories', label: t.accessories },
              ] as Array<{ route: PageRoute; label: string }>
            ).map((cat) => (
              <button
                key={cat.route}
                type="button"
                onClick={() => onNavigate(cat.route)}
                className="border border-[#D8CEBE] bg-white px-3.5 py-2 text-xs font-semibold text-[#1F1A17] transition hover:border-[#7A1C33] hover:text-[#7A1C33]"
              >
                {cat.label}
              </button>
            ))}

            {totalFeaturedPages > 1 && (
              <div className="ml-1 flex items-center gap-1 border-l border-[#E6DFD3] pl-3">
                <button
                  type="button"
                  onClick={() => setFeaturedPaused((p) => !p)}
                  aria-label={featuredPaused ? 'Play featured slides' : 'Pause featured slides'}
                  className="flex h-9 w-9 items-center justify-center border border-[#D8CEBE] bg-white text-[#1F1A17] transition hover:border-[#7A1C33] hover:text-[#7A1C33]"
                >
                  {featuredPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => stepFeatured(-1, 'left')}
                  aria-label="Slide featured products left"
                  className="flex h-9 w-9 items-center justify-center border border-[#D8CEBE] bg-white text-[#1F1A17] transition hover:border-[#7A1C33] hover:bg-[#7A1C33] hover:text-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => stepFeatured(1, 'up')}
                  aria-label="Slide featured products up"
                  className="flex h-9 w-9 items-center justify-center border border-[#D8CEBE] bg-white text-[#1F1A17] transition hover:border-[#7A1C33] hover:bg-[#7A1C33] hover:text-white"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => stepFeatured(-1, 'down')}
                  aria-label="Slide featured products down"
                  className="flex h-9 w-9 items-center justify-center border border-[#D8CEBE] bg-white text-[#1F1A17] transition hover:border-[#7A1C33] hover:bg-[#7A1C33] hover:text-white"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => stepFeatured(1, 'right')}
                  aria-label="Slide featured products right"
                  className="flex h-9 w-9 items-center justify-center border border-[#D8CEBE] bg-white text-[#1F1A17] transition hover:border-[#7A1C33] hover:bg-[#7A1C33] hover:text-white"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Smooth 4-Way Multi-Directional Carousel Stage */}
        <div className="mt-8 overflow-hidden p-1">
          <div
            key={`${featuredSlide}-${featuredDir}`}
            className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${SLIDE_ANIMATION_CLASS[featuredDir]}`}
          >
            {activeFeaturedGroup.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                lang={lang}
                isFavorite={favoriteIds.includes(product.id)}
                onToggleFavorite={onToggleFavorite}
                onSelect={onSelectProduct}
                onQuickAdd={onQuickAdd}
              />
            ))}
          </div>
        </div>

        {/* Featured Slide Dots & CTA */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          {totalFeaturedPages > 1 ? (
            <div className="flex items-center gap-2" role="tablist" aria-label="Featured collection slides">
              {featuredPages.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={featuredSlide === idx}
                  aria-label={`Featured slide ${idx + 1}`}
                  onClick={() => selectFeaturedPage(idx)}
                  className={`h-2 transition-all ${
                    featuredSlide === idx ? 'w-8 bg-[#7A1C33]' : 'w-2.5 bg-[#D8CEBE] hover:bg-[#B88B38]'
                  }`}
                />
              ))}
              <span className="font-mono-tabular ml-2 text-xs text-[#645A52]">
                Slide {featuredSlide + 1} / {totalFeaturedPages}
              </span>
            </div>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={() => onNavigate('shop-all')}
            className="inline-flex items-center gap-2 bg-[#7A1C33] px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#92243F]"
          >
            <span>{t.shopAll}</span>
            <ArrowRight className="h-4 w-4 text-[#F5ECD7]" />
          </button>
        </div>
      </section>

      {/* Section 3: Light Luxury Mall Destinations 4-Way Slider & Client Proof */}
      <section className="border-t border-[#E6DFD3] bg-[#F3EFE7] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Interactive 4-Way Destination Slide Deck */}
            <div className="lg:col-span-8">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-royal text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A1C33]">
                    Mall Destinations
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-[#1F1A17] sm:text-3xl">
                    {lang === 'ur' ? 'مال آف قادر آباد کے حصے' : 'Explore Our Signature Wings'}
                  </h2>
                </div>
                {sliders.length > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setDestPaused((p) => !p)}
                      aria-label={destPaused ? 'Play destination slides' : 'Pause destination slides'}
                      className="flex h-9 w-9 items-center justify-center border border-[#D8CEBE] bg-white text-[#1F1A17] transition hover:border-[#7A1C33] hover:text-[#7A1C33]"
                    >
                      {destPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => stepDest(-1, 'left')}
                      aria-label="Slide destination left"
                      className="flex h-9 w-9 items-center justify-center border border-[#D8CEBE] bg-white text-[#1F1A17] transition hover:border-[#7A1C33] hover:bg-[#7A1C33] hover:text-white"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepDest(1, 'up')}
                      aria-label="Slide destination up"
                      className="flex h-9 w-9 items-center justify-center border border-[#D8CEBE] bg-white text-[#1F1A17] transition hover:border-[#7A1C33] hover:bg-[#7A1C33] hover:text-white"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepDest(-1, 'down')}
                      aria-label="Slide destination down"
                      className="flex h-9 w-9 items-center justify-center border border-[#D8CEBE] bg-white text-[#1F1A17] transition hover:border-[#7A1C33] hover:bg-[#7A1C33] hover:text-white"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepDest(1, 'right')}
                      aria-label="Slide destination right"
                      className="flex h-9 w-9 items-center justify-center border border-[#D8CEBE] bg-white text-[#1F1A17] transition hover:border-[#7A1C33] hover:bg-[#7A1C33] hover:text-white"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {activeDestSlide && (
                <div className="overflow-hidden p-1">
                  <div
                    key={`${activeDestSlide.id}-${destDir}`}
                    className={SLIDE_ANIMATION_CLASS[destDir]}
                  >
                    <Tilt3DCard maxTilt={3}>
                      <div className="luxury-3d-shadow grid overflow-hidden border border-[#D8CEBE] bg-white text-[#1F1A17] sm:grid-cols-12">
                        <div className="aspect-[4/3] overflow-hidden bg-[#FAF8F4] sm:col-span-6">
                          <ResilientImage
                            src={activeDestSlide.image}
                            alt={activeDestSlide.title}
                            className="h-full w-full object-contain p-2.5"
                          />
                        </div>
                        <div className="flex flex-col justify-between p-6 sm:col-span-6 sm:p-8">
                          <div>
                            <p className="font-royal text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B88B38]">
                              Featured Wing
                            </p>
                            <h3 className="font-display mt-2 text-2xl font-semibold text-[#1F1A17] sm:text-3xl">
                              {activeDestSlide.title}
                            </h3>
                            <p className="mt-3 text-xs leading-relaxed text-[#645A52] sm:text-sm">
                              {activeDestSlide.subtitle}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onNavigate(activeDestSlide.route)}
                            className="mt-6 inline-flex w-fit items-center gap-2 bg-[#7A1C33] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#92243F]"
                          >
                            {activeDestSlide.ctaLabel}
                            <ArrowRight className="h-3.5 w-3.5 text-[#F5ECD7]" />
                          </button>
                        </div>
                      </div>
                    </Tilt3DCard>
                  </div>
                </div>
              )}

              {sliders.length > 1 && (
                <div className="mt-4 flex items-center gap-2" role="tablist" aria-label="Destination slides">
                  {sliders.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      role="tab"
                      aria-selected={destSlide === idx}
                      aria-label={`View destination ${s.title}`}
                      onClick={() => selectDestSlide(idx)}
                      className={`h-1.5 transition-all ${
                        destSlide === idx ? 'w-7 bg-[#7A1C33]' : 'w-2 bg-[#D8CEBE] hover:bg-[#B88B38]'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Client Testimonials & Offers */}
            <div className="flex flex-col justify-between border border-[#D8CEBE] bg-white p-6 lg:col-span-4">
              <div>
                <p className="font-royal text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A1C33]">
                  Patron Voices
                </p>
                <div className="mt-4 divide-y divide-[#E6DFD3]">
                  {cms.testimonials.slice(0, 2).map((tm) => (
                    <blockquote key={tm.id} className="py-4 first:pt-0 last:pb-0">
                      <p className="font-editorial-italic text-[15px] leading-relaxed text-[#2F2824]">“{tm.quote}”</p>
                      <footer className="mt-2.5 text-xs font-semibold text-[#1F1A17]">
                        {tm.name} · <span className="font-normal text-[#645A52]">{tm.role}, {tm.city}</span>
                      </footer>
                    </blockquote>
                  ))}
                </div>
              </div>

              <div className="mt-6 border-t border-[#E6DFD3] pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#645A52]">Active Offers</p>
                {cms.offers.slice(0, 2).map((off) => (
                  <p key={off.id} className="mt-1.5 text-xs text-[#4A423C]">
                    <span className="font-mono-tabular font-bold text-[#7A1C33]">{off.code}</span> · {off.summary}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
