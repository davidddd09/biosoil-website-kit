import type { GlobalConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { paragraph, photo, text } from '@/fields/helpers'
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Pengaturan Situs',
  admin: {
    // Tampil di menu lewat components/admin/PageNavLinks (agar berada paling atas).
    group: false,
    description: 'Identitas perusahaan, kontak, navigasi, footer, dan SEO yang dipakai di seluruh website.',
  },
  access: {
    read: anyone,
    update: authenticated,
  },
  hooks: {
    afterChange: [revalidateGlobalAfterChange],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Perusahaan',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'namaPerusahaan',
                  type: 'text',
                  label: 'Nama perusahaan',
                  required: true,
                  admin: { width: '50%', description: 'Dipakai di data SEO (JSON-LD) dan teks alt logo.' },
                },
                {
                  name: 'namaMerek',
                  type: 'text',
                  label: 'Nama merek',
                  required: true,
                  admin: { width: '50%', description: 'Singkatan merek di teks: BIOSOIL.' },
                },
              ],
            },
            photo('logoRingkas', 'Logo ringkas versi terang', 'Logo di header (latar hijau gelap), tinggi 50 px.'),
            photo('logoTerang', 'Logo lengkap versi terang', 'Logo di footer (latar hijau gelap), tinggi 96 px.'),
            photo('logoAsli', 'Logo asli (hijau)', 'Untuk latar terang: data SEO / JSON-LD dan pratinjau tautan.'),
          ],
        },
        {
          label: 'Kontak',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'telepon',
                  type: 'text',
                  label: 'Telepon',
                  admin: {
                    width: '50%',
                    placeholder: '+62 765 000000',
                    description: 'Tampil di bagian Kontak & footer. Kosong = baris disembunyikan.',
                  },
                },
                {
                  name: 'whatsapp',
                  type: 'text',
                  label: 'Nomor WhatsApp',
                  admin: {
                    width: '50%',
                    placeholder: '+62 812 0000 0000',
                    description:
                      'Isi hanya bila berbeda dari nomor telepon. Tombol WhatsApp (wa.me) memakai nomor ini, atau nomor telepon bila kosong. Tanpa keduanya, tombol disembunyikan.',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'email',
                  type: 'email',
                  label: 'Email publik',
                  admin: { width: '50%', description: 'Tampil di bagian Kontak & footer. Kosong = disembunyikan.' },
                },
                {
                  name: 'emailNotifikasi',
                  type: 'email',
                  label: 'Email penerima notifikasi formulir',
                  admin: {
                    width: '50%',
                    description: 'Pesan dari formulir kontak dikirim ke alamat ini. Kosong = memakai email publik.',
                  },
                },
              ],
            },
            text('jamOperasional', 'Jam operasional', 'Baris "Jam operasional" di bagian Kontak, mis. "Senin–Jumat, 08.30–17.30 WIB".'),
            {
              type: 'row',
              fields: [
                {
                  name: 'alamatKantor',
                  type: 'textarea',
                  label: 'Alamat kantor',
                  admin: { width: '50%', rows: 3, description: 'Kartu "Kantor" di bagian Kontak. Sama untuk semua bahasa.' },
                },
                {
                  name: 'alamatPabrik',
                  type: 'textarea',
                  label: 'Alamat pabrik',
                  admin: { width: '50%', rows: 3, description: 'Kartu "Pabrik" di bagian Kontak. Sama untuk semua bahasa.' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'mapsKantor',
                  type: 'text',
                  label: 'Link Google Maps kantor',
                  admin: { width: '50%', description: 'Tautan "Lihat di Google Maps" pada kartu Kantor & footer.' },
                },
                {
                  name: 'mapsPabrik',
                  type: 'text',
                  label: 'Link Google Maps pabrik',
                  admin: { width: '50%', description: 'Tautan "Lihat di Google Maps" pada kartu Pabrik & footer.' },
                },
              ],
            },
          ],
        },
        {
          label: 'Navigasi',
          name: 'navigasi',
          fields: [
            {
              type: 'row',
              fields: [
                text('tentang', 'Menu: Tentang', 'Menu header & footer → #tentang.', { admin: { width: '33%' } }),
                text('proses', 'Menu: Proses', 'Menu header & footer → #proses.', { admin: { width: '33%' } }),
                text('produk', 'Menu: Produk', 'Menu header & footer → #produk.', { admin: { width: '33%' } }),
              ],
            },
            {
              type: 'row',
              fields: [
                text('legalitas', 'Menu: Legalitas', 'Menu header & footer → #kepatuhan.', { admin: { width: '33%' } }),
                text('galeri', 'Menu: Galeri', 'Menu header & footer → #galeri.', { admin: { width: '33%' } }),
                text('kontak', 'Menu: Kontak', 'Menu header & footer → #kontak.', { admin: { width: '33%' } }),
              ],
            },
            text('ctaKontak', 'Tombol header', 'Tombol bergaris di kanan atas header, mis. "Hubungi Kami".'),
            {
              type: 'collapsible',
              label: 'Teks aksesibilitas (tidak terlihat, dibaca pembaca layar)',
              admin: { initCollapsed: true },
              fields: [
                text('labelNavigasi', 'Label navigasi', 'Nama area menu utama, mis. "Navigasi utama".'),
                text('labelBahasa', 'Label pilihan bahasa', 'Nama tombol ID · EN · 中文, mis. "Pilih bahasa".'),
                text('bukaMenu', 'Tombol buka menu (mobile)', 'Mis. "Buka menu".'),
                text('tutupMenu', 'Tombol tutup menu (mobile)', 'Mis. "Tutup menu".'),
                text('lewatiKonten', 'Tautan lewati ke konten', 'Tautan pertama saat menekan Tab, mis. "Langsung ke konten".'),
              ],
            },
          ],
        },
        {
          label: 'Footer',
          name: 'footer',
          fields: [
            text('tagline', 'Tagline', 'Teks hijau huruf kapital di bawah logo footer.'),
            paragraph('deskripsi', 'Deskripsi perusahaan', 'Paragraf di bawah tagline footer.'),
            {
              type: 'row',
              fields: [
                text('judulNavigasi', 'Judul kolom navigasi', 'Footer kolom 2.', { admin: { width: '33%' } }),
                text('judulKontak', 'Judul kolom kontak', 'Footer kolom 3.', { admin: { width: '33%' } }),
                text('judulSertifikasi', 'Judul kolom sertifikasi', 'Footer kolom 4.', { admin: { width: '33%' } }),
              ],
            },
            {
              name: 'sertifikasi',
              type: 'array',
              label: 'Daftar sertifikasi & izin',
              labels: { singular: 'Baris', plural: 'Baris' },
              admin: { description: 'Baris-baris di kolom "Sertifikasi & Izin" footer.' },
              fields: [text('teks', 'Teks', '')],
            },
            {
              type: 'row',
              fields: [
                text('hakCipta', 'Baris hak cipta', 'Kiri bawah footer.', { admin: { width: '50%' } }),
                text('lokasi', 'Lokasi', 'Kanan bawah footer, mis. "Dumai · Riau · Indonesia".', { admin: { width: '50%' } }),
              ],
            },
          ],
        },
        {
          label: 'SEO',
          name: 'seo',
          fields: [
            text('judul', 'Judul halaman (title)', 'Judul di tab browser & hasil Google. Ideal ≤ 60 karakter.'),
            paragraph('deskripsi', 'Deskripsi (meta description)', 'Ringkasan di hasil Google. Ideal 120–160 karakter.'),
            photo('ogImage', 'Gambar pratinjau tautan (OG image)', 'Muncul saat tautan website dibagikan (WhatsApp, LinkedIn, dll). Ideal 1200×630.'),
          ],
        },
      ],
    },
  ],
}
