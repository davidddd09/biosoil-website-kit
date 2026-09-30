import type { Locale } from '@/i18n/config'

/**
 * Teks yang dibutuhkan website tetapi TIDAK ada di content/site-content.json.
 * Ditulis saat build (30 Sept 2026) — perlu ditinjau pemilik; bisa diubah di admin.
 * Tidak memuat klaim baru: SEO memakai ulang teks `foot_about` yang sudah disetujui.
 */
export const extras: Record<
  Locale,
  {
    seoJudul: string
    tutupMenu: string
    lewatiKonten: string
    whatsappCta: string
    mengirim: string
    sukses: string
    gagal: string
    errorWajib: string
    errorEmail: string
    errorTerlaluSering: string
  }
> = {
  id: {
    seoJudul: 'BIOSOIL — Pengolahan Spent Bleaching Earth · Dumai, Riau',
    tutupMenu: 'Tutup menu',
    lewatiKonten: 'Langsung ke konten',
    whatsappCta: 'Chat WhatsApp',
    mengirim: 'Mengirim…',
    sukses: 'Terima kasih. Pesan Anda sudah kami terima dan tim kami akan segera menghubungi Anda.',
    gagal: 'Maaf, pesan belum terkirim. Silakan coba lagi beberapa saat lagi.',
    errorWajib: 'Wajib diisi.',
    errorEmail: 'Alamat email tidak valid.',
    errorTerlaluSering: 'Terlalu banyak percobaan. Silakan coba lagi beberapa menit lagi.',
  },
  en: {
    seoJudul: 'BIOSOIL — Spent Bleaching Earth Processing · Dumai, Riau',
    tutupMenu: 'Close menu',
    lewatiKonten: 'Skip to content',
    whatsappCta: 'Chat on WhatsApp',
    mengirim: 'Sending…',
    sukses: 'Thank you. We have received your message and our team will be in touch shortly.',
    gagal: 'Sorry, your message could not be sent. Please try again in a moment.',
    errorWajib: 'This field is required.',
    errorEmail: 'Please enter a valid email address.',
    errorTerlaluSering: 'Too many attempts. Please try again in a few minutes.',
  },
  zh: {
    seoJudul: 'BIOSOIL — 废白土处理 · 印尼廖内省杜迈',
    tutupMenu: '关闭菜单',
    lewatiKonten: '跳至主要内容',
    whatsappCta: 'WhatsApp 咨询',
    mengirim: '发送中…',
    sukses: '感谢您的留言，我们已收到，团队将尽快与您联系。',
    gagal: '抱歉，留言未能发送，请稍后重试。',
    errorWajib: '此项为必填项。',
    errorEmail: '请输入有效的电子邮件地址。',
    errorTerlaluSering: '尝试次数过多，请几分钟后再试。',
  },
}

/** Link Google Maps dari mockup design-reference/desktop-part2.html. */
export const mapsLinks = {
  kantor: 'https://maps.app.goo.gl/PPfjrAZ96npeusdY8',
  pabrik: 'https://maps.app.goo.gl/zGhEKKm5GJM28bbw5',
}
