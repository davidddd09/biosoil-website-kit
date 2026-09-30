import fs from 'fs'
import path from 'path'

import type { Locale } from '@/i18n/config'
import type { Homepage, SiteSetting } from '@/payload-types'

import { extras, mapsLinks } from './extras'

type KV = { k: string; v: string }

/** Bentuk content/site-content.json per locale (hanya key yang dipakai). */
export type LocaleContent = Record<string, string> & {
  stats: { v: string; l: string }[]
  steps: { n: string; t: string; d: string }[]
  ctrl: { n: string }[]
  p1_specs: KV[]
  p2_specs: KV[]
  tr_points: KV[]
  foot_cert_items: { n: string }[]
  legal_groups: {
    name: string
    role: string
    rows: { d: string; n: string; i: string; v: string }[]
  }[]
}

export type GalleryEntry = {
  image: string | null
  caption_key: string
  span: 'normal' | 'wide' | 'tall' | 'wide-tall'
  cols: number
  rows: number
  focus?: string
}

const root = process.cwd()
const readJson = <T>(file: string): T => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8')) as T

export const siteContent = readJson<Record<Locale, LocaleContent>>('content/site-content.json')
export const galleryContent = readJson<GalleryEntry[]>('content/gallery.json')

/** File di assets/ → key caption (alt) dan titik fokus dari mockup (object-position). */
export const mediaAssets: { file: string; captionKey?: string; alt?: string; focal?: [number, number] }[] = [
  { file: 'assets/images/plant-aerial.jpg', captionKey: 'cap_aerial', focal: [44, 50] },
  { file: 'assets/images/plant-site.jpg', captionKey: 'cap_plant', focal: [50, 74] },
  { file: 'assets/images/solvent-extraction-unit.jpg', captionKey: 'cap_extract', focal: [50, 58] },
  { file: 'assets/images/laboratory.jpg', captionKey: 'cap_lab', focal: [30, 50] },
  { file: 'assets/images/sbe-fresh.jpg', captionKey: 'cap_sbe', focal: [50, 60] },
  { file: 'assets/images/dobe-bricks.jpg', captionKey: 'cap_bricks', focal: [50, 45] },
  { file: 'assets/images/dobe-n108.jpg', captionKey: 'cap_dobe', focal: [40, 50] },
  { file: 'assets/images/sbe-warehouse.jpg', captionKey: 'cap_whs', focal: [50, 55] },
  { file: 'assets/images/sbeo-pour.jpg', captionKey: 'cap_sbeo', focal: [50, 66] },
  { file: 'assets/images/sbeo-beaker.jpg', captionKey: 'cap_sbeo_lab', focal: [50, 62] },
  { file: 'assets/logo/logo-light-compact.png', alt: 'BIOSOIL — PT Biomass Soil Industry' },
  { file: 'assets/logo/logo-light.png', alt: 'BIOSOIL — PT Biomass Soil Industry' },
  { file: 'assets/logo/logo-original.png', alt: 'BIOSOIL — PT Biomass Soil Industry' },
]

/** Nama file (tanpa folder) → id dokumen Media. */
export type MediaIds = Record<string, number>

const kv = (rows: KV[]) => rows.map((r) => ({ label: r.k, nilai: r.v }))

type HomepageData = Omit<Homepage, 'id' | 'updatedAt' | 'createdAt' | '_status'>
type SiteSettingsData = Omit<SiteSetting, 'id' | 'updatedAt' | 'createdAt'>

