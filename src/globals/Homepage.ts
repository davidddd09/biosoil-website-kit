import type { Field, GlobalConfig, Tab } from 'payload'

import { authenticated, publishedOrAuthenticated } from '@/access'
import { group, labelValueList, paragraph, photo, sectionLabel, sectionTitle, text } from '@/fields/helpers'
import { revalidateGlobalAfterChange } from '@/hooks/revalidate'

const hero: Tab = {
  name: 'hero',
  label: 'Hero',
  description: 'Bagian paling atas berlatar hijau gelap.',
  fields: [
    text('eyebrow', 'Eyebrow', 'Teks hijau kecil huruf kapital di atas judul utama.'),
    paragraph('judul', 'Judul utama', 'Bagian pertama judul besar (H1).', { admin: { rows: 2 } }),
    text('judulAksen', 'Kata aksen judul', 'Lanjutan judul yang tampil miring berwarna hijau terang.'),
    paragraph('subjudul', 'Subjudul', 'Paragraf di bawah judul utama.'),
    {
      type: 'row',
      fields: [
        text('cta1', 'Tombol utama', 'Tombol hijau → ke bagian Kontak.', { admin: { width: '50%' } }),
        text('cta2', 'Tombol kedua', 'Tombol bergaris → ke bagian Produk.', { admin: { width: '50%' } }),
      ],
    },
    text('trust', 'Baris kepercayaan', 'Teks kecil dengan ikon perisai di bawah tombol.'),
    {
      name: 'anotasi',
      type: 'array',
      label: 'Anotasi ilustrasi sampel',
      minRows: 4,
      maxRows: 4,
      labels: { singular: 'Anotasi', plural: 'Anotasi' },
      admin: {
        description:
          'Empat label di samping tabung sampel, berurutan dari atas: 1 lapisan atas (masuk), 2 lapisan minyak, 3 proses, 4 lapisan bawah (keluar).',
      },
      fields: [
        {
          type: 'row',
          fields: [
            text('label', 'Label', '', { admin: { width: '50%', description: undefined } }),
            text('nilai', 'Nilai', '', { admin: { width: '50%', description: undefined } }),
          ],
        },
      ],
    },
    text('captionIlustrasi', 'Keterangan ilustrasi', 'Teks kecil di bawah tabung sampel.'),
    labelValueList('statistik', 'Statistik', 'Baris angka besar di bawah hero (maks. 4).', {
      labelTitle: 'Keterangan',
      valueTitle: 'Angka',
      maxRows: 4,
    }),
  ],
}

const tentang: Tab = {
  name: 'tentang',
  label: 'Tentang',
  description: 'Bagian 01 — Tentang Kami.',
  fields: [
    sectionLabel('bagian Tentang'),
    sectionTitle('bagian Tentang'),
    photo('fotoUtama', 'Foto utama', 'Foto besar di kiri.'),
    paragraph('paragraf1', 'Paragraf pembuka', 'Paragraf besar di kanan foto.'),
    paragraph('paragraf2', 'Paragraf sejarah perusahaan', 'Paragraf miring di bawah paragraf pembuka: tahun berdiri, kapasitas olah, visi. Kosong = disembunyikan.'),
    {
      type: 'collapsible',
      label: 'Blok "Apa itu SBE?"',
      fields: [
        photo('sbeFoto', 'Foto SBE', 'Foto kecil di atas pertanyaan.'),
        text('sbeJudul', 'Pertanyaan', 'Judul kecil, mis. "Apa itu Spent Bleaching Earth?".'),
        paragraph('sbeIsi', 'Jawaban', 'Paragraf di bawah pertanyaan.'),
        text('regulasiLabel', 'Label regulasi', 'Label hijau di kotak bergaris, mis. "Regulasi".'),
        paragraph('regulasiTeks', 'Catatan regulasi', 'Isi kotak bergaris. Klaim regulasi harus bersumber.'),
        text('sumber', 'Sumber data', 'Teks kecil paling bawah.'),
      ],
    },
  ],
}

