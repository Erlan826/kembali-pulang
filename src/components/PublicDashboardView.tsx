import React, { useMemo, useState } from 'react';
import { FoundItem, LostReport } from '../data/mockData';

interface PublicDashboardViewProps {
  foundItems: FoundItem[];
  lostReports: LostReport[];
  onGoToLogin: () => void;
}

export const PublicDashboardView: React.FC<PublicDashboardViewProps> = ({
  foundItems,
  lostReports,
  onGoToLogin,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'ready' | 'process' | 'done'>('all');

  const liveStats = useMemo(() => {
    const totalFound = foundItems.length;
    const readyToClaim = foundItems.filter(
      (i) => i.status === 'diverifikasi' || i.status === 'dilaporkan'
    ).length;
    const inVerification = foundItems.filter(
      (i) => i.status === 'dalam_klaim' || i.status === 'siap_ambil'
    ).length;
    const completedReturned = foundItems.filter((i) => i.status === 'selesai').length;
    const activeLost = lostReports.filter((r) => r.status !== 'selesai').length;
    const recoveryPct =
      totalFound > 0 ? Math.round((completedReturned / totalFound) * 100) : 0;

    const categoryCounts: Record<string, number> = {};
    for (const item of foundItems) {
      categoryCounts[item.categoryLabel] = (categoryCounts[item.categoryLabel] || 0) + 1;
    }

    return {
      totalFound,
      readyToClaim,
      inVerification,
      completedReturned,
      activeLost,
      totalLost: lostReports.length,
      recoveryPct,
      categoryEntries: Object.entries(categoryCounts),
    };
  }, [foundItems, lostReports]);

  const publicItems = useMemo(() => {
    return foundItems.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (statusFilter === 'ready' && item.status !== 'diverifikasi' && item.status !== 'dilaporkan') {
        return false;
      }
      if (statusFilter === 'process' && item.status !== 'dalam_klaim' && item.status !== 'siap_ambil') {
        return false;
      }
      if (statusFilter === 'done' && item.status !== 'selesai') {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${item.title} ${item.location} ${item.categoryLabel} ${item.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [foundItems, categoryFilter, statusFilter, searchQuery]);

  const scrollToCatalog = () => {
    const el = document.getElementById('public-catalog-preview');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Compact Hero Banner */}
        <section className="bg-white rounded-3xl border border-[#eaedff] shadow-sm p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e2e7ff] text-[#131b2e] text-[11px] font-bold border border-[#dae2fd]">
                <span className="w-2 h-2 rounded-full bg-[#00a472] animate-pulse" />
                <span>Portal Publik Layanan Temuan Kampus • K3L &amp; Kemahasiswaan</span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#091426] tracking-tight leading-tight">
                Transparansi &amp; Pelacakan Barang Hilang Kampus Secara Terpadu
              </h1>

              <p className="text-[14px] sm:text-[15px] text-[#45474c] leading-relaxed max-w-2xl">
                Pantau jumlah barang temuan, status pengembalian, dan daftar inventaris posko secara terbuka. Ciri rahasia tetap disamarkan dan pengajuan klaim dilakukan setelah masuk sesuai peran akun Anda.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onGoToLogin}
                  className="px-5 py-2.5 rounded-xl bg-[#091426] hover:bg-[#1d4ed8] text-white font-bold text-[13.5px] shadow-md transition-all inline-flex items-center gap-2 cursor-pointer active:scale-95"
                >
                  <span className="material-symbols-outlined text-[18px]">login</span>
                  <span>Masuk / Daftar Akun</span>
                </button>
                <button
                  type="button"
                  onClick={scrollToCatalog}
                  className="px-4 py-2.5 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] font-bold text-[13.5px] border border-[#dae2fd] transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px] text-[#1d4ed8]">
                    inventory_2
                  </span>
                  <span>Lihat Daftar Temuan</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 grid grid-cols-1 gap-2.5">
              <div className="p-3.5 rounded-2xl bg-[#f2f3ff] border border-[#eaedff] flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#091426] text-white flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]">lock_reset</span>
                </div>
                <div>
                  <h2 className="text-[13px] font-bold text-[#091426]">Ciri Rahasia Terenkripsi</h2>
                  <p className="text-[11.5px] text-[#45474c]">
                    Ciri unik disembunyikan dari publik demi keamanan hak milik.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#f2f3ff] border border-[#eaedff] flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#1d4ed8] text-white flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]">badge</span>
                </div>
                <div>
                  <h2 className="text-[13px] font-bold text-[#091426]">Dashboard Terpisah Per Peran</h2>
                  <p className="text-[11.5px] text-[#45474c]">
                    Akses terisolasi untuk Mahasiswa, Petugas Posko, dan Admin K3L.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#f2f3ff] border border-[#eaedff] flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#dae2fd] text-[#091426] flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]">verified</span>
                </div>
                <div>
                  <h2 className="text-[13px] font-bold text-[#091426]">6 Posko Fisik &amp; BAST QR</h2>
                  <p className="text-[11.5px] text-[#45474c]">
                    Serah terima resmi di loket satpam dengan berita acara digital.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Real-Time Statistics Section */}
        <section className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[22px] text-[#1d4ed8]">
                bar_chart
              </span>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#091426]">
                Ringkasan Statistik Barang Kampus (Real-Time)
              </h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#e2e7ff] text-[#091426] text-[11px] font-bold uppercase tracking-wider">
              Data Publik Terbuka
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-[#eaedff] shadow-sm flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#45474c]">
                    Total Barang Ditemukan
                  </span>
                  <div className="text-3xl font-extrabold text-[#091426] mt-1">
                    {liveStats.totalFound}{' '}
                    <span className="text-sm font-semibold text-[#45474c]">Unit</span>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-[#dce1ff] text-[#1d4ed8]">
                  <span className="material-symbols-outlined text-[22px]">inventory_2</span>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#f2f3ff] text-[12px] font-bold text-[#1d4ed8]">
                {liveStats.readyToClaim} barang siap diklaim pemilik
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#eaedff] shadow-sm flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#45474c]">
                    Laporan Kehilangan Aktif
                  </span>
                  <div className="text-3xl font-extrabold text-[#ba1a1a] mt-1">
                    {liveStats.activeLost}{' '}
                    <span className="text-sm font-semibold text-[#45474c]">Laporan</span>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-[#ffdad6] text-[#ba1a1a]">
                  <span className="material-symbols-outlined text-[22px]">campaign</span>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#f2f3ff] text-[12px] font-semibold text-[#45474c]">
                Dari total {liveStats.totalLost} laporan tercatat
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#eaedff] shadow-sm flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#45474c]">
                    Dalam Verifikasi &amp; Loket
                  </span>
                  <div className="text-3xl font-extrabold text-[#1d4ed8] mt-1">
                    {liveStats.inVerification}{' '}
                    <span className="text-sm font-semibold text-[#45474c]">Kasus</span>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-[#f2f3ff] text-[#1d4ed8]">
                  <span className="material-symbols-outlined text-[22px]">fact_check</span>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#f2f3ff] text-[12px] font-semibold text-[#45474c]">
                Sedang diaudit atau siap serah terima
              </div>
            </div>

            <div className="bg-[#091426] text-white p-5 rounded-2xl shadow-md flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8590a6]">
                    Dikembalikan (Tuntas BAST)
                  </span>
                  <div className="text-3xl font-extrabold text-white mt-1">
                    {liveStats.completedReturned}{' '}
                    <span className="text-sm font-normal text-[#8590a6]">Unit</span>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-[#1e293b] text-[#6ffbbe]">
                  <span className="material-symbols-outlined text-[22px]">task_alt</span>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-white/10 text-[12px] font-bold text-[#6ffbbe]">
                Tingkat pemulihan sesi: {liveStats.recoveryPct}%
              </div>
            </div>
          </div>

          {liveStats.categoryEntries.length > 0 && (
            <div className="bg-white px-5 py-3.5 rounded-2xl border border-[#eaedff] flex flex-wrap items-center gap-2.5">
              <span className="text-[12px] font-bold text-[#45474c]">Sebaran Kategori:</span>
              {liveStats.categoryEntries.map(([label, count]) => (
                <span
                  key={label}
                  className="px-3 py-1 rounded-lg bg-[#f2f3ff] border border-[#eaedff] text-[12px] font-semibold text-[#091426]"
                >
                  {label}: <strong>{count}</strong>
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Public Read-Only Catalog Section */}
        <section id="public-catalog-preview" className="scroll-mt-24">
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#eaedff] shadow-sm space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#091426]">
                  Daftar Publik Barang Temuan Posko
                </h2>
                <p className="text-[13px] text-[#45474c]">
                  Periksa apakah barang Anda sudah diamankan petugas posko. Masuk / daftar akun untuk mengajukan klaim kepemilikan.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3 text-[#45474c] text-[18px] pointer-events-none">
                    search
                  </span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama barang / lokasi..."
                    className="pl-9 pr-4 py-2 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[13px] text-[#091426] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-3.5 py-2 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[13px] font-semibold text-[#091426] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8] cursor-pointer"
                >
                  <option value="all">Semua Kategori</option>
                  <option value="elektronik">Elektronik</option>
                  <option value="identitas">Dompet &amp; Kartu</option>
                  <option value="kunci">Kunci &amp; Akses</option>
                  <option value="buku">Buku &amp; Tas</option>
                  <option value="aksesoris">Aksesoris</option>
                  <option value="lainnya">Lain-lain</option>
                </select>
              </div>
            </div>

            {/* Quick Status Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#f2f3ff]">
              <div className="flex flex-wrap items-center gap-1.5 bg-[#f2f3ff] p-1 rounded-xl text-[12px] font-bold">
                {(
                  [
                    { id: 'all', label: 'Semua Status' },
                    { id: 'ready', label: 'Siap Diklaim' },
                    { id: 'process', label: 'Proses Klaim' },
                    { id: 'done', label: 'Dikembalikan' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      statusFilter === tab.id
                        ? 'bg-white text-[#091426] shadow-xs'
                        : 'text-[#45474c] hover:text-[#091426]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <span className="text-[12px] font-semibold text-[#45474c]">
                Menampilkan <strong>{publicItems.length}</strong> dari {foundItems.length} barang
              </span>
            </div>

            {publicItems.length === 0 ? (
              <div className="py-10 text-center space-y-3 bg-[#f2f3ff] rounded-xl">
                <p className="text-[13px] text-[#45474c]">
                  Tidak ada barang temuan yang sesuai dengan filter pencarian Anda.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCategoryFilter('all');
                    setStatusFilter('all');
                  }}
                  className="px-4 py-2 rounded-xl bg-white border border-[#dae2fd] text-[12px] font-bold text-[#091426] hover:bg-[#eaedff] cursor-pointer"
                >
                  Reset Filter
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {publicItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-[#faf8ff] border border-[#eaedff] overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow"
                  >
                    <div>
                      <div className="relative h-44 bg-[#eaedff]">
                        <img
                          src={item.imageUrl}
                          alt={item.imageAlt}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#091426]/85 text-white font-mono text-[11px] font-bold">
                          #{item.id}
                        </span>
                        <span
                          className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                            item.status === 'selesai'
                              ? 'bg-[#6ffbbe] text-[#002113]'
                              : item.status === 'dalam_klaim' || item.status === 'siap_ambil'
                              ? 'bg-[#dce1ff] text-[#001551]'
                              : 'bg-[#1d4ed8] text-white'
                          }`}
                        >
                          {item.statusLabel}
                        </span>
                      </div>

                      <div className="p-4 space-y-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#1d4ed8]">
                          {item.categoryLabel}
                        </span>
                        <h3 className="text-[15px] font-bold text-[#091426] leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-[12px] text-[#45474c] line-clamp-2">{item.publicDesc}</p>
                        <div className="pt-1 space-y-1 text-[11px] text-[#45474c]">
                          <div className="flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-[15px] text-[#1d4ed8]">
                              location_on
                            </span>
                            <span className="truncate">{item.location}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-[15px] text-[#45474c]">
                              schedule
                            </span>
                            <span>{item.foundDate}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 pt-0 space-y-2.5">
                      <div className="px-3 py-2 rounded-xl bg-[#f2f3ff] border border-[#eaedff] flex items-center gap-2 text-[11px] font-semibold text-[#45474c]">
                        <span className="material-symbols-outlined text-[15px] text-[#091426]">
                          lock
                        </span>
                        <span>Ciri rahasia disembunyikan (SSO Only)</span>
                      </div>

                      {item.status === 'selesai' ? (
                        <div className="w-full py-2.5 rounded-xl bg-[#eaedff] text-[#45474c] text-center text-[12px] font-bold">
                          Telah Diserahkan ke Pemilik
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={onGoToLogin}
                          className="w-full py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#1d4ed8]/90 text-white text-[12.5px] font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <span className="material-symbols-outlined text-[16px]">login</span>
                          <span>Masuk / Daftar untuk Klaim</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Compact Alur Layanan & Lokasi Posko Resmi */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-[#eaedff] shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#1d4ed8]">route</span>
              <h2 className="text-[16px] font-bold text-[#091426]">
                Alur Pengambilan &amp; Verifikasi Barang
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] space-y-1">
                <span className="text-[11px] font-mono font-bold text-[#1d4ed8]">01 • MASUK SSO</span>
                <p className="text-[13px] font-bold text-[#091426]">Login Akun Kampus</p>
                <p className="text-[11.5px] text-[#45474c]">
                  Masuk atau daftar akun SSO untuk mengajukan klaim atau lapor kehilangan.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] space-y-1">
                <span className="text-[11px] font-mono font-bold text-[#1d4ed8]">02 • VALIDASI</span>
                <p className="text-[13px] font-bold text-[#091426]">Verifikasi Ciri Rahasia</p>
                <p className="text-[11.5px] text-[#45474c]">
                  Petugas posko mencocokkan deskripsi khusus &amp; bukti kepemilikan.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] space-y-1">
                <span className="text-[11px] font-mono font-bold text-[#1d4ed8]">03 • BAST QR</span>
                <p className="text-[13px] font-bold text-[#091426]">Ambil di Posko Resmi</p>
                <p className="text-[11.5px] text-[#45474c]">
                  Tunjukkan KTM asli dan tanda tangani Berita Acara Serah Terima digital.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#091426] text-white p-6 rounded-2xl shadow-md flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[#6ffbbe]">
                <span className="material-symbols-outlined text-[20px]">location_on</span>
                <span className="text-[12px] font-bold uppercase tracking-wider">
                  Posko Penyerahan Fisik Utama
                </span>
              </div>
              <h3 className="text-[17px] font-bold">
                Loket 1 K3L — Perpustakaan Pusat Lt. 1
              </h3>
              <p className="text-[12.5px] text-[#8590a6] leading-relaxed">
                Senin–Jumat (08.00–16.30 WIB) • Sabtu (09.00–13.00 WIB). Posko Gerbang Utama &amp; Sayap Barat siaga 24 jam.
              </p>
            </div>
            <button
              type="button"
              onClick={onGoToLogin}
              className="w-full py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#1d4ed8]/90 text-white text-[13px] font-bold transition-colors cursor-pointer"
            >
              Masuk / Daftar Sekarang
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
