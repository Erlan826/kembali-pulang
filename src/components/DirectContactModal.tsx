import React, { useEffect, useMemo, useState } from 'react';
import {
  ContactChannel,
  POSKO_CONTACTS,
  buildGmailComposeUrl,
  buildMailtoUrl,
  buildWhatsAppUrl,
} from '../utils/contactService';

export interface DirectContactContext {
  recipientName?: string;
  recipientRole?: string;
  whatsapp?: string;
  email?: string;
  referenceId?: string;
  itemTitle?: string;
  presetSubject?: string;
  presetMessage?: string;
}

interface DirectContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  context?: DirectContactContext | null;
  senderName?: string;
  senderNim?: string;
}

interface MessageTemplate {
  id: string;
  label: string;
  subject: (ctx?: DirectContactContext | null) => string;
  body: (ctx?: DirectContactContext | null, senderName?: string, senderNim?: string) => string;
}

const TEMPLATES: MessageTemplate[] = [
  {
    id: 'status',
    label: 'Tanya Status Barang / Klaim',
    subject: (ctx) =>
      ctx?.referenceId
        ? `[Kembali Pulang] Informasi Status ${ctx.referenceId} - ${ctx.itemTitle || 'Barang Kampus'}`
        : '[Kembali Pulang] Tanya Status Barang Temuan / Klaim',
    body: (ctx, senderName, senderNim) => {
      const identity = senderName
        ? `${senderName}${senderNim ? ` (NIM ${senderNim})` : ''}`
        : 'Civitas Akademika';
      const refPart = ctx?.referenceId
        ? `terkait berkas ${ctx.referenceId}${ctx.itemTitle ? ` (${ctx.itemTitle})` : ''}`
        : 'mengenai layanan barang temuan di Posko K3L';
      return `Halo Petugas Posko Kembali Pulang,\n\nSaya ${identity} ingin menanyakan perkembangan ${refPart}.\n\nMohon informasinya mengenai jadwal verifikasi/pengambilan di loket.\n\nTerima kasih.`;
    },
  },
  {
    id: 'pickup',
    label: 'Konfirmasi Pengambilan Loket',
    subject: (ctx) =>
      ctx?.referenceId
        ? `[Kembali Pulang] Konfirmasi Pengambilan Fisik ${ctx.referenceId}`
        : '[Kembali Pulang] Konfirmasi Jadwal Pengambilan Barang',
    body: (ctx, senderName, senderNim) => {
      const identity = senderName
        ? `${senderName}${senderNim ? ` (NIM ${senderNim})` : ''}`
        : 'Pemilik Barang';
      const refPart = ctx?.referenceId
        ? ` untuk ${ctx.itemTitle || 'barang'} (${ctx.referenceId})`
        : '';
      return `Halo Petugas Posko K3L,\n\nSaya ${identity} berencana datang ke loket posko untuk proses verifikasi fisik dan serah terima barang${refPart}.\n\nSaya akan membawa KTM/identitas asli. Mohon konfirmasi ketersediaan petugas loket.\n\nTerima kasih.`;
    },
  },
  {
    id: 'urgent',
    label: 'Laporan Darurat / Kehilangan Mendesak',
    subject: () => '[DARURAT - Kembali Pulang] Laporan Kehilangan Barang Bernilai Tinggi',
    body: (_ctx, senderName, senderNim) => {
      const identity = senderName
        ? `${senderName}${senderNim ? ` (NIM ${senderNim})` : ''}`
        : 'Pelapor';
      return `Halo Posko Keamanan K3L,\n\nSaya ${identity} baru saja mengalami kehilangan barang penting di lingkungan kampus.\n\n- Nama Barang: \n- Lokasi Terakhir: \n- Perkiraan Waktu: \n\nMohon bantuan pengecekan apabila ada barang serupa yang diserahkan ke posko.\n\nTerima kasih.`;
    },
  },
  {
    id: 'custom',
    label: 'Tulis Pesan Bebas',
    subject: (ctx) => ctx?.presetSubject || '[Kembali Pulang] Layanan Bantuan Posko K3L',
    body: (ctx) =>
      ctx?.presetMessage ||
      'Halo Tim Posko Kembali Pulang,\n\nSaya ingin menyampaikan pertanyaan/konfirmasi sebagai berikut:\n\n',
  },
];

