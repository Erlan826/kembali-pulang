import React from 'react';
import {
  DEFAULT_POSKO_CONTACT,
  buildMailtoUrl,
  buildWhatsAppUrl,
} from '../utils/contactService';
import { DirectContactContext } from './DirectContactModal';

interface FooterProps {
  onOpenContact?: (ctx?: DirectContactContext) => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenContact }) => {
  const directWaUrl = buildWhatsAppUrl(
    DEFAULT_POSKO_CONTACT.whatsapp,
    'Halo Posko K3L Kembali Pulang, saya membutuhkan informasi terkait layanan barang kampus.'
  );
  const directMailUrl = buildMailtoUrl(
    DEFAULT_POSKO_CONTACT.email,
    '[Kembali Pulang] Bantuan Layanan Kampus',
    'Halo Tim Posko K3L,\n\nSaya ingin menanyakan layanan barang temuan/hilang kampus.'
  );

  return (
    <footer className="w-full print:hidden bg-[#f2f3ff] mt-12 border-t border-[#eaedff]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {/* Brand */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <img
                src={`${import.meta.env.BASE_URL}assets/aistudio/Image_18_7b9afcbe.png`}
                alt="Logo Kembali Pulang"
                className="h-7 w-auto object-contain"
                onError={(e) => {
                  (e.target as HTMLElement).classList.add('hidden');
                }}
              />
              <span className="text-[16px] font-bold text-[#091426]">Kembali Pulang</span>
            </div>
            <p className="text-[12.5px] text-[#45474c]">
              Layanan temuan &amp; pengembalian barang kampus berbasis SSO.
            </p>
          </div>

          {/* Posko & Jam */}
          <div className="space-y-1.5 text-[12.5px] text-[#45474c]">
            <span className="font-bold text-[#091426] block">Posko Utama</span>
            <p>Perpustakaan Pusat Lt. 1 · Gerbang Utama (24 Jam)</p>
            <p>Sen–Jum 08.00–16.30 · Sab 09.00–13.00 WIB</p>
          </div>

          {/* Direct Contact */}
          <div className="space-y-2 text-[12.5px]">
            <span className="font-bold text-[#091426] block">Kontak Langsung</span>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={directWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00a472] hover:bg-[#008c61] text-white font-semibold transition-colors"
              >
                <span className="material-symbols-outlined text-[15px]">chat</span>
                <span>WhatsApp</span>
              </a>
              <a
                href={directMailUrl}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#e2e7ff] text-[#091426] border border-[#dae2fd] font-semibold transition-colors"
              >
                <span className="material-symbols-outlined text-[15px] text-[#1d4ed8]">mail</span>
                <span>Email</span>
              </a>
              {onOpenContact && (
                <button
                  type="button"
                  onClick={() => onOpenContact()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white hover:bg-[#e2e7ff] text-[#1d4ed8] border border-[#dae2fd] font-semibold transition-colors cursor-pointer"
                >
                  <span>Tulis Pesan</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#dae2fd] flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-[#45474c]">
          <span>© 2026 Biro Kemahasiswaan &amp; K3L Kampus</span>
          <span>ext. 119 · {DEFAULT_POSKO_CONTACT.email}</span>
        </div>
      </div>
    </footer>
  );
};
