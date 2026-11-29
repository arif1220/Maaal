import { useMemo, useState } from 'react';
import { Building2, Phone, Search } from 'lucide-react';
import type { Language, MallShop } from '../types';
import { ResilientImage } from './ResilientImage';
import { Tilt3DCard } from './Tilt3DCard';

interface MallDirectoryViewProps {
  shops: MallShop[];
  lang: Language;
}

export function MallDirectoryView({ shops, lang }: MallDirectoryViewProps) {
  const [selectedFloor, setSelectedFloor] = useState('All');
  const [search, setSearch] = useState('');

  const floors = useMemo(
    () => ['All', ...Array.from(new Set(shops.map((s) => s.floor)))],
    [shops],
  );

  const visibleShops = useMemo(
    () =>
      shops.filter((s) => {
        if (selectedFloor !== 'All' && s.floor !== selectedFloor) return false;
        if (search.trim()) {
          const hay = `${s.name} ${s.category} ${s.floor} ${s.unitNumber} ${s.description}`.toLowerCase();
          return hay.includes(search.trim().toLowerCase());
        }
        return true;
      }),
    [shops, selectedFloor, search],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-stone-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#4A0E17]">
          Main Lari Adda, Qadirabad
        </p>
        <h1 className="font-display mt-2 text-4xl font-bold text-[#111114]">
          {lang === 'ur' ? 'مال ڈائریکٹری اور فلور گائیڈ' : 'Mall Directory & 3D Floor Guide'}
        </h1>
      </div>

      {/* Interactive 3D Architectural Floor Stack */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {floors.map((floor) => {
          const count = floor === 'All' ? shops.length : shops.filter((s) => s.floor === floor).length;
          const active = selectedFloor === floor;
          return (
            <button
              key={floor}
              type="button"
              onClick={() => setSelectedFloor(floor)}
              className={`luxury-3d-surface border p-5 text-left transition ${
                active
                  ? 'border-[#C8A24E] bg-[#0B0B0E] text-[#FAF8F5] shadow-lg'
                  : 'border-stone-200 bg-white text-[#111114] hover:border-[#4A0E17]'
              }`}
            >
              <div className="flex items-center justify-between">
                <Building2 className={`h-5 w-5 ${active ? 'text-[#DFC070]' : 'text-[#4A0E17]'}`} />
                <span className="font-mono-tabular text-xs font-semibold">{count} Units</span>
              </div>
              <p className="font-display mt-3 text-xl font-bold">{floor === 'All' ? 'All Floors' : floor}</p>
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex items-center gap-3">
        <div className="relative max-w-md flex-1">
          <label htmlFor="dir-search" className="sr-only">Search shops</label>
          <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-stone-400" />
          <input
            id="dir-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search shop name, category, or unit..."
            className="h-10 w-full border border-stone-300 bg-white pr-3 pl-9 text-xs outline-none focus:border-[#4A0E17]"
          />
        </div>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visibleShops.map((shop) => (
          <Tilt3DCard key={shop.id} maxTilt={4}>
            <article className="luxury-3d-shadow flex h-full flex-col border border-stone-200 bg-white">
              <div className="aspect-[16/9] overflow-hidden bg-[#F2EDE4]">
                <ResilientImage src={shop.image} alt={shop.name} title={shop.name} subtitle={shop.floor} />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#4A0E17]">
                    {shop.floor} · Unit {shop.unitNumber} · {shop.category}
                  </p>
                  <h2 className="font-display mt-1 text-2xl font-bold text-[#111114]">{shop.name}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-stone-600">{shop.description}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-stone-600">
                    <Phone className="h-3.5 w-3.5 text-[#4A0E17]" /> {shop.phone}
                  </span>
                  <span className={shop.isOpen ? 'font-semibold text-emerald-700' : 'text-stone-500'}>
                    {shop.isOpen ? 'Open Daily' : 'Closed'}
                  </span>
                </div>
              </div>
            </article>
          </Tilt3DCard>
        ))}
      </div>
    </div>
  );
}
