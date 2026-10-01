# Design System Master — BIOSOIL

> **Logika:** saat membangun sebuah halaman, cek dulu `design-system/biosoil/pages/<halaman>.md`. Bila ada, aturannya menimpa file ini. Bila tidak, ikuti file ini.
>
> **Sumber kebenaran:** `DESIGN.md` + mockup `design-reference/` (desktop 1440 px, mobile 390 px). File ini merangkum keduanya dalam bentuk token Tailwind (`src/app/(frontend)/globals.css`). Bila ada perbedaan, **DESIGN.md dan mockup yang menang**.
>
> Dibuat dengan ui-ux-pro-max (`--persist`) pada 30 Sept 2026, lalu palet & tipografi hasil generator (navy + Plus Jakarta Sans) **diganti** dengan token DESIGN.md. Yang dipertahankan dari generator: gaya *Accessible & Ethical* dan pola *Trust & Authority* (kredensial terlihat, formulir ringan).

**Produk:** company profile B2B satu halaman, 3 bahasa (id/en/zh). **Pembaca:** refinery sawit (pemasok SBE) & pembeli SBEO domestik/ekspor.
**Gaya:** editorial-industrial — serif display (Fraunces) di atas latar ivory/hijau hutan, garis rambut (hairline) alih-alih bayangan, foto nyata berkapsyen pill gelap.

---

## 1. Warna (token Tailwind: `bg-forest-900`, `text-leaf`, dst.)

| Token | Hex | Pemakaian |
|---|---|---|
| `forest-950` | `#042A21` | Footer |
| `forest-900` | `#063D30` | Hero/header, Proses, Kemitraan, header tabel legal, tombol gelap, pill kapsyen |
| `forest-800` | `#0B4A3B` | Latar foto di bagian gelap |
| `forest-700` | `#0F5241` | Kontur topografi, hover di latar gelap, garis footer |
| `forest-600` | `#1A5E4B` | Hairline di latar gelap |
| `brand` | `#085A47` | Label bagian, tautan, angka "3%", fokus di latar terang |
| `brand-dark` | `#053D30` | Hover tautan di latar terang |
| `leaf` | `#4ADE70` | Aksen di latar gelap: tombol utama (teks `forest-900`), angka statistik, eyebrow, kata miring hero, fokus di latar gelap |
| `leaf-hover` | `#7BE89A` | Hover tombol utama |
| `ivory` | `#F6F2EA` | Latar halaman; teks di latar gelap |
| `paper` | `#FBF8F2` | Kartu, formulir, tabel |
| `sand` / `sand-2` | `#EFE8DA` / `#E9E2D4` | Latar Kepatuhan / latar gambar & kepala kolom tabel |
| `line` / `line-2` | `#DCD3C2` / `#E3DBCB` | Border / pemisah baris |
| `ink` / `ink-2` | `#16201B` / `#33403A` | Teks utama / paragraf |
| `muted` / `muted-2` | `#4E5751` / `#6B6353` | Teks sekunder / caption, sumber |
| `on-dark` / `on-dark-2` / `on-dark-3` | `#BCD3C9` / `#A8C4B8` / `#86AB9D` | Paragraf / teks kecil / caption di latar gelap |
| `amber` | `#C8963E` | **Hanya minyak/SBEO** (lapisan minyak ilustrasi, kartu SBEO di bagan alur) |
| `amber-tint` / `amber-ink` | `#F5E6C8` / `#6B3F0A` | Tag "Produk bahan baku" |
| `hazard-tint` / `hazard-ink` | `#F2DCCF` / `#5A2410` | Tag "Limbah B3 · B413" (selalu merah-coklat) |
| `safe-tint` | `#DCE8E1` | Tag "Non-B3 · N108" (teks `forest-900`) |

Nilai mockup di luar token yang boleh dipakai apa adanya (hanya di komponen terkait): border tabung `#2A6B58`, garis anotasi `#4F8A76`, lapisan tabung `#2B2A24 #3E3B31 #8C8471 #B9AE97 #D8CFBC`, border tombol ghost `#6FA08F`, teks nav `#D6E4DE`, border kotak regulasi `#9FC7B6`, border kartu kepatuhan `#D6CCB8`, garis bawah input `#BDB39F`, latar panel foto produk `#E8D9B5` / `#ECEBE8`, hover tautan leaf `#8CF0AA`.

## 2. Tipografi

- Display: **Fraunces** (opsz, 300–600) → `font-display`; italic terpisah tanpa preload → `font-display-italic` (kata aksen hero). Judul weight 400; angka statistik & "3%" weight 300.
- Body: **IBM Plex Sans** 400/500/600 → `font-sans`.
- Tionghoa: font CJK bawaan sistem — serif (Songti SC / SimSun / Noto Serif CJK) untuk judul, sans (PingFang SC / Microsoft YaHei / Noto Sans CJK) untuk teks. Webfont Noto SC tidak dipakai agar Lighthouse /zh ≥ 90 (keputusan pemilik, 1 Okt 2026).

