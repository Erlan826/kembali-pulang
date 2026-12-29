import React, { useMemo } from 'react';
import { FoundItem, LostReport } from '../data/mockData';
import {
  DEFAULT_POSKO_CONTACT,
  buildMailtoUrl,
  buildWhatsAppUrl,
} from '../utils/contactService';
import { DirectContactContext } from './DirectContactModal';
import {
  BannerAbstractBackdrop,
  CategoryDistributionBar,
} from './AbstractVisuals';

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
      recoveryPct,
      categoryEntries: Object.entries(categoryCounts),
    };
  }, [foundItems, lostReports]);

  const scrollToFlow = () => {
    document.getElementById('public-posko-flow')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Minimalist Hero */}
        <section className="bg-white rounded-3xl border border-[#eaedff] p-6 sm:p-10">
          <div className="max-w-2xl space-y-5">
            <p className="text-[12px] font-semibold text-[#1d4ed8]">
              Layanan Temuan Kampus · K3L &amp; Kemahasiswaan
            </p>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#091426] tracking-tight leading-[1.15] text-balance">
              Barang Hilang Kampus, Kembali Lebih Cepat.
            </h1>

            <p className="text-[15px] text-[#45474c] leading-relaxed max-w-lg">
              Pantau statistik temuan secara terbuka. Masuk akun SSO untuk melihat katalog &amp; mengajukan klaim.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onGoToLogin}
                className="px-5 py-2.5 rounded-xl bg-[#091426] hover:bg-[#1d4ed8] text-white font-bold text-[13.5px] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]">login</span>
                <span>Masuk / Daftar</span>
              </button>
              <button
                type="button"
                onClick={scrollToFlow}
                className="px-4 py-2.5 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] font-semibold text-[13.5px] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px] text-[#1d4ed8]">
                  location_on
                </span>
                <span>Lokasi Posko</span>
              </button>
            </div>
          </div>
        </section>

        {/* Minimalist Real-Time Stats */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-[#091426]">Statistik Hari Ini</h2>
            <span className="text-[12px] text-[#45474c]">Data Real-Time</span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-[#eaedff] flex items-center justify-between">
              <div>
                <span className="text-[12px] text-[#45474c] block">Ditemukan</span>
                <span className="text-3xl font-extrabold text-[#091426] tabular-nums mt-1 block">
                  {liveStats.totalFound}
                </span>
                <span className="text-[11px] text-[#1d4ed8] font-semibold mt-1 block tabular-nums">
                  {liveStats.readyToClaim} siap klaim
                </span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-[#f2f3ff] text-[#1d4ed8] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]">inventory_2</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#eaedff] flex items-center justify-between">
              <div>
                <span className="text-[12px] text-[#45474c] block">Hilang Aktif</span>
                <span className="text-3xl font-extrabold text-[#ba1a1a] tabular-nums mt-1 block">
                  {liveStats.activeLost}
                </span>
                <span className="text-[11px] text-[#45474c] mt-1 block">Dalam pantauan</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-[#ffdad6]/50 text-[#ba1a1a] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]">campaign</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#eaedff] flex items-center justify-between">
              <div>
                <span className="text-[12px] text-[#45474c] block">Verifikasi</span>
                <span className="text-3xl font-extrabold text-[#1d4ed8] tabular-nums mt-1 block">
                  {liveStats.inVerification}
                </span>
                <span className="text-[11px] text-[#45474c] mt-1 block">Audit loket</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-[#f2f3ff] text-[#1d4ed8] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]">fact_check</span>
              </div>
            </div>

            <div className="bg-[#091426] text-white p-5 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[12px] text-[#b7c4ff] block">Dikembalikan</span>
                <span className="text-3xl font-extrabold text-white tabular-nums mt-1 block">
                  {liveStats.completedReturned}
                </span>
                <span className="text-[11px] text-[#6ffbbe] font-semibold mt-1 block tabular-nums">
                  {liveStats.recoveryPct}% tuntas
                </span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white/10 text-[#6ffbbe] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]">task_alt</span>
              </div>
            </div>
          </div>

          <CategoryDistributionBar entries={liveStats.categoryEntries} />
        </section>

        {/* Minimalist Visual Flow & Posko Card */}
        <section id="public-posko-flow" className="grid grid-cols-1 lg:grid-cols-12 gap-5 scroll-mt-24">
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-[#eaedff] flex flex-col justify-between gap-5">
            <h2 className="text-[16px] font-bold text-[#091426]">Alur Pengambilan</h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-[#f2f3ff] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-mono font-bold text-[#1d4ed8]">01</span>
                  <span className="material-symbols-outlined text-[20px] text-[#091426]">login</span>
                </div>
                <p className="text-[14px] font-bold text-[#091426]">Masuk SSO</p>
                <p className="text-[12px] text-[#45474c]">Cek katalog &amp; klaim</p>
              </div>

              <div className="p-4 rounded-xl bg-[#f2f3ff] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-mono font-bold text-[#1d4ed8]">02</span>
                  <span className="material-symbols-outlined text-[20px] text-[#091426]">
                    verified_user
                  </span>
                </div>
                <p className="text-[14px] font-bold text-[#091426]">Cocokkan Ciri</p>
                <p className="text-[12px] text-[#45474c]">Validasi petugas</p>
              </div>

              <div className="p-4 rounded-xl bg-[#f2f3ff] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-mono font-bold text-[#1d4ed8]">03</span>
                  <span className="material-symbols-outlined text-[20px] text-[#091426]">
                    qr_code_2
                  </span>
                </div>
                <p className="text-[14px] font-bold text-[#091426]">Ambil di Posko</p>
                <p className="text-[12px] text-[#45474c]">KTM asli + QR</p>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden lg:col-span-5 bg-[#091426] text-white p-6 rounded-2xl flex flex-col justify-between gap-5">
            <BannerAbstractBackdrop dark />
            <div className="relative z-10 space-y-1.5">
              <span className="text-[12px] font-semibold text-[#6ffbbe] block">
                Posko Utama K3L
              </span>
              <h3 className="text-[18px] font-bold">Perpustakaan Pusat Lt. 1</h3>
              <p className="text-[13px] text-[#b7c4ff]">
                Sen–Jum 08.00–16.30 · Sab 09.00–13.00 WIB
              </p>
            </div>

            <div className="relative z-10 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={buildWhatsAppUrl(
                    DEFAULT_POSKO_CONTACT.whatsapp,
                    'Halo Posko K3L Kembali Pulang, saya ingin menanyakan layanan barang kampus.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2 px-3 rounded-xl bg-[#00a472] hover:bg-[#008c61] text-white text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">chat</span>
                  <span>WhatsApp</span>
                </a>
                <a
                  href={buildMailtoUrl(
                    DEFAULT_POSKO_CONTACT.email,
                    '[Kembali Pulang] Pertanyaan Posko K3L',
                    'Halo Petugas Posko K3L,\n\nSaya ingin menanyakan layanan barang temuan/hilang kampus.'
                  )}
                  className="py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">mail</span>
                  <span>Email</span>
                </a>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onGoToLogin}
                  className="flex-1 py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#1d4ed8]/90 text-white text-[13px] font-bold transition-colors cursor-pointer"
                >
                  Masuk / Daftar
                </button>
                {onOpenContact && (
                  <button
                    type="button"
                    onClick={() => onOpenContact()}
                    title="Tulis pesan ke WhatsApp atau Email Posko"
                    className="py-2.5 px-3.5 rounded-xl bg-white text-[#091426] hover:bg-[#e2e7ff] text-[12.5px] font-bold transition-colors cursor-pointer inline-flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[16px] text-[#1d4ed8]">
                      edit_note
                    </span>
                    <span>Pesan</span>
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
