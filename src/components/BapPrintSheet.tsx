import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { BapDocumentData, downloadBapHtml } from '../utils/bapPrint';

interface BapPrintPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: BapDocumentData;
}

export const BapPrintPreviewModal: React.FC<BapPrintPreviewModalProps> = ({
  isOpen,
  onClose,
  data,
}) => {
  const [downloadDone, setDownloadDone] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    document.body.classList.add('bap-print-open');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.classList.remove('bap-print-open');
      document.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    downloadBapHtml(data);
    setDownloadDone(true);
    setTimeout(() => setDownloadDone(false), 3000);
  };

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="bap-print-overlay fixed inset-0 z-[60] bg-[#091426]/65 backdrop-blur-sm flex items-start justify-center p-4 sm:p-6 overflow-y-auto print:static print:inset-auto print:bg-white print:p-0 print:overflow-visible print:backdrop-blur-none"
    >
      <div className="w-full max-w-[780px] space-y-3 my-auto print:max-w-none print:m-0 print:space-y-0">
        {/* Action Bar (hidden when printing) */}
        <div className="print:hidden bg-white rounded-2xl px-4 py-3 shadow-lg border border-[#eaedff] flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[13px] font-bold text-[#091426]">Pratinjau Cetak BAP</p>
            <p className="text-[11px] text-[#45474c] font-mono">{data.bastNumber}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="px-3.5 py-2 rounded-xl bg-[#f2f3ff] hover:bg-[#e2e7ff] text-[#091426] border border-[#dae2fd] text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <span className="material-symbols-outlined text-[16px] text-[#1d4ed8]">
                {downloadDone ? 'check' : 'download'}
              </span>
              <span>{downloadDone ? 'Tersimpan' : 'Unduh HTML'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-[#091426] hover:bg-[#1d4ed8] text-white text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">print</span>
              <span>Cetak / PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pratinjau BAP"
              className="p-2 rounded-xl text-[#45474c] hover:bg-[#f2f3ff] hover:text-[#091426] cursor-pointer transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        </div>

        {/* Minimalist Printable A4 Sheet */}
        <article
          id="bap-print-sheet"
          className="bg-white text-[#091426] rounded-2xl shadow-2xl border border-[#eaedff] p-8 sm:p-10 print:shadow-none print:border-0 print:rounded-none print:p-0"
        >
          {/* Minimal Letterhead */}
          <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b-2 border-[#091426] mb-6">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#45474c]">
                Kembali Pulang &middot; Posko K3L Kampus
              </p>
              <h2 className="text-[20px] font-extrabold tracking-tight text-[#091426] mt-0.5">
                Berita Acara Serah Terima (BAP)
              </h2>
            </div>
            <div className="sm:text-right">
              <p className="font-mono text-[12px] font-bold text-[#091426]">{data.bastNumber}</p>
              <p className="text-[11px] text-[#45474c] mt-0.5">{data.dateLabel}</p>
            </div>
          </header>

          {/* 2-Column Data Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#45474c] pb-1.5 mb-2.5 border-b border-[#e2e8f0]">
                Data Barang
              </h3>
              <dl className="space-y-1.5 text-[12px]">
                <div className="flex gap-2">
                  <dt className="w-24 text-[#64748b] shrink-0">Nama</dt>
                  <dd className="font-semibold text-[#091426]">{data.itemTitle}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-24 text-[#64748b] shrink-0">Kode</dt>
                  <dd className="font-mono font-semibold text-[#091426]">{data.itemId}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-24 text-[#64748b] shrink-0">Kategori</dt>
                  <dd className="font-semibold text-[#091426]">{data.itemCategory}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-24 text-[#64748b] shrink-0">Ditemukan</dt>
                  <dd className="font-semibold text-[#091426]">{data.foundDate}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-24 text-[#64748b] shrink-0">Lokasi</dt>
                  <dd className="font-semibold text-[#091426]">{data.foundLocation}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-24 text-[#64748b] shrink-0">Simpan</dt>
                  <dd className="font-semibold text-[#091426]">{data.storageLocation}</dd>
                </div>
              </dl>
            </div>

            <div>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#45474c] pb-1.5 mb-2.5 border-b border-[#e2e8f0]">
                Penerima
              </h3>
              <dl className="space-y-1.5 text-[12px]">
                <div className="flex gap-2">
                  <dt className="w-20 text-[#64748b] shrink-0">Nama</dt>
                  <dd className="font-semibold text-[#091426]">{data.recipientName}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-20 text-[#64748b] shrink-0">NIM</dt>
                  <dd className="font-mono font-semibold text-[#091426]">{data.recipientNim}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-20 text-[#64748b] shrink-0">Program</dt>
                  <dd className="font-semibold text-[#091426]">{data.recipientMajor}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-20 text-[#64748b] shrink-0">Email</dt>
                  <dd className="font-mono text-[11px] font-semibold text-[#091426] break-all">
                    {data.recipientEmail}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Verification Checklist Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 px-4 py-3 rounded-lg border border-[#e2e8f0] mb-5 text-[12px]">
            <div className="flex items-center gap-2 font-semibold">
              <span className="font-mono font-bold text-[#091426]">
                {data.checks.identity ? '✓' : '—'}
              </span>
              <span>Identitas KTM / KTP</span>
            </div>
            <div className="flex items-center gap-2 font-semibold">
              <span className="font-mono font-bold text-[#091426]">
                {data.checks.secretClue ? '✓' : '—'}
              </span>
              <span>Ciri Rahasia Cocok</span>
            </div>
            <div className="flex items-center gap-2 font-semibold">
              <span className="font-mono font-bold text-[#091426]">
                {data.checks.condition ? '✓' : '—'}
              </span>
              <span>Kondisi &amp; Segel Utuh</span>
            </div>
          </div>

          {/* Minimal Statement */}
          <p className="text-[12px] text-[#334155] leading-relaxed pl-3 border-l-2 border-[#091426] mb-10">
            Barang tersebut di atas telah diperiksa dan diserahterimakan dalam keadaan baik kepada
            penerima sah. Tanggung jawab penyimpanan Posko K3L atas barang ini dinyatakan selesai.
          </p>

          {/* Signatures */}
          <div className="grid grid-cols-2 gap-10 mb-10">
            <div className="text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#64748b] mb-2">
                Penerima
              </p>
              <div className="h-20 border-b border-dashed border-[#94a3b8] flex items-center justify-center mb-2">
                {data.studentSignatureUrl ? (
                  <img
                    src={data.studentSignatureUrl}
                    alt="Tanda tangan penerima"
                    className="max-h-16 max-w-full object-contain"
                  />
                ) : (
                  <span className="text-[10px] text-[#94a3b8] print:text-transparent">
                    Area tanda tangan
                  </span>
                )}
              </div>
              <p className="text-[13px] font-bold text-[#091426]">{data.recipientName}</p>
              <p className="font-mono text-[11px] text-[#64748b]">NIM {data.recipientNim}</p>
            </div>

            <div className="text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#64748b] mb-2">
                Petugas Posko K3L
              </p>
              <div className="h-20 border-b border-dashed border-[#94a3b8] flex items-center justify-center mb-2">
                {data.officerSignatureUrl ? (
                  <img
                    src={data.officerSignatureUrl}
                    alt="Tanda tangan petugas"
                    className="max-h-16 max-w-full object-contain"
                  />
                ) : (
                  <span className="text-[10px] text-[#94a3b8] print:text-transparent">
                    Area tanda tangan
                  </span>
                )}
              </div>
              <p className="text-[13px] font-bold text-[#091426]">{data.officerName}</p>
              <p className="font-mono text-[11px] text-[#64748b]">{data.officerId}</p>
            </div>
          </div>

          {/* Minimal Footer */}
          <footer className="pt-3 border-t border-[#e2e8f0] flex items-center justify-between text-[10px] text-[#64748b]">
            <span>Arsip Resmi Posko K3L &middot; Kembali Pulang</span>
            <span className="font-mono">
              Ref: {data.itemId} / {data.bastNumber}
            </span>
          </footer>
        </article>
      </div>
    </div>,
    document.body
  );
};