const proses: Tab = {
  name: 'proses',
  label: 'Proses',
  description: 'Bagian 02 — Proses (latar hijau gelap).',
  fields: [
    sectionLabel('bagian Proses'),
    sectionTitle('bagian Proses'),
    paragraph('intro', 'Paragraf pengantar', 'Paragraf di kanan judul.'),
    {
      type: 'row',
      fields: [
        photo('foto1', 'Foto kiri (lebar)', 'Foto besar di kiri.', { admin: { width: '50%' } }),
        photo('foto2', 'Foto kanan', 'Foto di kanan.', { admin: { width: '50%' } }),
      ],
    },
    {
      name: 'langkah',
      type: 'array',
      label: 'Langkah proses',
      labels: { singular: 'Langkah', plural: 'Langkah' },
      admin: { description: 'Timeline berurutan. Nomor 01, 02, … dibuat otomatis sesuai urutan.' },
      fields: [
        text('judul', 'Judul langkah', ''),
        paragraph('deskripsi', 'Deskripsi', '', { admin: { rows: 2 } }),
      ],
    },
    text('kontrolLabel', 'Label titik kontrol', 'Label hijau di depan chip, mis. "Titik kontrol".'),
    {
      name: 'titikKontrol',
      type: 'array',
      label: 'Titik kontrol',
      labels: { singular: 'Titik', plural: 'Titik' },
      admin: { description: 'Chip bergaris di bawah timeline.' },
      fields: [text('nama', 'Nama', '')],
    },
  ],
}

const product = (name: string, label: string, where: string): Field =>
  group(
    name,
    label,
    [
      {
        type: 'row',
        fields: [
          text('tag', 'Tag', 'Pill gelap di pojok kanan atas foto.', { admin: { width: '50%' } }),
          photo('foto', 'Foto', 'Panel foto di atas kartu.', { admin: { width: '50%' } }),
        ],
      },
      text('nama', 'Nama produk', 'Judul kartu.'),
      text('subjudul', 'Subjudul', 'Baris tebal di bawah judul. Kosong = disembunyikan.'),
      paragraph('deskripsi', 'Deskripsi', 'Paragraf kartu.'),
      labelValueList('spesifikasi', 'Spesifikasi', 'Daftar spesifikasi di kartu.'),
    ],
    where,
  )

const produk: Tab = {
  name: 'produk',
  label: 'Produk',
  description: 'Bagian 03 — Produk (dua kartu).',
  fields: [
    sectionLabel('bagian Produk'),
    sectionTitle('bagian Produk'),
    paragraph('intro', 'Paragraf pengantar', 'Paragraf di kanan judul.'),
    product('produk1', 'Produk 01 (SBEO)', 'Kartu kiri.'),
    product('produk2', 'Produk 02 (DOBE)', 'Kartu kanan.'),
    text('tautan', 'Teks tautan kartu', 'Tautan panah di bawah setiap kartu → ke formulir kontak.'),
  ],
}

const pitaDobe: Tab = {
  name: 'pitaDobe',
  label: 'Pita DOBE',
  description: 'Pita foto lebar "Pemanfaatan DOBE" setelah bagian Produk.',
  fields: [
    text('label', 'Label', 'Label hijau kecil di kartu.'),
    text('judul', 'Judul', 'Judul kartu.'),
    paragraph('deskripsi', 'Deskripsi', 'Paragraf kartu.'),
    photo('foto', 'Foto latar', 'Foto selebar layar.'),
  ],
}

const pengangkutan: Tab = {
  name: 'pengangkutan',
  label: 'Pengangkutan',
  description: 'Bagian 04 — Pengangkutan Limbah B3. Jangan menyebut nama perusahaan pengangkut.',
  fields: [
    sectionLabel('bagian Pengangkutan'),
    sectionTitle('bagian Pengangkutan'),
    paragraph('deskripsi', 'Deskripsi', 'Paragraf di bawah judul.'),
    labelValueList('poin', 'Poin', 'Daftar bergaris di bawah deskripsi.'),
    photo('fotoArmada', 'Foto armada (opsional)', 'Panel kanan. Kosong = panel hijau dengan ikon truk.'),
    text('judulPanel', 'Judul panel armada', 'Teks besar di panel kanan, mis. "Armada khusus limbah B3".'),
  ],
}

const flowCard = (name: string, label: string, where: string): Field =>
  group(
    name,
    label,
    [
      {
        type: 'row',
        fields: [
          text('judul', 'Judul', '', { admin: { width: '33%', description: undefined } }),
          text('deskripsi', 'Deskripsi', '', { admin: { width: '33%', description: undefined } }),
          text('tag', 'Tag', '', { admin: { width: '33%', description: undefined } }),
        ],
      },
    ],
    where,
  )

