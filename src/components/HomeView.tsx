import { ArrowRight } from 'lucide-react';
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
  const featured = products.filter((p) => p.isFeatured && p.storeType === 'fashion').slice(0, 6);

  return (
    <div>
      {/* Section 1: VIP 3D Hero Stage */}
      <Hero3DStage cms={cms} lang={lang} onNavigate={onNavigate} />

      {/* Section 2: Curated Signature Collection */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-200 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#4A0E17]">
              Riwaj Atelier · Seasonal Selection
            </p>
            <h2 className="font-display mt-1 text-3xl font-bold text-[#111114] sm:text-4xl">
              {lang === 'ur' ? 'نمایاں فیشن کلیکشن' : 'Featured Luxury Editions'}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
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
                className="border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#111114] transition hover:border-[#4A0E17] hover:text-[#4A0E17]"
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((product) => (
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

        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => onNavigate('shop-all')}
            className="inline-flex items-center gap-2 border border-[#0B0B0E] bg-[#0B0B0E] px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-[#DFC070] transition hover:bg-[#4A0E17] hover:text-white"
          >
            <span>{t.shopAll}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Section 3: Mall Destinations & Client Proof */}
      <section className="border-t border-stone-200 bg-[#F2EDE4] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Editorial Sliders / Destinations */}
            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-8">
              {cms.sliders.slice(0, 2).map((slide) => (
                <Tilt3DCard key={slide.id} maxTilt={4}>
                  <div className="luxury-3d-shadow flex h-full flex-col overflow-hidden border border-[#C8A24E]/40 bg-[#0B0B0E] text-[#FAF8F5]">
                    <div className="aspect-[16/10] overflow-hidden">
                      <ResilientImage src={slide.image} alt={slide.title} />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <h3 className="font-display text-2xl font-bold text-[#DFC070]">{slide.title}</h3>
                        <p className="mt-2 text-xs leading-relaxed text-stone-300">{slide.subtitle}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onNavigate(slide.route)}
                        className="mt-5 inline-flex w-fit items-center gap-2 bg-[#4A0E17] px-4 py-2 text-xs font-semibold text-white hover:bg-[#631420]"
                      >
                        {slide.ctaLabel}
                        <ArrowRight className="h-3.5 w-3.5 text-[#DFC070]" />
                      </button>
                    </div>
                  </div>
                </Tilt3DCard>
              ))}
            </div>

            {/* Client Testimonials & Offers */}
            <div className="flex flex-col justify-between border border-stone-300 bg-white p-6 lg:col-span-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#4A0E17]">
                  Patron Voices
                </p>
                <div className="mt-4 divide-y divide-stone-200">
                  {cms.testimonials.slice(0, 2).map((tm) => (
                    <blockquote key={tm.id} className="py-4 first:pt-0 last:pb-0">
                      <p className="text-xs leading-relaxed text-stone-700">“{tm.quote}”</p>
                      <footer className="mt-2 text-xs font-semibold text-[#111114]">
                        {tm.name} · <span className="font-normal text-stone-500">{tm.role}, {tm.city}</span>
                      </footer>
                    </blockquote>
                  ))}
                </div>
              </div>

              <div className="mt-6 border-t border-stone-200 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Active Offers</p>
                {cms.offers.slice(0, 2).map((off) => (
                  <p key={off.id} className="mt-1.5 text-xs text-stone-700">
                    <span className="font-mono-tabular font-bold text-[#4A0E17]">{off.code}</span> · {off.summary}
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