export function buildHomepage(t: LocaleContent, locale: Locale, media: MediaIds): HomepageData {
  const x = extras[locale]
  return {
    hero: {
      eyebrow: t.hero_eyebrow,
      judul: t.hero_title_a,
      judulAksen: t.hero_title_em,
      subjudul: t.hero_sub,
      cta1: t.hero_cta1,
      cta2: t.hero_cta2,
      trust: t.hero_trust,
      anotasi: [1, 2, 3, 4].map((i) => ({ label: t[`sp${i}k`], nilai: t[`sp${i}v`] })),
      captionIlustrasi: t.cap_illus,
      statistik: t.stats.map((s) => ({ label: s.l, nilai: s.v })),
    },
    tentang: {
      label: t.about_k,
      judul: t.about_title,
      fotoUtama: media['plant-aerial.jpg'],
      paragraf1: t.about_p1,
      paragraf2: t.about_p2,
      sbeFoto: media['sbe-fresh.jpg'],
      sbeJudul: t.sbe_q,
      sbeIsi: t.sbe_a,
      regulasiLabel: t.reg_k,
      regulasiTeks: t.sbe_reg,
      sumber: t.bar_src,
    },
    proses: {
      label: t.proc_k,
      judul: t.proc_title,
      intro: t.proc_intro,
      foto1: media['solvent-extraction-unit.jpg'],
      foto2: media['laboratory.jpg'],
      langkah: t.steps.map((s) => ({ judul: s.t, deskripsi: s.d })),
      kontrolLabel: t.ctrl_k,
      titikKontrol: t.ctrl.map((c) => ({ nama: c.n })),
    },
    produk: {
      label: t.prod_k,
      judul: t.prod_title,
      intro: t.prod_intro,
      produk1: {
        tag: t.p1_tag,
        foto: media['sbeo-pour.jpg'],
        // Mockup: kartu SBEO memakai `p1_full` sebagai judul dan tidak punya subjudul.
        nama: t.p1_full,
        subjudul: '',
        deskripsi: t.p1_desc,
        spesifikasi: kv(t.p1_specs),
      },
      produk2: {
        tag: t.p2_tag,
        foto: media['dobe-n108.jpg'],
        nama: t.p2_name,
        subjudul: t.p2_full,
        deskripsi: t.p2_desc,
        spesifikasi: kv(t.p2_specs),
      },
      tautan: t.p_more,
    },
    pitaDobe: {
      label: t.band_k,
      judul: t.band_t,
      deskripsi: t.band_d,
      foto: media['dobe-bricks.jpg'],
    },
    pengangkutan: {
      label: t.tr_k,
      judul: t.tr_title,
      deskripsi: t.tr_desc,
      poin: kv(t.tr_points),
      fotoArmada: null,
      judulPanel: t.tr_fleet,
    },
    kepatuhan: {
      label: t.comp_k,
      judul: t.comp_title,
      intro: t.comp_intro,
      angka: '3%',
      keteranganAngka: t.three_cap,
      alurSbe: { judul: t.flow_a_t, deskripsi: t.flow_a_d, tag: t.flow_a_tag },
      alurProses: t.flow_arrow,
      alurSbeo: { judul: t.flow_b_t, deskripsi: t.flow_b_d, tag: t.flow_b_tag },
      alurDobe: { judul: t.flow_c_t, deskripsi: t.flow_c_d, tag: t.flow_c_tag },
      legalJudul: t.legal_title,
      legalCatatan: t.legal_note,
      kolomDokumen: t.lh_doc,
      kolomNomor: t.lh_no,
      kolomPenerbit: t.lh_issuer,
      kolomBerlaku: t.lh_valid,
      kelompokPemegang: t.legal_groups.map((g) => ({ nama: g.name, peran: g.role })),
    },
    galeri: {
      label: t.gal_k,
      judul: t.gal_title,
    },
    kemitraan: {
      label: t.aud_k,
      judul: t.aud_title,
      kartu1: { judul: t.a1_t, deskripsi: t.a1_d, tautan: t.a1_c },
      kartu2: { judul: t.a2_t, deskripsi: t.a2_d, tautan: t.a2_c },
    },
    kontak: {
      label: t.con_k,
      judul: t.con_title,
      lead: t.con_lead,
      labelTelepon: t.l_phone,
      labelEmail: t.l_email,
      labelJam: t.l_hours,
      labelKantor: t.l_office,
      labelPabrik: t.l_plant,
      mapsCta: t.map_cta,
      whatsappCta: x.whatsappCta,
      formulir: {
        judul: t.f_title,
        nama: t.f_name,
        perusahaan: t.f_company,
        email: t.f_email,
        peran: t.f_role,
        opsiRefinery: t.f_r1,
        opsiPembeli: t.f_r2,
        opsiLainnya: t.f_r3,
        pesan: t.f_msg,
        kirim: t.f_send,
        mengirim: x.mengirim,
        sukses: x.sukses,
        gagal: x.gagal,
        errorWajib: x.errorWajib,
        errorEmail: x.errorEmail,
        errorTerlaluSering: x.errorTerlaluSering,
      },
    },
  }
}

export function buildSiteSettings(t: LocaleContent, locale: Locale, media: MediaIds): SiteSettingsData {
  const x = extras[locale]
  return {
    namaPerusahaan: 'PT Biomass Soil Industry',
    namaMerek: 'BIOSOIL',
    logoRingkas: media['logo-light-compact.png'],
    logoTerang: media['logo-light.png'],
    logoAsli: media['logo-original.png'],
    telepon: t.v_phone,
    whatsapp: '',
    email: t.v_email,
    emailNotifikasi: '',
    jamOperasional: t.v_hours,
    alamatKantor: t.v_addr,
    alamatPabrik: t.v_plant,
    mapsKantor: mapsLinks.kantor,
    mapsPabrik: mapsLinks.pabrik,
    navigasi: {
      tentang: t.nav_about,
      proses: t.nav_process,
      produk: t.nav_products,
      legalitas: t.nav_compliance,
      galeri: t.nav_gallery,
      kontak: t.nav_contact,
      ctaKontak: t.cta_contact,
      labelNavigasi: t.nav_label,
      labelBahasa: t.lang_label,
      bukaMenu: t.menu,
      tutupMenu: x.tutupMenu,
      lewatiKonten: x.lewatiKonten,
    },
    footer: {
      tagline: t.foot_desc,
      deskripsi: t.foot_about,
      judulNavigasi: t.foot_nav,
      judulKontak: t.foot_contact,
      judulSertifikasi: t.foot_cert,
      sertifikasi: t.foot_cert_items.map((c) => ({ teks: c.n })),
      hakCipta: t.foot,
      lokasi: t.foot_loc,
    },
    seo: {
      judul: x.seoJudul,
      deskripsi: t.foot_about,
      ogImage: media['plant-aerial.jpg'],
    },
  }
}