export const DirectContactModal: React.FC<DirectContactModalProps> = ({
  isOpen,
  onClose,
  context,
  senderName,
  senderNim,
}) => {
  const hasCustomRecipient = Boolean(context?.whatsapp || context?.email);

  const channels: ContactChannel[] = useMemo(() => {
    if (!hasCustomRecipient) return POSKO_CONTACTS;
    const customChannel: ContactChannel = {
      id: 'custom-recipient',
      label: context?.recipientName || 'Kontak Terkait',
      roleOrLocation: context?.recipientRole || 'Pihak Terkait Kasus / Laporan',
      whatsapp: context?.whatsapp || POSKO_CONTACTS[0].whatsapp,
      email: context?.email || POSKO_CONTACTS[0].email,
      hours: 'Kontak langsung sesuai data tercatat pada sistem',
    };
    return [customChannel, ...POSKO_CONTACTS];
  }, [hasCustomRecipient, context]);

  const [selectedChannelId, setSelectedChannelId] = useState<string>(channels[0].id);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    context?.presetMessage ? 'custom' : 'status'
  );
  const [subject, setSubject] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [copiedType, setCopiedType] = useState<'wa' | 'email' | 'text' | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const firstId = hasCustomRecipient ? 'custom-recipient' : POSKO_CONTACTS[0].id;
    setSelectedChannelId(firstId);
    const initialTemplateId = context?.presetMessage ? 'custom' : 'status';
    setSelectedTemplateId(initialTemplateId);
    const tpl = TEMPLATES.find((t) => t.id === initialTemplateId) || TEMPLATES[0];
    setSubject(context?.presetSubject || tpl.subject(context));
    setMessage(context?.presetMessage || tpl.body(context, senderName, senderNim));
    setCopiedType(null);
  }, [isOpen, hasCustomRecipient, context, senderName, senderNim]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeChannel =
    channels.find((c) => c.id === selectedChannelId) || channels[0];

  const handleSelectTemplate = (tplId: string) => {
    setSelectedTemplateId(tplId);
    const tpl = TEMPLATES.find((t) => t.id === tplId);
    if (tpl) {
      setSubject(tpl.subject(context));
      setMessage(tpl.body(context, senderName, senderNim));
    }
  };

  const handleCopy = async (value: string, type: 'wa' | 'email' | 'text') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2200);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  const waUrl = buildWhatsAppUrl(activeChannel.whatsapp, message);
  const mailtoUrl = buildMailtoUrl(activeChannel.email, subject, message);
  const gmailUrl = buildGmailComposeUrl(activeChannel.email, subject, message);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#091426]/65 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="direct-contact-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full max-w-2xl max-h-[92vh] rounded-3xl shadow-2xl border border-[#eaedff] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-[#091426] text-white px-6 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#00a472] text-white flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">support_agent</span>
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6ffbbe] block">
                Akses Langsung WhatsApp &amp; Email
              </span>
              <h3 id="direct-contact-title" className="text-[16px] font-bold truncate">
                Hubungi Layanan Kembali Pulang
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela layanan kontak"
            className="p-1.5 rounded-lg text-[#8590a6] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px]">close</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {context?.referenceId && (
            <div className="p-3.5 rounded-2xl bg-[#e2e7ff] border border-[#dae2fd] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#1d4ed8] block">
                  Konteks Berkas Terkait
                </span>
                <p className="text-[13px] font-bold text-[#091426] truncate">
                  {context.referenceId} {context.itemTitle ? `• ${context.itemTitle}` : ''}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-white text-[#1d4ed8] font-mono text-[11px] font-bold shrink-0">
                Terlampir di Pesan
              </span>
            </div>
          )}

          {/* Step 1: Select Destination Channel */}
          <div className="space-y-2">
            <label className="text-[12px] font-bold uppercase tracking-wider text-[#45474c] block">
              1. Pilih Tujuan Posko / Kontak
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {channels.map((ch) => {
                const active = ch.id === activeChannel.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedChannelId(ch.id)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#dce1ff]/60 border-[#1d4ed8] shadow-xs'
                        : 'bg-[#f2f3ff] border-[#eaedff] hover:bg-[#e2e7ff]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-bold text-[#091426] truncate">
                        {ch.label}
                      </span>
                      {active && (
                        <span className="material-symbols-outlined text-[16px] text-[#1d4ed8] shrink-0">
                          check_circle
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#45474c] truncate mt-0.5">
                      {ch.roleOrLocation}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Selected Contact Credentials Strip */}
            <div className="p-3.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px]">
              <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-[#eaedff]">
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase text-[#45474c] block">
                    WhatsApp Tujuan
                  </span>
                  <span className="font-mono font-bold text-[#091426] truncate block">
                    {activeChannel.whatsapp}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(activeChannel.whatsapp, 'wa')}
                  title="Salin nomor WhatsApp"
                  className="p-1.5 rounded-lg hover:bg-[#f2f3ff] text-[#45474c] hover:text-[#1d4ed8] cursor-pointer shrink-0"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {copiedType === 'wa' ? 'check' : 'content_copy'}
                  </span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-[#eaedff]">
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase text-[#45474c] block">
                    Email Tujuan
                  </span>
                  <span className="font-mono font-bold text-[#091426] truncate block">
                    {activeChannel.email}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(activeChannel.email, 'email')}
                  title="Salin alamat email"
                  className="p-1.5 rounded-lg hover:bg-[#f2f3ff] text-[#45474c] hover:text-[#1d4ed8] cursor-pointer shrink-0"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {copiedType === 'email' ? 'check' : 'content_copy'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Step 2: Quick Message Templates */}
          <div className="space-y-2">
            <span className="text-[12px] font-bold uppercase tracking-wider text-[#45474c] block">
              2. Pilih Template Keperluan (Opsional)
            </span>
            <div className="flex flex-wrap gap-2">
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleSelectTemplate(tpl.id)}
                  className={`px-3 py-1.5 rounded-lg text-[12px] font-bold transition-colors cursor-pointer ${
                    selectedTemplateId === tpl.id
                      ? 'bg-[#091426] text-white'
                      : 'bg-[#f2f3ff] text-[#131b2e] hover:bg-[#e2e7ff] border border-[#eaedff]'
                  }`}
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Compose Subject & Message */}
          <div className="space-y-3">
            <div>
              <label
                htmlFor="direct-contact-subject"
                className="text-[12px] font-bold text-[#131b2e] block mb-1"
              >
                Subjek Email
              </label>
              <input
                id="direct-contact-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[13px] text-[#131b2e] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="direct-contact-message"
                  className="text-[12px] font-bold text-[#131b2e]"
                >
                  Isi Pesan (Otomatis Terisi di WhatsApp &amp; Email)
                </label>
                <button
                  type="button"
                  onClick={() => handleCopy(message, 'text')}
                  className="text-[11px] font-bold text-[#1d4ed8] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    {copiedType === 'text' ? 'check' : 'content_copy'}
                  </span>
                  <span>{copiedType === 'text' ? 'Pesan Disalin' : 'Salin Teks'}</span>
                </button>
              </div>
              <textarea
                id="direct-contact-message"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-3.5 rounded-xl bg-[#f2f3ff] border border-[#eaedff] text-[13px] text-[#131b2e] leading-relaxed focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
              />
              <p className="text-[11px] text-[#45474c] mt-1">
                Jam operasional tujuan: {activeChannel.hours}
              </p>
            </div>
          </div>
        </div>

        {/* Footer Action Links */}
        <div className="px-6 py-4 bg-[#f2f3ff] border-t border-[#eaedff] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-[#00a472] hover:bg-[#008c61] text-white text-[13px] font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">chat</span>
              <span>Buka WhatsApp Langsung</span>
              <span className="material-symbols-outlined text-[15px]">open_in_new</span>
            </a>

            <a
              href={mailtoUrl}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#1d4ed8]/90 text-white text-[13px] font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">mail</span>
              <span>Kirim via Aplikasi Email</span>
            </a>

            <a
              href={gmailUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-none px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#e2e7ff] text-[#091426] border border-[#dae2fd] text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <span className="material-symbols-outlined text-[17px] text-[#1d4ed8]">
                alternate_email
              </span>
              <span>Gmail Web</span>
              <span className="material-symbols-outlined text-[14px]">open_in_new</span>
            </a>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-[#45474c] hover:bg-[#e2e7ff] text-[13px] font-bold cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
