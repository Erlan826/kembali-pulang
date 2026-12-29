import React, { useEffect, useMemo, useState } from 'react';
import { FoundItem } from '../data/mockData';
import { BannerAbstractBackdrop, EmptyStateAbstract } from './AbstractVisuals';

export interface SmartMatchDraftQuery {
  title: string;
  category: string;
}

interface SmartMatchViewProps {
  foundItems: FoundItem[];
  initialQuery?: SmartMatchDraftQuery | null;
  onNavigate: (view: string) => void;
  onOpenClaim: (item: FoundItem) => void;
}

const CATEGORY_MAP: Record<string, FoundItem['category'] | 'all'> = {
  all: 'all',
  elektronik: 'elektronik',
  kartu: 'identitas',
  identitas: 'identitas',
  kunci: 'kunci',
  tas: 'buku',
  buku: 'buku',
  botol: 'aksesoris',
  aksesoris: 'aksesoris',
  lainnya: 'lainnya',
};

const CATEGORY_FILTERS = [
  { id: 'all', label: 'Semua' },
  { id: 'elektronik', label: 'Elektronik' },
  { id: 'kartu', label: 'Dompet / KTM' },
  { id: 'kunci', label: 'Kunci' },
  { id: 'tas', label: 'Tas / Buku' },
  { id: 'botol', label: 'Botol / Aksesoris' },
  { id: 'lainnya', label: 'Lainnya' },
];

