import React, { useMemo } from 'react';
import { FoundItem, LostReport } from '../data/mockData';
import {
  DEFAULT_POSKO_CONTACT,
  buildMailtoUrl,
  buildWhatsAppUrl,
} from '../utils/contactService';
import { DirectContactContext } from './DirectContactModal';

interface PublicDashboardViewProps {
  foundItems: FoundItem[];
  lostReports: LostReport[];
  onGoToLogin: () => void;
  onOpenContact?: (ctx?: DirectContactContext) => void;
}

export const PublicDashboardView: React.FC<PublicDashboardViewProps> = ({
  foundItems,
  lostReports,
  onGoToLogin,
  onOpenContact,
}) => {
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

  const scrollToFlow = () => {
    const el = document.getElementById('public-posko-flow');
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
                Pantau statistik jumlah barang temuan, laporan kehilangan, dan status pengembalian secara terbuka. Daftar barang dan pengajuan klaim hanya dapat diakses setelah masuk menggunakan akun SSO kampus Anda.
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
                  onClick={scrollToFlow}
                  className="px-4 py-2.5 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] font-bold text-[13.5px] border border-[#dae2fd] transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px] text-[#1d4ed8]">
                    location_on
                  </span>
                  <span>Alur &amp; Lokasi Posko</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 grid grid-cols-1 gap-2.5">
              <div className="p-3.5 rounded-2xl bg-[#f2f3ff] border border-[#eaedff] flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#091426] text-white flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]">lock_reset</span>
                </div>
                <div>
                  <h2 className="text-[13px] font-bold text-[#091426]">Privasi Data Terjaga</h2>
                  <p className="text-[11.5px] text-[#45474c]">
                    Detail barang dan ciri rahasia hanya dibuka untuk civitas terautentikasi.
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

        {/* Compact Alur Layanan & Lokasi Posko Resmi */}
        <section id="public-posko-flow" className="grid grid-cols-1 lg:grid-cols-12 gap-5 scroll-mt-24">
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
                  Masuk atau daftar akun SSO untuk melihat katalog temuan &amp; melapor.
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
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={buildWhatsAppUrl(
                    DEFAULT_POSKO_CONTACT.whatsapp,
                    'Halo Posko K3L Kembali Pulang, saya ingin menanyakan layanan barang hilang/temuan kampus.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2 px-3 rounded-xl bg-[#00a472] hover:bg-[#008c61] text-white text-[12px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">chat</span>
                  <span>WhatsApp Posko</span>
                </a>
                <a
                  href={buildMailtoUrl(
                    DEFAULT_POSKO_CONTACT.email,
                    '[Kembali Pulang] Pertanyaan Layanan Posko K3L',
                    'Halo Petugas Posko K3L,\n\nSaya ingin menanyakan layanan barang temuan/hilang kampus.\n\nTerima kasih.'
                  )}
                  className="py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[12px] font-bold inline-flex items-center justify-center gap-1.5 border border-white/15 transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">mail</span>
                  <span>Email Posko</span>
                </a>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onGoToLogin}
                  className="flex-1 py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#1d4ed8]/90 text-white text-[13px] font-bold transition-colors cursor-pointer"
                >
                  Masuk / Daftar Sekarang
                </button>
                {onOpenContact && (
                  <button
                    type="button"
                    onClick={() => onOpenContact()}
                    title="Tulis pesan terstruktur ke WhatsApp atau Email Posko"
                    className="py-2.5 px-3 rounded-xl bg-white text-[#091426] hover:bg-[#e2e7ff] text-[12px] font-bold transition-colors cursor-pointer inline-flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[16px] text-[#1d4ed8]">
                      edit_note
                    </span>
                    <span>Tulis Pesan</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
