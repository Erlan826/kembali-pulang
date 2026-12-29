import React, { useEffect, useState } from 'react';
import { FoundItem, LostReport } from '../data/mockData';
import {
  DEFAULT_POSKO_CONTACT,
  buildMailtoUrl,
  buildWhatsAppUrl,
} from '../utils/contactService';
import { DirectContactContext } from './DirectContactModal';
import { EmptyStateAbstract } from './AbstractVisuals';

interface ActivityViewProps {
  onNavigate: (view: string, itemId?: string) => void;
  foundItems: FoundItem[];
  lostReports: LostReport[];
  onCancelLostReport: (id: string) => void;
  onSubmitQuickClaim?: (itemId: string, secretAnswer: string) => void;
  onOpenContact?: (ctx?: DirectContactContext) => void;
}

const PROGRESS_STEPS = [
  { key: 'dilaporkan', label: 'Dilaporkan' },
  { key: 'diverifikasi', label: 'Terverifikasi' },
  { key: 'dalam_klaim', label: 'Audit Klaim' },
  { key: 'siap_ambil', label: 'Siap Ambil' },
  { key: 'selesai', label: 'Selesai' },
];

function getStepIndex(status: FoundItem['status']): number {
  const idx = PROGRESS_STEPS.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : 0;
}

