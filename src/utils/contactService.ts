export interface ContactChannel {
  id: string;
  label: string;
  roleOrLocation: string;
  whatsapp: string;
  email: string;
  hours: string;
}

export const POSKO_CONTACTS: ContactChannel[] = [
  {
    id: 'sentral',
    label: 'Posko Sentral K3L & Kemahasiswaan',
    roleOrLocation: 'Loket 1 • Gedung Perpustakaan Pusat Lt. 1',
    whatsapp: '+62 811-2345-6789',
    email: 'lostfound@univ.ac.id',
    hours: 'Senin–Jumat (08.00–16.30 WIB) • Sabtu (09.00–13.00 WIB)',
  },
  {
    id: 'gerbang-utama',
    label: 'Pos Keamanan Gerbang Utama (24 Jam)',
    roleOrLocation: 'Pos Induk Satpam Kampus • Darurat & Luar Jam Kerja',
    whatsapp: '+62 811-2345-6700',
    email: 'satpam.gerbang@univ.ac.id',
    hours: 'Siaga 24 Jam / 7 Hari',
  },
  {
    id: 'sayap-barat',
    label: 'Posko Sayap Barat & Lab Riset',
    roleOrLocation: 'Gedung Lab Riset Terpadu & GKU',
    whatsapp: '+62 811-2345-6712',
    email: 'posko.barat@univ.ac.id',
    hours: 'Senin–Jumat (07.30–17.00 WIB)',
  },
  {
    id: 'kemahasiswaan',
    label: 'Biro Kemahasiswaan & DAAK',
    roleOrLocation: 'Gedung Rektorat Lt. 1 • Verifikasi KTM & SSO',
    whatsapp: '+62 811-2345-6734',
    email: 'kemahasiswaan.k3l@univ.ac.id',
    hours: 'Senin–Jumat (08.00–16.00 WIB)',
  },
];

export const DEFAULT_POSKO_CONTACT = POSKO_CONTACTS[0];

export function normalizePhoneForWa(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '6281123456789';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('62')) {
    return digits;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const normalized = normalizePhoneForWa(phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoUrl(email: string, subject: string, body: string): string {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildGmailComposeUrl(email: string, subject: string, body: string): string {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    email
  )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
