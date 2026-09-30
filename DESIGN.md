# DESIGN.md — Sistem desain website BIOSOIL

Acuan visual: `design-reference/` (desktop 1440 px, mobile 390 px). Dokumen ini merangkum tokennya.

## Warna

| Token | Hex | Pemakaian |
|---|---|---|
| `forest-950` | `#042A21` | Footer |
| `forest-900` | `#063D30` | Hero, Proses, Kemitraan, header tabel legalitas, tombol gelap |
| `forest-800` | `#0B4A3B` | Latar foto di bagian gelap |
| `forest-700` | `#0F5241` | Garis kontur topografi di latar gelap, hover di latar gelap |
| `forest-600` | `#1A5E4B` | Garis tipis (hairline) di latar gelap |
| `brand` | `#085A47` | Warna logo. Label bagian, tautan, angka "3%" di latar terang |
| `brand-dark` | `#053D30` | Hover tautan di latar terang |
| `leaf` | `#4ADE70` | Aksen di latar gelap: tombol utama (teks `forest-900`), angka statistik, eyebrow, kata miring di judul hero |
| `leaf-hover` | `#7BE89A` | Hover tombol utama |
| `ivory` | `#F6F2EA` | Latar halaman; teks di latar gelap |
| `paper` | `#FBF8F2` | Kartu, formulir, tabel |
| `sand` | `#EFE8DA` | Latar bagian Kepatuhan |
| `sand-2` | `#E9E2D4` | Latar gambar, kepala kolom tabel |
| `line` | `#DCD3C2` | Garis & border di latar terang |
| `line-2` | `#E3DBCB` | Pemisah baris tabel/spesifikasi |
| `ink` | `#16201B` | Teks utama |
| `ink-2` | `#33403A` | Paragraf |
| `muted` | `#4E5751` | Teks sekunder |
| `muted-2` | `#6B6353` | Caption, sumber, placeholder |
| `on-dark` | `#BCD3C9` | Paragraf di latar gelap |
| `on-dark-2` | `#A8C4B8` / `#86AB9D` | Teks kecil / caption di latar gelap |
| `amber` | `#C8963E` | **Hanya minyak/SBEO**: lapisan minyak di ilustrasi, kartu SBEO di bagan alur |
| `amber-tint` / `amber-ink` | `#F5E6C8` / `#6B3F0A` | Tag "Produk bahan baku" |
| `hazard-tint` / `hazard-ink` | `#F2DCCF` / `#5A2410` | Tag "Limbah B3 · B413" |
| `safe-tint` | `#DCE8E1` | Tag "Non-B3 · N108" (teks `forest-900`) |

Semua pasangan teks/latar di atas sudah ≥ 4.5:1, kecuali teks besar ≥ 24 px yang ≥ 3:1.

## Tipografi

- **Display**: Fraunces (opsz, wght 300–600, italic). Judul memakai weight 400; angka statistik weight 300.
- **Body**: IBM Plex Sans 400/500/600.
- **Chinese**: fallback Noto Serif SC (judul) / Noto Sans SC (body).

| Elemen | Desktop | Mobile |
|---|---|---|
| H1 hero | 68 / 1.06, tracking −0.02em; kata aksen italic warna `leaf` | 40 / 1.08 |
| H2 bagian | 52 / 1.12, −0.015em | 32 / 1.15 |
| H3 kartu | 28–36 | 22–26 |
| Paragraf lead | 18–19 / 1.75 | 16 / 1.7 |
| Body | 15–17 / 1.7 | 14–15 / 1.7 |
| Label bagian | 13, 600, uppercase, tracking 0.16em, format "01 —— Label" | 11 |
| Angka statistik | 48 light, `leaf` | 34 |
| Angka "3%" | 184 light, tracking −0.04em, `brand` | 120 |

## Layout

- Lebar konten desktop 1248 px (padding samping 96 px). Mobile: padding 20 px.
- Jarak vertikal per bagian: desktop 128 px (Kemitraan 120 px), mobile 72 px.
- Radius: kartu/gambar 6 px, tombol 4 px, pill/chip 999 px.
- Header: tinggi 96 px (mobile 68), latar `forest-900` menyatu dengan hero, border bawah `forest-600`.

## Komponen

- **Latar kontur topografi**: 8 kurva tertutup konsentris (lihat `<svg>` di hero `desktop-part1.html`), stroke 1 px non-scaling, `forest-700`, diposisikan keluar dari kanan atas hero.
- **Ilustrasi "sampel inti"** (hero kanan): tabung 150×540 px (mobile 100×400), radius penuh, border `#2A6B58`. Isinya 6 lapisan dengan proporsi flex 17 / 11 / 22 / 10 / 18 / 22, warna `#2B2A24`, `#3E3B31`, `amber`, `#8C8471`, `#B9AE97`, `#D8CFBC`. Empat anotasi (garis `#4F8A76` + titik `leaf` + label kecil + nilai) sejajar dengan pusat lapisan ke-1, ke-3, ke-4, dan ke-6. Keterangan "bukan skala sebenarnya" ada di bawah tabung.
- **Baris statistik**: 4 kolom, border-left `forest-600`, border-top.
- **Timeline proses**: 5 node lingkaran 56 px (border `leaf`, angka Fraunces), dihubungkan garis horizontal. Di mobile menjadi vertikal. Di bawahnya chip "titik kontrol".
- **Kartu produk**: panel foto 280 px (mobile 220) dengan nomor "01/02" dan tag pill gelap di atas foto, lalu body berisi judul, deskripsi, `dl` spesifikasi, dan tautan panah.
- **Pita Pemanfaatan DOBE**: foto full-bleed 640 px dengan kartu `forest-900` di kiri bawah (mobile: foto 300 px di atas, teks di bawah).
- **Bagan kepatuhan**: kartu SBE (tag bahaya) → garis vertikal + pill "Solvent extraction" → dua kartu (SBEO amber, DOBE forest).
- **Tabel legalitas**: header grup `forest-900` (nama PT + peran `leaf`), kepala kolom `sand-2`, 4 kolom (Dokumen 3fr, Nomor 3fr, Penerbit 2.2fr, Berlaku 1.6fr). Nomor boleh multi-baris (`white-space: pre-line`) dengan angka tabular. Di mobile menjadi kartu.
- **Galeri**: grid 4 kolom × baris 280 px dengan span sesuai `content/gallery.json`, caption berupa pill `forest-900` di kiri bawah. Mobile: 2 kolom, baris 170 px.
- **Formulir**: input bergaris bawah (`#BDB39F`), label uppercase 12 px, tombol gelap penuh.
- **Footer**: 4 kolom (merek 2fr · navigasi · kontak · sertifikasi), logo lengkap versi terang tinggi 96 px, tagline uppercase `leaf`, paragraf deskripsi, baris hak cipta.

## Tidak boleh

- Gradient wash, emoji, Inter/Roboto/Arial, kartu dengan border kiri tebal.
- Amber di luar konteks minyak/SBEO.
- Teks di atas foto tanpa latar (caption selalu dalam pill gelap).