| Elemen | Desktop | Mobile |
|---|---|---|
| H1 hero | 68 / 1.06, −0.02em; kata aksen italic `leaf` | 40 / 1.08 |
| H2 bagian | 52 / 1.12, −0.015em (Kepatuhan 46 / 1.15) | 32 / 1.15 |
| H3 kartu | 28–36 | 22–26 |
| Lead | 18–19 / 1.75 | 16 / 1.7 |
| Body | 15–17 / 1.7 | 14–15 / 1.7 |
| Label bagian | 13, 600, uppercase, 0.16em, "01 —— Label" (garis 48×1) | 11 |
| Statistik | 48 light `leaf` | 34 |
| "3%" | 184 light, −0.04em, lh 0.9, `brand` | 120 |

## 3. Layout & spacing

- Konten desktop 1248 px (padding samping 96). Tablet 48. Mobile 20.
- Jarak vertikal bagian: desktop 128 (Kemitraan 120), mobile 72.
- Radius: kartu/gambar 6, tombol 4, pill/chip 999. **Tanpa bayangan** — pakai border/hairline.
- Breakpoint: `<768` mobile (acuan 390), `768–1023` tablet, `≥1024` desktop (acuan 1440).
- Header: tinggi 96 (mobile 68), latar `forest-900` menyatu dengan hero, border bawah `forest-600`.

## 4. Komponen

| Komponen | Spesifikasi |
|---|---|
| Tombol utama (latar gelap) | `leaf` / teks `forest-900`, tinggi 56, padding 0 28, radius 4, 15/600, 0.02em, ikon panah 18; hover `leaf-hover` |
| Tombol ghost (latar gelap) | teks ivory, border `#6FA08F`; hover border ivory |
| Tombol garis leaf (header) | teks & border `leaf`, tinggi 46, padding 0 22, 14/600; hover isi `leaf` teks `forest-900` |
| Tombol gelap (formulir) | `forest-900` / ivory, tinggi 56, penuh; hover `forest-700` |
| Pengalih bahasa | pill border `forest-600` padding 3; tombol min-w 48 × h 40, 13px; aktif `leaf`/`forest-900` 600 + `aria-pressed="true"`; non-aktif hover `forest-700` |
| Label bagian | "0N" + garis 48×1 + label; warna `brand` (terang) / `leaf` (gelap) |
| Kapsyen foto | pill `forest-900` teks ivory 12–13/500 di kiri bawah (di bagian gelap: pill ivory teks `forest-900` 600) |
| Latar kontur | 8 kurva konsentris, stroke 1 non-scaling `forest-700`, keluar dari kanan atas hero |
| Sampel inti | tabung 150×540 (mobile 100×400), lapisan flex 17/11/22/10/18/22, 4 anotasi di pusat lapisan 1, 3, 4, 6 |
| Statistik | 4 kolom, border-left & border-top `forest-600` |
| Timeline proses | 5 node lingkaran 56 border `leaf`, garis horizontal (mobile vertikal), chip titik kontrol |
| Kartu produk | panel foto 280 (mobile 220), nomor 01/02 + tag pill gelap, body padding 40, `dl` spesifikasi, tautan panah |
| Pita DOBE | foto full-bleed min 640, kartu `forest-900` 560 lebar di kiri bawah (mobile: foto 300 di atas) |
| Bagan kepatuhan | kartu SBE (tag bahaya) → garis vertikal + pill → 2 kartu (SBEO amber, DOBE forest) |
| Tabel legalitas | header grup `forest-900`, kepala kolom `sand-2`, grid 3fr/3fr/2.2fr/1.6fr, nomor `pre-line` + tabular-nums; mobile → kartu |
| Galeri | grid 4 kolom × baris 280, gap 16 (mobile 2 kolom × 170) |
| Formulir | input garis bawah `#BDB39F` tinggi 48, label uppercase 12/600 0.12em `muted-2` |
| Footer | 4 kolom (2fr·1fr·1fr·1fr), logo terang h 96, tagline uppercase `leaf` |

## 5. Aksesibilitas & interaksi (dari gaya *Accessible & Ethical*)

- Kontras teks ≥ 4.5:1 (teks ≥ 24 px ≥ 3:1) — pasangan token di atas sudah memenuhi.
- Fokus selalu terlihat: outline 2 px `brand` (latar terang) / `leaf` (latar gelap), offset 2.
- Target sentuh ≥ 44 px; tanpa `onClick` pada `div`; `alt` wajib; label formulir terlihat (bukan placeholder saja).
- Skip link ke konten utama; urutan heading berurutan (satu `h1`).
- Transisi 150–200 ms hanya pada warna/border; hormati `prefers-reduced-motion`.
- Elemen yang isinya kosong (placeholder `[...]` dari seed) **disembunyikan**, bukan ditampilkan kosong.

## 6. Dilarang

- Gradient wash, emoji, Inter/Roboto/Arial, bayangan dekoratif, kartu dengan border kiri tebal.
- Amber di luar konteks minyak/SBEO; aksen lain selalu hijau.
- Teks di atas foto tanpa latar (kapsyen selalu dalam pill).
- Mengubah urutan bagian mockup mengikuti "pola landing page" generik — urutan mengikuti `design-reference/`.

## 7. Checklist sebelum serah

- [ ] Dibandingkan dengan mockup di 1440 & 390 (plus cek 768 & 1024)
- [ ] Tidak ada scroll horizontal di 375 px
- [ ] Fokus keyboard terlihat di semua kontrol; `aria-pressed` di pengalih bahasa
- [ ] Gambar `next/image` dengan `sizes` benar; di bawah fold lazy
- [ ] `prefers-reduced-motion` dihormati
