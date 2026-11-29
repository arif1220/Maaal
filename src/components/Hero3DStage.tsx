import { useState } from 'react';
import { ArrowRight, Compass, Sparkles } from 'lucide-react';
import type { CmsContent, Language, PageRoute } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
import { ResilientImage } from './ResilientImage';
import { Tilt3DCard } from './Tilt3DCard';

interface Hero3DStageProps {
  cms: CmsContent;
  lang: Language;
  onNavigate: (route: PageRoute) => void;
}

export function Hero3DStage({ cms, lang, onNavigate }: Hero3DStageProps) {
  const t = TRANSLATIONS[lang];
  const [activeWing, setActiveWing] = useState<'couture' | 'primemart' | 'joyland'>('couture');

  const wingMeta = {
    couture: {
      title: lang === 'ur' ? 'رواج لگژری کوٹیور' : 'Riwaj Flagship Couture',
      subtitle: '1st Floor · Bridal, Men’s Sherwanis, Kids & Fine Accessories',
      route: 'womens' as PageRoute,
      image: '/src/assets/images/product_womens_couture_1795959113631.jpg',
    },
    primemart: {
      title: lang === 'ur' ? 'پرائم مارٹ سپر مارکیٹ' : 'Prime Mart Hypermarket',
      subtitle: 'Ground Floor · Curated Daily Groceries & Household Essentials',
      route: 'prime-mart' as PageRoute,
      image: cms.heroBannerImage,
    },
    joyland: {
      title: lang === 'ur' ? 'جوائے لینڈ فیملی پارک' : 'Joyland Indoor Family Park',
      subtitle: `3rd Floor · Carousel, VR Arena & Rides from Rs. ${cms.joylandTicketPrice}`,
      route: 'joyland' as PageRoute,
      image: '/src/assets/images/joyland_prime_showcase_1795959115460.jpg',
    },
  };

  return (
    <section className="relative overflow-hidden bg-[#0B0B0E] text-[#FAF8F5]">
      {/* Architectural gold radial ambiance */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(200,162,78,0.18),transparent_48%),radial-gradient(circle_at_15%_80%,rgba(74,14,23,0.65),transparent_55%)]"
      />

      <div className="relative mx-auto grid max-w-7xl items-stretch gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
        {/* Left Editorial Column */}
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#DFC070]">
            {t.brandBy} · Main Lari Adda, Qadirabad
          </p>
          <h1 className="font-display mt-3 text-4xl font-bold leading-[1.08] text-[#FAF8F5] sm:text-5xl lg:text-[3.5rem]">
            {lang === 'ur' ? cms.heroTitleUr : cms.heroTitle}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-300">
            {lang === 'ur' ? cms.heroSubtitleUr : cms.heroSubtitle}
          </p>

          {/* Primary Single Dominant CTA + Clean Secondary Route */}
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('shop-all')}
              className="inline-flex h-12 shrink-0 items-center gap-2 whitespace-nowrap bg-[#4A0E17] px-7 text-sm font-semibold tracking-wide text-[#FAF8F5] shadow-[0_12px_30px_-8px_rgba(200,162,78,0.45)] ring-1 ring-[#C8A24E]/60 transition hover:bg-[#631420]"
            >
              <span>{t.shopNow}</span>
              <ArrowRight className="h-4 w-4 text-[#DFC070]" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('joyland')}
              className="inline-flex h-12 shrink-0 items-center gap-2 whitespace-nowrap border border-[#C8A24E]/45 px-6 text-sm font-medium text-[#DFC070] transition hover:bg-[#C8A24E]/10"
            >
              <Sparkles className="h-4 w-4" />
              <span>{t.visitJoyland}</span>
            </button>
          </div>

          {/* 3D Architectural Wing Selector */}
          <div className="mt-10 border-t border-white/10 pt-6">
            <p className="mb-3 text-xs uppercase tracking-widest text-stone-400">
              Interactive Mall Wings · Select Level Preview
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(['couture', 'primemart', 'joyland'] as const).map((wing) => (
                <button
                  key={wing}
                  type="button"
                  onClick={() => setActiveWing(wing)}
                  className={`border px-3 py-2.5 text-left text-xs transition ${
                    activeWing === wing
                      ? 'border-[#C8A24E] bg-[#4A0E17]/75 text-white'
                      : 'border-white/10 bg-white/5 text-stone-300 hover:border-[#C8A24E]/40'
                  }`}
                >
                  <span className="block font-semibold">
                    {wing === 'couture' ? 'Riwaj Fashion' : wing === 'primemart' ? 'Prime Mart' : 'Joyland Park'}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-stone-400">
                    {wing === 'couture' ? '1st Floor' : wing === 'primemart' ? 'Ground Floor' : '3rd Floor'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right 3D Layered Perspective Showcase */}
        <div className="flex items-stretch lg:col-span-6">
          <Tilt3DCard maxTilt={6} className="relative w-full">
            <div className="luxury-dark-3d-shadow relative h-full min-h-[380px] overflow-hidden border border-[#C8A24E]/40 bg-[#16161B] lg:min-h-[460px]">
              <ResilientImage
                src={wingMeta[activeWing].image}
                alt={wingMeta[activeWing].title}
                title={wingMeta[activeWing].title}
                className="h-full w-full object-cover transition duration-500"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0E] via-[#0B0B0E]/25 to-transparent" />

              {/* Floating 3D depth plaque */}
              <div
                style={{ transform: 'translateZ(28px)' }}
                className="absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-between gap-3 border border-[#C8A24E]/35 bg-[#0B0B0E]/90 p-3.5 backdrop-blur-md sm:inset-x-5 sm:bottom-5 sm:p-4"
              >
                <div>
                  <p className="text-xs font-medium text-[#DFC070]">{wingMeta[activeWing].subtitle}</p>
                  <h2 className="font-display mt-0.5 text-2xl font-bold text-white">
                    {wingMeta[activeWing].title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(wingMeta[activeWing].route)}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap bg-[#C8A24E] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#0B0B0E] hover:bg-[#DFC070]"
                >
                  <Compass className="h-3.5 w-3.5" />
                  Enter Wing
                </button>
              </div>
            </div>
          </Tilt3DCard>
        </div>
      </div>

      {/* Full-width Architectural Proof & Services Bar */}
      <div className="border-t border-white/10 bg-[#141418]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-white/10 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="py-4 pr-4">
            <p className="text-xs text-stone-400">Flagship House</p>
            <p className="mt-0.5 text-sm font-semibold text-[#FAF8F5]">Riwaj Couture & Menswear</p>
          </div>
          <div className="px-4 py-4">
            <p className="text-xs text-stone-400">Daily Supermarket</p>
            <p className="mt-0.5 text-sm font-semibold text-[#FAF8F5]">Prime Mart Grocery</p>
          </div>
          <div className="px-4 py-4">
            <p className="text-xs text-stone-400">Family Amusement</p>
            <p className="font-mono-tabular mt-0.5 text-sm font-semibold text-[#DFC070]">
              Joyland from Rs. {cms.joylandTicketPrice}
            </p>
          </div>
          <div className="py-4 pl-4">
            <p className="text-xs text-stone-400">Nationwide Payments</p>
            <p className="mt-0.5 text-sm font-semibold text-[#FAF8F5]">COD · JazzCash · Easypaisa</p>
          </div>
        </div>
      </div>
    </section>
  );
}