export const ActivityView: React.FC<ActivityViewProps> = ({
  onNavigate,
  foundItems,
  lostReports,
  onCancelLostReport,
  onSubmitQuickClaim,
  onOpenContact,
}) => {
  const [activeTab, setActiveTab] = useState<'laporan' | 'klaim' | 'riwayat'>('laporan');
  const [selectedClaimItem, setSelectedClaimItem] = useState<FoundItem | null>(null);
  const [isClaimModalOpen, setIsClaimModalOpen] = useState(false);
  const [secretAnswer, setSecretAnswer] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<{ title: string; desc: string } | null>(null);

  useEffect(() => {
    if (!isClaimModalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsClaimModalOpen(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isClaimModalOpen]);

  const activeClaims = foundItems.filter(
    (i) => i.status === 'dalam_klaim' || i.status === 'siap_ambil'
  );
  const completedItems = foundItems.filter((i) => i.status === 'selesai');
  const waitingReportsCount = lostReports.filter((r) => r.status === 'menunggu').length;
  const featuredClaim = activeClaims[0] ?? null;

  const triggerToast = (title: string, desc: string) => {
    setToastMsg({ title, desc });
    window.setTimeout(() => setToastMsg(null), 4000);
  };

  const openClaimModal = (item: FoundItem) => {
    setSelectedClaimItem(item);
    setSecretAnswer('');
    setModalError(null);
    setIsClaimModalOpen(true);
  };

  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClaimItem) return;
    if (secretAnswer.trim().length < 15) {
      setModalError('Minimal 15 karakter untuk deskripsi ciri khusus rahasia.');
      return;
    }
    setModalError(null);
    if (onSubmitQuickClaim) {
      onSubmitQuickClaim(selectedClaimItem.id, secretAnswer.trim());
    }
    setIsClaimModalOpen(false);
    setSecretAnswer('');
    triggerToast(
      'Klaim Diperbarui',
      `Data verifikasi untuk #${selectedClaimItem.id} diteruskan ke Koordinator Posko.`
    );
  };

  const openPoskoContact = (ctx?: DirectContactContext) => {
    if (onOpenContact) {
      onOpenContact(ctx);
    } else {
      triggerToast('Kontak Posko K3L', `WhatsApp ${DEFAULT_POSKO_CONTACT.whatsapp}`);
    }
  };

  const featuredStepIdx = featuredClaim ? getStepIndex(featuredClaim.status) : 0;

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#1d4ed8]">
            Pelacakan &amp; Klaim
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#091426] tracking-tight mt-0.5">
            Aktivitas Saya
          </h1>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-auto flex-wrap">
          <div className="flex items-center gap-3.5 px-4 py-2 rounded-xl bg-white border border-[#eaedff] text-[12px]">
            <span className="inline-flex items-baseline gap-1">
              <strong className="text-[15px] font-extrabold text-[#091426] tabular-nums">
                {waitingReportsCount}
              </strong>
              <span className="text-[#45474c]">Menunggu</span>
            </span>
            <span className="h-3.5 w-px bg-[#eaedff]" />
            <span className="inline-flex items-baseline gap-1">
              <strong className="text-[15px] font-extrabold text-[#1d4ed8] tabular-nums">
                {activeClaims.length}
              </strong>
              <span className="text-[#45474c]">Klaim</span>
            </span>
            <span className="h-3.5 w-px bg-[#eaedff]" />
            <span className="inline-flex items-baseline gap-1">
              <strong className="text-[15px] font-extrabold text-[#00a472] tabular-nums">
                {completedItems.length}
              </strong>
              <span className="text-[#45474c]">Selesai</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('report-lost')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#091426] text-white hover:bg-[#1d4ed8] rounded-xl text-[13px] font-bold transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>Lapor Hilang</span>
          </button>
        </div>
      </header>

      {/* Featured Active Claim Tracker (Only shown when a real active claim exists) */}
      {featuredClaim && (
        <section className="bg-white rounded-2xl border border-[#eaedff] shadow-xs overflow-hidden">
          <div className="bg-[#091426] text-white px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-[#6ffbbe] shrink-0" />
              <span className="font-bold tracking-wide uppercase text-[11px]">
                Klaim Aktif Utama
              </span>
              <span className="text-white/40">·</span>
              <span className="font-mono text-[#dce1ff] truncate">
                #{featuredClaim.claimId || featuredClaim.id}
              </span>
            </div>
            {featuredClaim.pickupCode && (
              <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-white/10 text-[#6ffbbe]">
                Tiket: {featuredClaim.pickupCode}
              </span>
            )}
          </div>

          <div className="p-5 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="relative w-16 h-16 rounded-xl bg-[#f2f3ff] border border-[#eaedff] overflow-hidden shrink-0 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px] text-[#8590a6]">
                    inventory_2
                  </span>
                  <img
                    src={featuredClaim.imageUrl}
                    alt={featuredClaim.title}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).classList.add('hidden');
                    }}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <span className="inline-block text-[11px] font-bold text-[#1d4ed8]">
                    {featuredClaim.statusLabel}
                  </span>
                  <h2 className="text-[17px] font-extrabold text-[#091426] truncate">
                    {featuredClaim.title}
                  </h2>
                  <p className="text-[12px] text-[#45474c] truncate">
                    {featuredClaim.storageLocation}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openClaimModal(featuredClaim)}
                  className="px-3.5 py-2 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] text-[12.5px] font-bold border border-[#eaedff] transition-colors cursor-pointer"
                >
                  Perbarui Bukti
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openPoskoContact({
                      referenceId: featuredClaim.claimId || featuredClaim.id,
                      itemTitle: featuredClaim.title,
                    })
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#00a472] hover:bg-[#008c61] text-white text-[12.5px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">chat</span>
                  <span>Hubungi Posko</span>
                </button>
              </div>
            </div>

            {/* Clean Slim Horizontal Progress Bar */}
            <ol className="grid grid-cols-5 gap-2">
              {PROGRESS_STEPS.map((step, idx) => {
                const isDone = idx < featuredStepIdx;
                const isCurrent = idx === featuredStepIdx;
                return (
                  <li key={step.key} className="space-y-1.5">
                    <div
                      className={`h-1.5 rounded-full transition-colors ${
                        isDone
                          ? 'bg-[#00a472]'
                          : isCurrent
                          ? 'bg-[#1d4ed8]'
                          : 'bg-[#eaedff]'
                      }`}
                    />
                    <div className="flex items-center gap-1 text-[11px] truncate">
                      <span
                        className={`font-mono text-[10px] font-bold ${
                          isDone
                            ? 'text-[#00a472]'
                            : isCurrent
                            ? 'text-[#1d4ed8]'
                            : 'text-[#8590a6]'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <span
                        className={`truncate hidden sm:inline ${
                          isCurrent
                            ? 'font-bold text-[#091426]'
                            : isDone
                            ? 'font-semibold text-[#131b2e]'
                            : 'text-[#8590a6]'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      )}

      {/* Segmented Navigation Tabs */}
      <div className="flex items-center justify-between gap-4 border-b border-[#eaedff] pb-3">
        <div
          role="tablist"
          aria-label="Filter aktivitas"
          className="inline-flex items-center p-1 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[13px] font-semibold"
        >
          {[
            { id: 'laporan' as const, label: 'Laporan', count: lostReports.length },
            { id: 'klaim' as const, label: 'Klaim', count: activeClaims.length },
            { id: 'riwayat' as const, label: 'Selesai', count: completedItems.length },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-1.5 rounded-lg transition-all flex items-center gap-2 cursor-pointer ${
                  active
                    ? 'bg-white text-[#091426] font-bold shadow-xs'
                    : 'text-[#45474c] hover:text-[#131b2e]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-70">{tab.count}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onNavigate('smart-match')}
          className="hidden sm:inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#1d4ed8] hover:underline cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]">psychology</span>
          <span>Cek Kecocokan Posko</span>
        </button>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List (8 Cols) */}
        <section className="lg:col-span-8 space-y-3">
          {activeTab === 'laporan' && (
            <>
              {lostReports.length === 0 ? (
                <div className="p-10 rounded-2xl bg-white border border-[#eaedff] text-center space-y-3">
                  <EmptyStateAbstract />
                  <p className="text-[14px] font-bold text-[#091426]">
                    Belum ada laporan kehilangan
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('report-lost')}
                    className="px-4 py-2 rounded-xl bg-[#091426] hover:bg-[#1d4ed8] text-white text-[13px] font-bold transition-colors cursor-pointer"
                  >
                    Buat Laporan Baru
                  </button>
                </div>
              ) : (
                lostReports.map((report) => {
                  const isDone = report.status === 'selesai';
                  const isMatched = report.status === 'cocok';
                  return (
                    <article
                      key={report.id}
                      className="p-4 sm:p-5 rounded-2xl bg-white border border-[#eaedff] space-y-3 hover:border-[#dae2fd] transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative w-12 h-12 rounded-xl bg-[#f2f3ff] overflow-hidden shrink-0 border border-[#eaedff] flex items-center justify-center text-[#1d4ed8]">
                            <span className="material-symbols-outlined text-[22px]">
                              inventory_2
                            </span>
                            {report.imageUrl && (
                              <img
                                className="absolute inset-0 w-full h-full object-cover"
                                src={report.imageUrl}
                                alt={report.title}
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).classList.add('hidden');
                                }}
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 text-[11.5px] text-[#45474c]">
                              <span className="font-mono font-semibold">{report.id}</span>
                              <span>·</span>
                              <span className="truncate">
                                {report.locationLabel || report.location}
                              </span>
                            </div>
                            <h3 className="text-[15px] font-bold text-[#091426] truncate">
                              {report.title}
                            </h3>
                          </div>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 self-start sm:self-center ${
                            isDone
                              ? 'bg-[#00301e] text-[#6ffbbe]'
                              : isMatched
                              ? 'bg-[#dce1ff] text-[#001551]'
                              : 'bg-[#f2f3ff] text-[#45474c]'
                          }`}
                        >
                          {report.statusLabel ||
                            (isDone
                              ? 'Dikembalikan'
                              : isMatched
                              ? 'Cocok di Posko'
                              : 'Menunggu')}
                        </span>
                      </div>

                      <p className="text-[13px] text-[#45474c] leading-relaxed line-clamp-2">
                        {report.publicDesc}
                      </p>

                      <div className="pt-2.5 border-t border-[#f2f3ff] flex flex-wrap items-center justify-between gap-2 text-[12px]">
                        <span className="text-[#45474c] flex items-center gap-1.5 min-w-0 truncate">
                          <span className="material-symbols-outlined text-[15px] text-[#1d4ed8] shrink-0">
                            {isDone ? 'task_alt' : isMatched ? 'inventory_2' : 'schedule'}
                          </span>
                          <span className="truncate">
                            {isDone
                              ? report.handlerNote || 'Serah terima selesai'
                              : report.storageOrNote || 'Pencocokan otomatis aktif'}
                          </span>
                        </span>

                        {!isDone &&
                          (isMatched ? (
                            <button
                              type="button"
                              onClick={() => onNavigate('catalog')}
                              className="text-[#1d4ed8] font-bold hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
                            >
                              <span>Lihat Katalog</span>
                              <span className="material-symbols-outlined text-[14px]">
                                arrow_forward
                              </span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                onCancelLostReport(report.id);
                                triggerToast(
                                  'Laporan Dibatalkan',
                                  `Laporan ${report.id} dihapus dari daftar aktif.`
                                );
                              }}
                              className="text-[#ba1a1a] font-bold hover:underline cursor-pointer shrink-0"
                            >
                              Batalkan
                            </button>
                          ))}
                      </div>
                    </article>
                  );
                })
              )}
            </>
          )}

          {activeTab === 'klaim' && (
            <>
              {activeClaims.length === 0 ? (
                <div className="p-10 rounded-2xl bg-white border border-[#eaedff] text-center space-y-3">
                  <EmptyStateAbstract />
                  <p className="text-[14px] font-bold text-[#091426]">Belum ada klaim aktif</p>
                  <button
                    type="button"
                    onClick={() => onNavigate('catalog')}
                    className="px-4 py-2 rounded-xl bg-[#091426] hover:bg-[#1d4ed8] text-white text-[13px] font-bold transition-colors cursor-pointer"
                  >
                    Jelajahi Katalog
                  </button>
                </div>
              ) : (
                activeClaims.map((item) => {
                  const isReady = item.status === 'siap_ambil';
                  return (
                    <article
                      key={item.id}
                      className="p-4 sm:p-5 rounded-2xl bg-white border border-[#eaedff] space-y-3 hover:border-[#dae2fd] transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative w-14 h-14 rounded-xl bg-[#f2f3ff] border border-[#eaedff] overflow-hidden shrink-0 flex items-center justify-center">
                            <span className="material-symbols-outlined text-[22px] text-[#8590a6]">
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
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 text-[11.5px] font-mono text-[#1d4ed8] font-bold">
                              <span>#{item.id}</span>
                              {item.claimId && <span>· {item.claimId}</span>}
                            </div>
                            <h3 className="text-[15px] font-bold text-[#091426] truncate">
                              {item.title}
                            </h3>
                            <p className="text-[12px] text-[#45474c] truncate">
                              {item.storageLocation}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold self-start sm:self-center shrink-0 ${
                            isReady
                              ? 'bg-[#00301e] text-[#6ffbbe]'
                              : 'bg-[#dce1ff] text-[#001551]'
                          }`}
                        >
                          {item.statusLabel}
                        </span>
                      </div>

                      <div className="pt-2.5 border-t border-[#f2f3ff] flex flex-wrap items-center justify-between gap-2 text-[12px]">
                        <span className="font-mono text-[#45474c]">
                          {item.pickupCode ? `Tiket Ambil: ${item.pickupCode}` : 'Menunggu validasi petugas'}
                        </span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => openClaimModal(item)}
                            className="text-[#1d4ed8] font-bold hover:underline cursor-pointer"
                          >
                            Perbarui Bukti
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              openPoskoContact({
                                referenceId: item.claimId || item.id,
                                itemTitle: item.title,
                              })
                            }
                            className="text-[#00a472] font-bold hover:underline cursor-pointer"
                          >
                            Hubungi Posko
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </>
          )}

          {activeTab === 'riwayat' && (
            <>
              {completedItems.length === 0 ? (
                <div className="p-10 rounded-2xl bg-white border border-[#eaedff] text-center space-y-2">
                  <EmptyStateAbstract />
                  <p className="text-[14px] font-bold text-[#091426]">
                    Belum ada riwayat pengembalian
                  </p>
                </div>
              ) : (
                completedItems.map((item) => {
                  const docRef = item.bastNumber?.replace(/BAST/gi, 'BAP');
                  return (
                    <article
                      key={item.id}
                      className="p-4 sm:p-5 rounded-2xl bg-white border border-[#eaedff] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative w-12 h-12 rounded-xl bg-[#f2f3ff] border border-[#eaedff] overflow-hidden shrink-0 flex items-center justify-center">
                          <span className="material-symbols-outlined text-[20px] text-[#8590a6]">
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
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-[11.5px] font-mono text-[#45474c]">
                            <span>#{item.id}</span>
                            {docRef && (
                              <>
                                <span>·</span>
                                <span className="truncate">{docRef}</span>
                              </>
                            )}
                          </div>
                          <h3 className="text-[15px] font-bold text-[#091426] truncate">
                            {item.title}
                          </h3>
                          <p className="text-[12px] text-[#45474c] truncate">{item.location}</p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#00301e] text-[#6ffbbe] text-[11px] font-bold self-start sm:self-center shrink-0">
                        {item.statusLabel}
                      </span>
                    </article>
                  );
                })
              )}
            </>
          )}
        </section>

        {/* Right Sticky Sidebar (4 Cols) */}
        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
          {/* Concise Validation Steps */}
          <div className="p-5 rounded-2xl bg-[#f2f3ff] border border-[#eaedff] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#091426] uppercase tracking-wider">
                Alur Validasi
              </span>
              <span className="material-symbols-outlined text-[18px] text-[#1d4ed8]">verified</span>
            </div>
            <ul className="space-y-2 text-[12.5px] text-[#131b2e]">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1d4ed8] shrink-0" />
                <span>Cocokkan ciri rahasia barang</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1d4ed8] shrink-0" />
                <span>Bawa bukti &amp; KTM/KTP asli</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00a472] shrink-0" />
                <span>Tanda tangan di loket posko</span>
              </li>
            </ul>
            <div className="pt-2.5 border-t border-[#dae2fd] flex items-center justify-between gap-2 text-[12.5px] font-bold">
              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="text-[#1d4ed8] hover:underline cursor-pointer"
              >
                Buka Katalog
              </button>
              <button
                type="button"
                onClick={() => onNavigate('smart-match')}
                className="text-[#091426] hover:text-[#1d4ed8] cursor-pointer"
              >
                Kecocokan →
              </button>
            </div>
          </div>

          {/* Posko Reference Card */}
          <div className="p-5 rounded-2xl bg-white border border-[#eaedff] space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-bold text-[#091426]">Posko Penyerahan</h3>
              <span className="text-[11px] font-bold text-[#00a472]">s.d. 16.30 WIB</span>
            </div>

            <div className="relative w-full h-32 rounded-xl bg-[#f2f3ff] border border-[#eaedff] overflow-hidden flex items-center justify-center">
              <span className="material-symbols-outlined text-[28px] text-[#8590a6]">
                location_on
              </span>
              <img
                className="absolute inset-0 w-full h-full object-cover"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuA4LJCshThwwj7YmuKQfwhwRGNzD-j6j7LmfgX6Yw4ZGUN0Sp9cxHw3VCqq0lB4GLqJD_ftqlcxEc9ouKqZx-ougX1i2W7ZWq6eVylzfXWzCNQUs1JRnNoQSq71W55cVPAyt418Sor-XInlkyPqOcL1Pc0smIuTfxr0jVxMEDV8ft-N9qi0wG3uyfUzB7lr_2s6AwJTNw9LEcN4d9wrLVh7vt4y4hbXKF2oBzihRXU"
                alt="Lokasi Posko Perpustakaan Pusat"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).classList.add('hidden');
                }}
              />
            </div>

            <div className="text-[12px] space-y-0.5">
              <p className="font-bold text-[#091426]">Loket 1 · Perpustakaan Pusat Lt. 1</p>
              <p className="text-[#45474c]">Sayap Selatan, siapkan KTM/KTP asli.</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={buildWhatsAppUrl(
                  DEFAULT_POSKO_CONTACT.whatsapp,
                  'Halo Posko Loket 1 Perpustakaan Pusat, saya ingin mengonfirmasi status barang saya.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2 px-3 rounded-xl bg-[#00a472] hover:bg-[#008c61] text-white text-[12px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <span className="material-symbols-outlined text-[15px]">chat</span>
                <span>WhatsApp</span>
              </a>
              <a
                href={buildMailtoUrl(
                  DEFAULT_POSKO_CONTACT.email,
                  '[Kembali Pulang] Konfirmasi Posko Loket 1',
                  'Halo Petugas Loket 1 Posko K3L,\n\nSaya ingin menanyakan status barang saya.\n\nTerima kasih.'
                )}
                className="py-2 px-3 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] border border-[#dae2fd] text-[12px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <span className="material-symbols-outlined text-[15px] text-[#1d4ed8]">mail</span>
                <span>Email</span>
              </a>
            </div>
          </div>
        </aside>
      </div>

      {/* Modal Perbarui Bukti / Klaim */}
      {isClaimModalOpen && selectedClaimItem && (
        <div
          className="fixed inset-0 z-50 bg-[#091426]/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsClaimModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden border border-[#eaedff]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#091426] text-white px-5 py-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="block text-[10.5px] font-mono text-[#dce1ff]">
                  #{selectedClaimItem.id}
                </span>
                <h3 className="text-[15px] font-bold truncate">
                  Perbarui Bukti: {selectedClaimItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsClaimModalOpen(false)}
                aria-label="Tutup modal"
                className="p-1 rounded-lg text-[#8590a6] hover:text-white transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[22px]">close</span>
              </button>
            </div>

            <form onSubmit={handleModalSubmit} className="p-5 overflow-y-auto space-y-4">
              <div className="p-3 rounded-xl bg-[#f2f3ff] flex items-center gap-3 border border-[#eaedff]">
                <div className="relative w-12 h-12 rounded-lg bg-[#e2e7ff] overflow-hidden shrink-0 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px] text-[#8590a6]">
                    inventory_2
                  </span>
                  <img
                    src={selectedClaimItem.imageUrl}
                    alt={selectedClaimItem.title}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).classList.add('hidden');
                    }}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </div>
                <div className="text-[12px] min-w-0">
                  <p className="font-bold text-[#091426] truncate">{selectedClaimItem.title}</p>
                  <p className="text-[#45474c] truncate">{selectedClaimItem.storageLocation}</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[13px] font-bold text-[#091426]">
                  Ciri Rahasia Barang <span className="text-[#ba1a1a]">*</span>
                </label>
                <textarea
                  className="w-full p-3 rounded-xl bg-[#f2f3ff] text-[13px] text-[#131b2e] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1d4ed8] border border-[#eaedff]"
                  rows={4}
                  required
                  value={secretAnswer}
                  onChange={(e) => setSecretAnswer(e.target.value)}
                  placeholder="Contoh: stiker tersembunyi, goresan tertentu, nama Bluetooth, atau isi barang..."
                />
                {modalError && (
                  <p className="text-[12px] font-semibold text-[#ba1a1a]">{modalError}</p>
                )}
                <div className="flex justify-between text-[11px] text-[#45474c]">
                  <span>Diverifikasi langsung oleh petugas posko.</span>
                  <span className="font-mono font-bold tabular-nums">
                    {secretAnswer.length}/15 min
                  </span>
                </div>
              </div>

              <label className="flex items-start gap-2 p-3 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[12px] text-[#131b2e] cursor-pointer">
                <input type="checkbox" required className="mt-0.5" defaultChecked />
                <span>Saya menyatakan barang ini adalah milik sah pribadi saya.</span>
              </label>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#eaedff]">
                <button
                  type="button"
                  onClick={() => setIsClaimModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-[#45474c] hover:bg-[#f2f3ff] text-[13px] font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-[13px] font-bold cursor-pointer"
                >
                  Kirim Verifikasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#091426] text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 max-w-sm">
          <span className="material-symbols-outlined text-[#6ffbbe] text-[22px]">check_circle</span>
          <div className="text-[12.5px]">
            <p className="font-bold">{toastMsg.title}</p>
            <p className="text-[#dce1ff] text-[11.5px]">{toastMsg.desc}</p>
          </div>
        </div>
      )}
    </div>
  );
};