const kepatuhan: Tab = {
  name: 'kepatuhan',
  label: 'Kepatuhan',
  description: 'Bagian 05 — Kepatuhan (latar pasir) beserta tabel legalitas.',
  fields: [
    sectionLabel('bagian Kepatuhan'),
    sectionTitle('bagian Kepatuhan'),
    paragraph('intro', 'Paragraf pengantar', 'Paragraf di bawah judul.'),
    {
      type: 'row',
      fields: [
        {
          name: 'angka',
          type: 'text',
          label: 'Angka ambang',
          admin: { width: '25%', description: 'Angka besar, mis. "3%".' },
        },
        paragraph('keteranganAngka', 'Keterangan angka', 'Teks kecil di bawah angka besar.', {
          admin: { width: '75%', rows: 2 },
        }),
      ],
    },
    {
      type: 'collapsible',
      label: 'Bagan alur B3 → non-B3',
      fields: [
        flowCard('alurSbe', 'Kartu atas: SBE (tag merah-coklat)', 'Kartu SBE dari refinery dengan tag bahaya.'),
        text('alurProses', 'Pill proses', 'Pill gelap di garis penghubung, mis. "Solvent extraction di BIOSOIL".'),
        flowCard('alurSbeo', 'Kartu kiri bawah: SBEO (amber)', 'Satu-satunya kartu berwarna amber (minyak).'),
        flowCard('alurDobe', 'Kartu kanan bawah: DOBE (hijau)', 'Kartu DOBE non-B3.'),
      ],
    },
    {
      type: 'collapsible',
      label: 'Tabel legalitas',
      fields: [
        {
          type: 'row',
          fields: [
            text('legalJudul', 'Judul tabel', 'Mis. "Legalitas & perizinan".', { admin: { width: '50%' } }),
            text('legalCatatan', 'Catatan', 'Teks kecil di kanan judul tabel.', { admin: { width: '50%' } }),
          ],
        },
        {
          type: 'row',
          fields: [
            text('kolomDokumen', 'Kolom 1', '', { admin: { width: '25%', description: undefined } }),
            text('kolomNomor', 'Kolom 2', '', { admin: { width: '25%', description: undefined } }),
            text('kolomPenerbit', 'Kolom 3', '', { admin: { width: '25%', description: undefined } }),
            text('kolomBerlaku', 'Kolom 4', '', { admin: { width: '25%', description: undefined } }),
          ],
        },
        {
          name: 'kelompokPemegang',
          type: 'array',
          label: 'Kelompok pemegang',
          labels: { singular: 'Kelompok', plural: 'Kelompok' },
          admin: {
            description:
              'Header hijau tabel. Isi dokumen diambil dari menu Dokumen Legalitas dengan "Pemegang" yang sama persis.',
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'nama',
                  type: 'text',
                  label: 'Nama pemegang',
                  required: true,
                  admin: { width: '50%' },
                },
                text('peran', 'Peran', 'Teks hijau di kanan header.', { admin: { width: '50%' } }),
              ],
            },
          ],
        },
      ],
    },
  ],
}

const galeri: Tab = {
  name: 'galeri',
  label: 'Galeri',
  description: 'Bagian 06 — Galeri. Fotonya diatur di menu Galeri.',
  fields: [sectionLabel('bagian Galeri'), sectionTitle('bagian Galeri')],
}

const audienceCard = (name: string, label: string): Field =>
  group(name, label, [
    text('judul', 'Judul', ''),
    paragraph('deskripsi', 'Deskripsi', ''),
    text('tautan', 'Teks tautan', 'Tautan panah hijau → ke formulir kontak.'),
  ])

const kemitraan: Tab = {
  name: 'kemitraan',
  label: 'Kemitraan',
  description: 'Bagian "Bekerja sama dengan BIOSOIL" (latar hijau gelap, dua kartu).',
  fields: [
    text('label', 'Label bagian', 'Label hijau kecil di atas judul.'),
    sectionTitle('bagian Kemitraan'),
    audienceCard('kartu1', 'Kartu A — refinery'),
    audienceCard('kartu2', 'Kartu B — pembeli SBEO'),
  ],
}

