import React, { useState, useMemo } from 'react';
import { FoundItem } from '../data/mockData';
import { BannerAbstractBackdrop, EmptyStateAbstract } from './AbstractVisuals';

interface CatalogViewProps {
  items: FoundItem[];
  onOpenClaim: (item: FoundItem) => void;
  onNavigate: (view: string) => void;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  items,
  onOpenClaim,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  const filteredItems = useMemo(() => {
    const latestTimestamp = items.reduce((max, item) => {
      const ts = Date.parse(item.rawDate);
      return Number.isNaN(ts) ? max : Math.max(max, ts);
    }, 0);

    return items.filter((item) => {
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.publicDesc.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q);

      const matchCategory =
        categoryFilter === 'all' || item.category === categoryFilter;

      const matchLocation =
        locationFilter === 'all' ||
        (locationFilter === 'perpus' && item.location.toLowerCase().includes('perpustakaan')) ||
        (locationFilter === 'gkb' &&
          (item.location.toLowerCase().includes('gkb') ||
            item.location.toLowerCase().includes('gku') ||
            item.location.toLowerCase().includes('gedung'))) ||
        (locationFilter === 'kantin' && item.location.toLowerCase().includes('kantin')) ||
        (locationFilter === 'lab' && item.location.toLowerCase().includes('lab')) ||
        (locationFilter === 'parkir' &&
          (item.location.toLowerCase().includes('parkir') ||
            item.location.toLowerCase().includes('gerbang')));

      let matchDate = true;
      if (dateFilter !== 'all' && latestTimestamp > 0) {
        const itemTs = Date.parse(item.rawDate);
        if (!Number.isNaN(itemTs)) {
          const diffDays = (latestTimestamp - itemTs) / (1000 * 60 * 60 * 24);
          if (dateFilter === 'today') matchDate = diffDays <= 1;
          else if (dateFilter === '3days') matchDate = diffDays <= 3;
          else if (dateFilter === '7days') matchDate = diffDays <= 7;
          else if (dateFilter === 'month') matchDate = diffDays <= 30;
        }
      }

      return matchSearch && matchCategory && matchLocation && matchDate;
    });
  }, [items, searchQuery, categoryFilter, locationFilter, dateFilter]);

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setLocationFilter('all');
    setDateFilter('all');
  };

  const scrollToResults = () => {
    document.getElementById('catalog-results')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="w-full">
      {/* Minimalist Hero + Search Console */}
      <section className="relative w-full bg-[#f2f3ff]/70 border-b border-[#eaedff] py-8 overflow-hidden">
        <BannerAbstractBackdrop />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#091426] tracking-tight">
                Katalog Temuan Kampus
              </h1>
              <p className="text-[14px] text-[#45474c]">
                Cari barang yang ditemukan di area kampus lalu ajukan klaim kepemilikan.
              </p>
            </div>

            {/* Clean Unboxed Inline Counters */}
            <div className="flex items-center gap-5 text-[13px] bg-white px-4 py-2.5 rounded-xl border border-[#eaedff] self-start lg:self-auto">
              <div>
                <span className="text-[#45474c]">Inventaris </span>
                <strong className="text-[#091426] tabular-nums">{items.length}</strong>
              </div>
              <span className="text-[#c5c6cd]">·</span>
              <div>
                <span className="text-[#45474c]">Verifikasi </span>
                <strong className="text-[#1d4ed8] tabular-nums">
                  {items.filter((i) => i.status === 'dalam_klaim' || i.status === 'siap_ambil').length}
                </strong>
              </div>
              <span className="text-[#c5c6cd]">·</span>
              <div>
                <span className="text-[#45474c]">Kembali </span>
                <strong className="text-[#00a472] tabular-nums">
                  {items.filter((i) => i.status === 'selesai').length}
                </strong>
              </div>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#eaedff] space-y-3.5">
            <div className="relative w-full">
              <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#45474c] text-[20px]">
                search
              </span>
              <input
                className="w-full pl-11 pr-32 py-3 rounded-xl bg-[#f2f3ff] text-[#131b2e] text-[14px] placeholder:text-[#45474c]/70 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1d4ed8] transition-all"
                id="searchInput"
                placeholder="Cari barang, ID, atau lokasi..."
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') scrollToResults();
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Hapus pencarian"
                  className="absolute right-24 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full hover:bg-[#eaedff] text-[#45474c] flex items-center justify-center cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              )}
              <button
                onClick={scrollToResults}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 rounded-lg bg-[#091426] text-white font-semibold text-[13px] hover:bg-[#1d4ed8] transition-colors cursor-pointer"
                type="button"
              >
                Cari
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
              <div className="relative">
                <select
                  aria-label="Filter kategori"
                  className="w-full appearance-none px-3.5 py-2 rounded-lg bg-[#f2f3ff] text-[13px] font-semibold text-[#131b2e] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8] cursor-pointer"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="all">Semua Kategori</option>
                  <option value="elektronik">Elektronik</option>
                  <option value="identitas">Dompet &amp; Kartu</option>
                  <option value="kunci">Kunci &amp; Kendaraan</option>
                  <option value="buku">Tas, ATK &amp; Buku</option>
                  <option value="aksesoris">Botol &amp; Aksesoris</option>
                  <option value="lainnya">Lain-lain</option>
                </select>
                <span className="material-symbols-outlined absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-[18px] text-[#45474c]">
                  expand_more
                </span>
              </div>

              <div className="relative">
                <select
                  aria-label="Filter lokasi"
                  className="w-full appearance-none px-3.5 py-2 rounded-lg bg-[#f2f3ff] text-[13px] font-semibold text-[#131b2e] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8] cursor-pointer"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                >
                  <option value="all">Semua Lokasi</option>
                  <option value="perpus">Perpustakaan Pusat</option>
                  <option value="gkb">Gedung Kuliah (GKU/GKB)</option>
                  <option value="kantin">Kantin</option>
                  <option value="lab">Laboratorium</option>
                  <option value="parkir">Parkir &amp; Gerbang</option>
                </select>
                <span className="material-symbols-outlined absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-[18px] text-[#45474c]">
                  expand_more
                </span>
              </div>

              <div className="relative">
                <select
                  aria-label="Filter waktu"
                  className="w-full appearance-none px-3.5 py-2 rounded-lg bg-[#f2f3ff] text-[13px] font-semibold text-[#131b2e] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8] cursor-pointer"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                >
                  <option value="all">Semua Waktu</option>
                  <option value="today">Hari Ini</option>
                  <option value="3days">3 Hari Terakhir</option>
                  <option value="7days">7 Hari Terakhir</option>
                  <option value="month">Bulan Ini</option>
                </select>
                <span className="material-symbols-outlined absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-[18px] text-[#45474c]">
                  expand_more
                </span>
              </div>

              <button
                className="px-4 py-2 rounded-lg bg-[#eaedff] hover:bg-[#dae2fd] text-[#45474c] font-semibold text-[13px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                onClick={resetFilters}
                type="button"
              >
                <span className="material-symbols-outlined text-[16px]">restart_alt</span>
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      <section id="catalog-results" className="w-full py-8 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#eaedff] text-[13px]">
            <span className="font-semibold text-[#091426] tabular-nums">
              {filteredItems.length} dari {items.length} barang
            </span>

            {/* Clean unboxed legend */}
            <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#45474c]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#1d4ed8]" />
                Siap Diklaim
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#ba1a1a]" />
                Dalam Klaim
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#00a472]" />
                Dikembalikan
              </span>
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-[#eaedff] space-y-4">
              <EmptyStateAbstract />
              <div className="space-y-1">
                <h3 className="text-[17px] font-bold text-[#091426]">Tidak Ditemukan</h3>
                <p className="text-[13px] text-[#45474c]">
                  Ubah kata kunci pencarian atau buat laporan kehilangan baru.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={resetFilters}
                  className="px-4 py-2 rounded-xl bg-[#f2f3ff] text-[#091426] font-semibold text-[13px] hover:bg-[#e2e7ff] transition-colors cursor-pointer"
                >
                  Reset Filter
                </button>
                <button
                  onClick={() => onNavigate('report-lost')}
                  className="px-4 py-2 rounded-xl bg-[#091426] text-white font-semibold text-[13px] hover:bg-[#1d4ed8] transition-colors cursor-pointer"
                >
                  Lapor Kehilangan
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredItems.map((item) => {
                const isUnderReview = item.status === 'dalam_klaim';
                const isReadyPickup = item.status === 'siap_ambil';
                const isResolved = item.status === 'selesai';
                const isReportedOnly = item.status === 'dilaporkan';

                const statusText = isResolved
                  ? 'Dikembalikan'
                  : isReadyPickup
                  ? 'Siap Diambil'
                  : isUnderReview
                  ? 'Dalam Klaim'
                  : isReportedOnly
                  ? 'Verifikasi Awal'
                  : 'Siap Diklaim';

                const statusColor = isResolved
                  ? 'text-[#00a472]'
                  : isReadyPickup
                  ? 'text-[#00a472]'
                  : isUnderReview
                  ? 'text-[#ba1a1a]'
                  : isReportedOnly
                  ? 'text-[#45474c]'
                  : 'text-[#1d4ed8]';

                return (
                  <article
                    key={item.id}
                    className={`bg-white rounded-2xl border border-[#eaedff] overflow-hidden flex flex-col justify-between transition-shadow hover:shadow-md ${
                      isResolved ? 'opacity-80' : ''
                    }`}
                  >
                    <div>
                      <div className="relative w-full h-48 bg-[#f2f3ff] overflow-hidden group flex items-center justify-center">
                        <span
                          className="material-symbols-outlined text-[40px] text-[#c5c6cd] select-none"
                          aria-hidden="true"
                        >
                          inventory_2
                        </span>
                        <img
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          src={item.imageUrl}
                          onError={(e) => {
                            (e.target as HTMLImageElement).classList.add('hidden');
                          }}
                        />
                        <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-[#091426]/80 backdrop-blur-sm text-white font-mono text-[11px] tabular-nums">
                          {item.id}
                        </div>
                      </div>

                      <div className="p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-[11.5px]">
                          <span className={`font-bold ${statusColor}`}>{statusText}</span>
                          <span className="text-[#45474c] truncate">{item.foundDate}</span>
                        </div>

                        <h3
                          className={`text-[15.5px] font-bold text-[#091426] leading-snug line-clamp-1 ${
                            isResolved ? 'line-through opacity-75' : ''
                          }`}
                        >
                          {item.title}
                        </h3>

                        <p className="text-[12.5px] text-[#45474c] line-clamp-2 leading-relaxed">
                          {item.publicDesc}
                        </p>

                        <div className="pt-1 flex items-center gap-1.5 text-[12px] text-[#45474c]">
                          <span className="material-symbols-outlined text-[15px] text-[#1d4ed8] shrink-0">
                            location_on
                          </span>
                          <span className="truncate">{item.location}</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 pt-0">
                      {isResolved ? (
                        <button
                          disabled
                          className="w-full py-2 px-4 rounded-xl bg-[#f2f3ff] text-[#45474c] font-semibold text-[13px] cursor-not-allowed"
                        >
                          Selesai
                        </button>
                      ) : isReadyPickup ? (
                        <button
                          onClick={() => onNavigate('activity')}
                          className="w-full py-2 px-4 rounded-xl bg-[#091426] text-[#6ffbbe] font-semibold text-[13px] hover:bg-[#1e293b] transition-colors cursor-pointer"
                        >
                          Tiket Ambil ({item.pickupCode || 'Posko'})
                        </button>
                      ) : isUnderReview ? (
                        <button
                          disabled
                          className="w-full py-2 px-4 rounded-xl bg-[#ffdad6]/70 text-[#ba1a1a] font-semibold text-[13px] cursor-not-allowed"
                        >
                          Sedang Ditinjau
                        </button>
                      ) : (
                        <button
                          onClick={() => onOpenClaim(item)}
                          className="w-full py-2 px-4 rounded-xl bg-[#1d4ed8] text-white font-semibold text-[13px] hover:bg-[#1d4ed8]/90 transition-colors cursor-pointer"
                        >
                          Ajukan Klaim
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Minimalist Bottom Action Band with Abstract Backdrop */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
        <div className="relative overflow-hidden rounded-3xl bg-[#091426] text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <BannerAbstractBackdrop dark />
          <div className="relative z-10 space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              Barang belum terdaftar di katalog?
            </h2>
            <p className="text-[13.5px] text-[#b7c4ff]">
              Buat laporan kehilangan atau catat barang temuan baru.
            </p>
          </div>
          <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigate('report-lost')}
              className="px-4 py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#1d4ed8]/90 text-white font-semibold text-[13px] transition-colors cursor-pointer whitespace-nowrap"
            >
              Lapor Kehilangan
            </button>
            <button
              onClick={() => onNavigate('report-found')}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#f2f3ff] text-[#091426] font-semibold text-[13px] transition-colors cursor-pointer whitespace-nowrap"
            >
              Lapor Penemuan
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
