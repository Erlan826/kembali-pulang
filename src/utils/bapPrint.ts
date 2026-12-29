export interface BapDocumentData {
  bastNumber: string;
  dateLabel: string;
  itemId: string;
  itemTitle: string;
  itemCategory: string;
  foundDate: string;
  foundLocation: string;
  storageLocation: string;
  recipientName: string;
  recipientNim: string;
  recipientMajor: string;
  recipientEmail: string;
  officerName: string;
  officerId: string;
  checks: {
    identity: boolean;
    secretClue: boolean;
    condition: boolean;
  };
  studentSignatureUrl?: string | null;
  officerSignatureUrl?: string | null;
}

function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildMinimalistBapHtml(data: BapDocumentData): string {
  const safeBast = escapeHtml(data.bastNumber);
  const checkMark = (ok: boolean) => (ok ? '&#10003;' : '&mdash;');

  const studentSig = data.studentSignatureUrl
    ? `<img src="${data.studentSignatureUrl}" alt="Tanda tangan penerima" style="max-height:72px;max-width:100%;object-fit:contain;margin:0 auto;display:block;" />`
    : `<div style="height:64px;"></div>`;

  const officerSig = data.officerSignatureUrl
    ? `<img src="${data.officerSignatureUrl}" alt="Tanda tangan petugas" style="max-height:72px;max-width:100%;object-fit:contain;margin:0 auto;display:block;" />`
    : `<div style="height:64px;"></div>`;

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>BAP ${safeBast}</title>
  <style>
    @page { size: A4; margin: 18mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 32px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #091426;
      background: #ffffff;
      font-size: 13px;
      line-height: 1.5;
    }
    .sheet {
      max-width: 720px;
      margin: 0 auto;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      padding-bottom: 16px;
      border-bottom: 1.5px solid #091426;
      margin-bottom: 24px;
    }
    .eyebrow {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #45474c;
      margin: 0 0 4px 0;
    }
    h1 {
      font-size: 20px;
      font-weight: 800;
      margin: 0;
      letter-spacing: -0.02em;
    }
    .meta {
      text-align: right;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 12px;
    }
    .meta .date {
      font-family: inherit;
      color: #45474c;
      font-size: 11px;
      margin-top: 2px;
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-bottom: 24px;
    }
    .section-title {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #45474c;
      margin: 0 0 10px 0;
      padding-bottom: 6px;
      border-bottom: 1px solid #e2e8f0;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    td {
      padding: 4px 0;
      vertical-align: top;
      font-size: 12px;
    }
    td.label {
      width: 96px;
      color: #64748b;
    }
    td.val {
      font-weight: 600;
      color: #091426;
    }
    .checks {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      padding: 12px 14px;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      margin-bottom: 20px;
      font-size: 12px;
    }
    .check-item {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;
    }
    .statement {
      font-size: 12px;
      color: #334155;
      margin: 0 0 36px 0;
      padding-left: 12px;
      border-left: 2px solid #091426;
    }
    .sigs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 40px;
      margin-bottom: 36px;
    }
    .sig-box {
      text-align: center;
    }
    .sig-role {
      font-size: 11px;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      font-weight: 700;
      margin-bottom: 8px;
    }
    .sig-area {
      height: 76px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-bottom: 1px dashed #94a3b8;
      margin-bottom: 8px;
    }
    .sig-name {
      font-size: 13px;
      font-weight: 700;
      color: #091426;
    }
    .sig-id {
      font-size: 11px;
      color: #64748b;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }
    .footer {
      padding-top: 12px;
      border-top: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      font-size: 10px;
      color: #64748b;
    }
    .no-print {
      text-align: right;
      margin-bottom: 16px;
    }
    .btn {
      background: #091426;
      color: #fff;
      border: none;
      padding: 8px 16px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    @media print {
      body { padding: 0; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="no-print">
      <button class="btn" onclick="window.print()">Cetak Dokumen</button>
    </div>

    <div class="header">
      <div>
        <p class="eyebrow">Kembali Pulang &middot; Posko K3L Kampus</p>
        <h1>Berita Acara Serah Terima (BAP)</h1>
      </div>
      <div class="meta">
        <div><strong>${safeBast}</strong></div>
        <div class="date">${escapeHtml(data.dateLabel)}</div>
      </div>
    </div>

    <div class="grid">
      <div>
        <p class="section-title">Data Barang</p>
        <table>
          <tr><td class="label">Nama</td><td class="val">${escapeHtml(data.itemTitle)}</td></tr>
          <tr><td class="label">Kode</td><td class="val">${escapeHtml(data.itemId)}</td></tr>
          <tr><td class="label">Kategori</td><td class="val">${escapeHtml(data.itemCategory)}</td></tr>
          <tr><td class="label">Ditemukan</td><td class="val">${escapeHtml(data.foundDate)}</td></tr>
          <tr><td class="label">Lokasi</td><td class="val">${escapeHtml(data.foundLocation)}</td></tr>
          <tr><td class="label">Penyimpanan</td><td class="val">${escapeHtml(data.storageLocation)}</td></tr>
        </table>
      </div>
      <div>
        <p class="section-title">Penerima</p>
        <table>
          <tr><td class="label">Nama</td><td class="val">${escapeHtml(data.recipientName)}</td></tr>
          <tr><td class="label">NIM</td><td class="val">${escapeHtml(data.recipientNim)}</td></tr>
          <tr><td class="label">Program</td><td class="val">${escapeHtml(data.recipientMajor)}</td></tr>
          <tr><td class="label">Email</td><td class="val">${escapeHtml(data.recipientEmail)}</td></tr>
        </table>
      </div>
    </div>

    <div class="checks">
      <div class="check-item"><span>${checkMark(data.checks.identity)}</span><span>Identitas KTM / KTP</span></div>
      <div class="check-item"><span>${checkMark(data.checks.secretClue)}</span><span>Ciri Rahasia Cocok</span></div>
      <div class="check-item"><span>${checkMark(data.checks.condition)}</span><span>Kondisi &amp; Segel Utuh</span></div>
    </div>

    <p class="statement">
      Dengan ini dinyatakan bahwa barang tersebut di atas telah diperiksa dan diserahterimakan dalam keadaan baik kepada penerima sah, serta tanggung jawab penyimpanan Posko K3L dinyatakan selesai.
    </p>

    <div class="sigs">
      <div class="sig-box">
        <div class="sig-role">Penerima</div>
        <div class="sig-area">${studentSig}</div>
        <div class="sig-name">${escapeHtml(data.recipientName)}</div>
        <div class="sig-id">NIM ${escapeHtml(data.recipientNim)}</div>
      </div>
      <div class="sig-box">
        <div class="sig-role">Petugas Posko K3L</div>
        <div class="sig-area">${officerSig}</div>
        <div class="sig-name">${escapeHtml(data.officerName)}</div>
        <div class="sig-id">${escapeHtml(data.officerId)}</div>
      </div>
    </div>

    <div class="footer">
      <span>Arsip Resmi Posko K3L &middot; Kembali Pulang</span>
      <span>Ref: ${escapeHtml(data.itemId)} / ${safeBast}</span>
    </div>
  </div>
</body>
</html>`;
}

export function downloadBapHtml(data: BapDocumentData): void {
  const html = buildMinimalistBapHtml(data);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const safeFile = data.bastNumber.replace(/[^a-zA-Z0-9-_]/g, '-');
  const link = document.createElement('a');
  link.href = url;
  link.download = `BAP-${safeFile}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