const kontak: Tab = {
  name: 'kontak',
  label: 'Kontak',
  description: 'Bagian 07 — Kontak. Nomor, email, alamat & peta diatur di Pengaturan Situs.',
  fields: [
    sectionLabel('bagian Kontak'),
    sectionTitle('bagian Kontak'),
    paragraph('lead', 'Paragraf pengantar', 'Paragraf di bawah judul.'),
    {
      type: 'collapsible',
      label: 'Label data kontak',
      fields: [
        {
          type: 'row',
          fields: [
            text('labelTelepon', 'Label telepon', '', { admin: { width: '33%', description: undefined } }),
            text('labelEmail', 'Label email', '', { admin: { width: '33%', description: undefined } }),
            text('labelJam', 'Label jam operasional', '', { admin: { width: '33%', description: undefined } }),
          ],
        },
        {
          type: 'row',
          fields: [
            text('labelKantor', 'Label kartu kantor', '', { admin: { width: '33%', description: undefined } }),
            text('labelPabrik', 'Label kartu pabrik', '', { admin: { width: '33%', description: undefined } }),
            text('mapsCta', 'Teks tautan peta', '', { admin: { width: '33%', description: undefined } }),
          ],
        },
        text('whatsappCta', 'Teks tombol WhatsApp', 'Tombol WhatsApp (muncul bila nomor diisi).'),
      ],
    },
    group(
      'formulir',
      'Formulir',
      [
        text('judul', 'Judul formulir', ''),
        {
          type: 'row',
          fields: [
            text('nama', 'Label nama', '', { admin: { width: '33%', description: undefined } }),
            text('perusahaan', 'Label perusahaan', '', { admin: { width: '33%', description: undefined } }),
            text('email', 'Label email', '', { admin: { width: '33%', description: undefined } }),
          ],
        },
        {
          type: 'row',
          fields: [
            text('peran', 'Label pilihan peran', '', { admin: { width: '25%', description: undefined } }),
            text('opsiRefinery', 'Opsi: refinery', '', { admin: { width: '25%', description: undefined } }),
            text('opsiPembeli', 'Opsi: pembeli SBEO', '', { admin: { width: '25%', description: undefined } }),
            text('opsiLainnya', 'Opsi: lainnya', '', { admin: { width: '25%', description: undefined } }),
          ],
        },
        {
          type: 'row',
          fields: [
            text('pesan', 'Label pesan', '', { admin: { width: '33%', description: undefined } }),
            text('kirim', 'Tombol kirim', '', { admin: { width: '33%', description: undefined } }),
            text('mengirim', 'Tombol saat mengirim', 'Mis. "Mengirim…".', { admin: { width: '33%' } }),
          ],
        },
        paragraph('sukses', 'Pesan berhasil', 'Tampil setelah pesan terkirim.', { admin: { rows: 2 } }),
        paragraph('gagal', 'Pesan gagal', 'Tampil bila server gagal menyimpan pesan.', { admin: { rows: 2 } }),
        {
          type: 'row',
          fields: [
            text('errorWajib', 'Error: wajib diisi', '', { admin: { width: '33%', description: undefined } }),
            text('errorEmail', 'Error: email tidak valid', '', { admin: { width: '33%', description: undefined } }),
            text('errorTerlaluSering', 'Error: terlalu sering', '', { admin: { width: '33%', description: undefined } }),
          ],
        },
      ],
      'Label, pilihan, dan pesan status formulir "Kirim pesan".',
    ),
  ],
}

export const Homepage: GlobalConfig = {
  slug: 'homepage',
  label: 'Beranda',
  admin: {
    // Tampil di menu lewat components/admin/PageNavLinks (agar berada paling atas).
    group: false,
    description:
      'Semua teks & foto halaman utama, per bagian. Simpan sebagai draf untuk pratinjau, lalu klik Publikasikan agar tampil di website.',
  },
  versions: {
    drafts: {
      autosave: { interval: 1500 },
    },
    max: 30,
  },
  access: {
    read: publishedOrAuthenticated,
    readVersions: authenticated,
    update: authenticated,
  },
  hooks: {
    afterChange: [revalidateGlobalAfterChange],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [hero, tentang, proses, produk, pitaDobe, pengangkutan, kepatuhan, galeri, kemitraan, kontak],
    },
  ],
}