export const SmartMatchView: React.FC<SmartMatchViewProps> = ({
  foundItems,
  initialQuery,
  onNavigate,
  onOpenClaim,
}) => {
  const [keyword, setKeyword] = useState(initialQuery?.title ?? '');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    initialQuery?.category && CATEGORY_MAP[initialQuery.category]
      ? initialQuery.category
      : 'all'
  );

  useEffect(() => {
    if (initialQuery) {
      setKeyword(initialQuery.title);
      setSelectedCategory(
        CATEGORY_MAP[initialQuery.category] ? initialQuery.category : 'all'
      );
    }
  }, [initialQuery]);

  const activeItems = useMemo(
    () => foundItems.filter((i) => i.status !== 'selesai'),
    [foundItems]
  );

  const scoredMatches = useMemo(() => {
    const tokens = keyword
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 2);
    const mappedCategory = CATEGORY_MAP[selectedCategory] || 'all';

    return activeItems
      .map((item) => {
        const haystack =
          `${item.title} ${item.publicDesc} ${item.location} ${item.categoryLabel}`.toLowerCase();
        const categoryMatched =
          mappedCategory === 'all' || item.category === mappedCategory;

        let tokenHits = 0;
        for (const token of tokens) {
          if (haystack.includes(token)) tokenHits++;
        }

        const isMatch =
          tokens.length > 0
            ? tokenHits > 0
            : categoryMatched;

        if (!isMatch) return null;

        let score = 74;
        if (tokens.length > 0) {
          const hitRatio = tokenHits / tokens.length;
          score = Math.round(70 + hitRatio * 22 + (categoryMatched ? 6 : 0));
        } else if (mappedCategory !== 'all' && item.category === mappedCategory) {
          score = 88;
        } else {
          score = 80;
        }

        return {
          item,
          score: Math.min(98, Math.max(68, score)),
          tokenHits,
          categoryMatched,
        };
      })
      .filter(Boolean)
      .sort((a, b) => (b!.score - a!.score)) as Array<{
      item: FoundItem;
      score: number;
      tokenHits: number;
      categoryMatched: boolean;
    }>;
  }, [activeItems, keyword, selectedCategory]);

  const recoveryRate = useMemo(() => {
    if (foundItems.length === 0) return 0;
    const completed = foundItems.filter((i) => i.status === 'selesai').length;
    return Math.round((completed / foundItems.length) * 100);
  }, [foundItems]);

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-[13px] text-[#45474c] font-semibold">
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="hover:text-[#091426] transition-colors flex items-center gap-1 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">home</span>
            Beranda
          </button>
          <span className="material-symbols-outlined text-[14px]">chevron_right</span>
          <button
            type="button"
            onClick={() => onNavigate('report-lost')}
            className="hover:text-[#091426] transition-colors cursor-pointer"
          >
            Lapor Kehilangan
          </button>
          <span className="material-symbols-outlined text-[14px]">chevron_right</span>
          <span className="text-[#131b2e] font-bold">Kecocokan Posko</span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('report-lost')}
          className="px-3.5 py-2 rounded-xl bg-white border border-[#eaedff] hover:bg-[#f2f3ff] text-[#091426] text-[12.5px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[17px]">arrow_back</span>
          <span>Kembali ke Form Lapor</span>
        </button>
      </div>

      {/* Standalone Header */}
      <section className="bg-white p-6 rounded-2xl border border-[#eaedff] relative overflow-hidden">
        <BannerAbstractBackdrop />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1d4ed8]">
                <span className="material-symbols-outlined text-[16px]">psychology</span>
                Smart Match
              </span>
              <span className="text-[11px] text-[#00a472] font-bold">Otomatis</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#091426] tracking-tight">
              Kecocokan Posko
            </h1>
            <p className="text-[13.5px] text-[#45474c]">
              Temuan aktif yang paling sesuai dengan kata kunci dan kategori barang hilang Anda.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="px-4 py-2.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] flex items-center gap-2">
              <span className="material-symbols-outlined text-[#1d4ed8] text-[20px]">
                filter_center_focus
              </span>
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#45474c]">
                  Hasil Cocok
                </span>
                <span className="text-[15px] font-extrabold text-[#091426] tabular-nums">
                  {scoredMatches.length} barang
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Category Filter Bar */}
      <section className="bg-white p-4 sm:p-5 rounded-2xl border border-[#eaedff] space-y-4">
        <div className="relative">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#45474c] text-[20px]">
            search
          </span>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Ketik nama barang, merk, warna, atau lokasi hilang..."
            className="w-full pl-11 pr-20 py-2.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[14px] text-[#091426] outline-none focus:bg-white focus:ring-2 focus:ring-[#1d4ed8] transition-all"
          />
          {keyword && (
            <button
              type="button"
              onClick={() => setKeyword('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#45474c] hover:text-[#091426] px-2 py-1 rounded-lg hover:bg-[#e2e7ff] cursor-pointer"
            >
              Hapus
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORY_FILTERS.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl text-[12px] font-bold transition-colors cursor-pointer border ${
                  active
                    ? 'bg-[#091426] text-white border-[#091426]'
                    : 'bg-[#f2f3ff] text-[#45474c] border-[#eaedff] hover:bg-[#e2e7ff] hover:text-[#091426]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Matched Items Grid */}
      <section className="space-y-4">
        {scoredMatches.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl border border-[#eaedff] text-center space-y-4">
            <EmptyStateAbstract />
            <div className="space-y-1 max-w-md mx-auto">
              <h2 className="text-[16px] font-bold text-[#091426]">
                Belum ada kecocokan untuk pencarian ini
              </h2>
              <p className="text-[13px] text-[#45474c]">
                Coba ubah kata kunci atau kategori, atau lanjutkan membuat laporan kehilangan agar petugas bisa memberi tahu saat barang serupa masuk.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setKeyword('');
                  setSelectedCategory('all');
                }}
                className="px-4 py-2 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] text-[13px] font-bold cursor-pointer transition-colors"
              >
                Tampilkan Semua Temuan
              </button>
              <button
                type="button"
                onClick={() => onNavigate('report-lost')}
                className="px-4 py-2 rounded-xl bg-[#091426] hover:bg-[#1d4ed8] text-white text-[13px] font-bold cursor-pointer transition-colors"
              >
                Buat Laporan Kehilangan
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {scoredMatches.map(({ item, score }, idx) => {
              const isHigh = score >= 90 || idx === 0;
              return (
                <article
                  key={item.id}
                  className={`p-4 rounded-2xl border flex flex-col justify-between gap-4 transition-all ${
                    isHigh
                      ? 'bg-white border-[#1d4ed8]/35 shadow-sm'
                      : 'bg-white border-[#eaedff]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex gap-3.5 items-start">
                      <div className="relative w-20 h-20 rounded-xl flex-shrink-0 bg-[#f2f3ff] border border-[#eaedff] overflow-hidden flex items-center justify-center">
                        <span className="material-symbols-outlined text-[28px] text-[#8590a6]">
                          inventory_2
                        </span>
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).classList.add('hidden');
                          }}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex flex-col flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold tabular-nums ${
                              isHigh
                                ? 'bg-[#00301e] text-[#6ffbbe]'
                                : 'bg-[#eaedff] text-[#45474c]'
                            }`}
                          >
                            {isHigh ? `Cocok Tinggi (${score}%)` : `Mirip (${score}%)`}
                          </span>
                          <span className="text-[11px] text-[#45474c] font-mono shrink-0">
                            #{item.id.slice(-4)}
                          </span>
                        </div>
                        <h2 className="text-[15px] font-bold text-[#091426] leading-snug line-clamp-2">
                          {item.title}
                        </h2>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-[12px] text-[#45474c] pt-1 border-t border-[#f2f3ff]">
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[15px] text-[#1d4ed8] shrink-0">
                          place
                        </span>
                        <span className="truncate">{item.location}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[15px] text-[#45474c] shrink-0">
                          warehouse
                        </span>
                        <span className="truncate">Disimpan: {item.storageLocation}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenClaim(item)}
                      className="w-full py-2.5 px-3 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-[13px] font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[17px]">verified</span>
                      <span>Cocok, Ajukan Klaim Sekarang</span>
                    </button>
                    <p className="text-center text-[10.5px] text-[#45474c]">
                      Lewati formulir laporan &amp; langsung ajukan bukti kepemilikan
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom Quiet Info Strip */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-8 p-4 rounded-2xl bg-[#f2f3ff] border border-[#eaedff] flex items-start gap-3">
          <span className="material-symbols-outlined text-[#1d4ed8] text-[20px] shrink-0 mt-0.5">
            lightbulb
          </span>
          <p className="text-[12.5px] text-[#131b2e] leading-relaxed">
            Jika salah satu barang di atas adalah milik Anda, tekan{' '}
            <strong>&ldquo;Cocok, Ajukan Klaim Sekarang&rdquo;</strong> untuk langsung menuju formulir verifikasi kepemilikan tanpa menunggu laporan baru.
          </p>
        </div>

        <div className="md:col-span-4 p-4 rounded-2xl bg-white border border-[#eaedff] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#dce1ff] flex items-center justify-center text-[#1d4ed8] shrink-0">
              <span className="material-symbols-outlined text-[20px]">restart_alt</span>
            </div>
            <div className="min-w-0">
              <span className="block text-[12.5px] font-bold text-[#091426] truncate">
                Tingkat Kembali
              </span>
              <span className="block text-[11px] text-[#45474c]">Data aktif posko</span>
            </div>
          </div>
          <span className="text-xl font-extrabold text-[#1d4ed8] tabular-nums shrink-0">
            {recoveryRate}%
          </span>
        </div>
      </section>
    </div>
  );
};
