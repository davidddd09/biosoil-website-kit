/**
 * `pnpm seed` — isi database dari content/*.json dan assets/. Idempoten:
 * - Data yang sudah ada TIDAK ditimpa (aman dijalankan berulang, tidak membuat duplikat).
 * - `pnpm seed:force` (SEED_FORCE=1) mengembalikan Beranda, Pengaturan Situs, Galeri, dan Dokumen Legalitas
 *   ke isi JSON (menimpa perubahan dari admin). Media & pengguna tidak pernah dihapus.
 */
import config from '@payload-config'
import path from 'path'
import { getPayload, type Payload } from 'payload'

import { PASSWORD_MIN_LENGTH } from '@/collections/Users'
import { revalidateToken } from '@/lib/revalidate-token'
import { locales, type Locale } from '@/i18n/config'

import {
  buildHomepage,
  buildSiteSettings,
  galleryContent,
  mediaAssets,
  siteContent,
  type MediaIds,
} from './content'
import { stripPlaceholders } from './placeholders'
import { attachArrayIds, parseIndonesianDate } from './utils'

const FORCE = process.env.SEED_FORCE === '1' || process.argv.includes('force')
const IS_PROD = process.env.NODE_ENV === 'production'
const context = { disableRevalidate: true }

const log = (msg: string) => console.log(`  ${msg}`)
const section = (title: string) => console.log(`\n▸ ${title}`)

type GlobalSlug = 'homepage' | 'site-settings'

/**
 * Mencatat field yang di JSON masih placeholder, lalu di akhir memeriksa nilai terkini di database
 * sehingga yang dicetak hanya yang benar-benar masih kosong (juga saat seed dijalankan ulang).
 */
class PlaceholderReport {
  private entries = new Map<string, { slug: GlobalSlug; path: string; locales: Set<Locale>; original: string }>()
  private notes: string[] = []

  add(slug: GlobalSlug, path: string, locale: Locale, original: string) {
    const key = `${slug}|${path}`
    const entry = this.entries.get(key)
    if (entry) entry.locales.add(locale)
    else this.entries.set(key, { slug, path, locales: new Set([locale]), original })
  }

  note(text: string) {
    this.notes.push(text)
  }

  async print(payload: Payload) {
    const docs = new Map<string, unknown>()
    const read = async (slug: GlobalSlug, locale: Locale) => {
      const key = `${slug}|${locale}`
      if (!docs.has(key)) {
        docs.set(key, await payload.findGlobal({ slug, locale, fallbackLocale: false, depth: 0 }))
      }
      return docs.get(key)
    }

    const lines: string[] = []
    for (const { slug, path: p, locales: locs, original } of this.entries.values()) {
      const stillEmpty: Locale[] = []
      for (const locale of locs) {
        const value = getPath(await read(slug, locale), p)
        if (value === '' || value === null || value === undefined) stillEmpty.push(locale)
      }
      if (stillEmpty.length) lines.push(`${prettyPath(slug, p)}  [${stillEmpty.join(', ')}]  ← ${original}`)
    }
    lines.push(...this.notes)

    console.log('\n────────────────────────────────────────────────────────────')
    if (lines.length === 0) {
      console.log('Semua konten terisi. Tidak ada placeholder.')
      return
    }
    console.log('Konten yang BELUM diisi (elemennya disembunyikan di website sampai diisi di admin):\n')
    for (const line of lines) console.log(`  • ${line}`)
  }
}

const getPath = (obj: unknown, p: string): unknown =>
  p.split('.').reduce<unknown>((acc, key) => (acc && typeof acc === 'object' ? (acc as Record<string, unknown>)[key] : undefined), obj)

const report = new PlaceholderReport()

const GLOBAL_LABELS: Record<GlobalSlug, string> = { homepage: 'Beranda', 'site-settings': 'Pengaturan Situs' }
const prettyPath = (slug: GlobalSlug, p: string) =>
  [GLOBAL_LABELS[slug], ...p.split('.').map((part) => (/^\d+$/.test(part) ? `#${Number(part) + 1}` : part))].join(' › ')

async function seedAdmin(payload: Payload) {
  section('Akun admin')
  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD
  if (!email || !password) {
    log('SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD kosong → dilewati.')
    return
  }

  const existing = await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1, depth: 0 })
  if (existing.docs[0]) {
    log(`${email} sudah ada (password tidak diubah).`)
    return
  }

  const weak = password.length < PASSWORD_MIN_LENGTH
  if (weak && IS_PROD) {
    throw new Error(`SEED_ADMIN_PASSWORD minimal ${PASSWORD_MIN_LENGTH} karakter di produksi.`)
  }
  await payload.create({
    collection: 'users',
    data: { email, password, name: 'Administrator', role: 'admin' },
    context: { ...context, skipPasswordPolicy: weak },
  })
  log(`${email} dibuat (peran admin).`)
  if (weak) {
    log(`⚠ Password lebih pendek dari ${PASSWORD_MIN_LENGTH} karakter — hanya diizinkan di development.`)
  }
}

async function seedMedia(payload: Payload): Promise<MediaIds> {
  section('Media')
  const ids: MediaIds = {}
  for (const asset of mediaAssets) {
    const filename = path.basename(asset.file)
    const altFor = (locale: Locale) => asset.alt ?? siteContent[locale][asset.captionKey!]!
    const focal = asset.focal ? { focalX: asset.focal[0], focalY: asset.focal[1] } : {}

    const found = await payload.find({
      collection: 'media',
      where: { filename: { equals: filename } },
      limit: 1,
      depth: 0,
    })
    let id = found.docs[0]?.id

    if (!id) {
      const created = await payload.create({
        collection: 'media',
        locale: 'id',
        data: { alt: altFor('id'), ...focal },
        filePath: path.join(process.cwd(), asset.file),
        context,
      })
      id = created.id
      log(`+ ${filename}`)
    } else if (FORCE) {
      await payload.update({ collection: 'media', id, locale: 'id', data: { alt: altFor('id'), ...focal }, context })
      log(`↻ ${filename}`)
    } else {
      log(`= ${filename} (sudah ada)`)
      ids[filename] = id
      continue
    }

    for (const locale of locales.filter((l) => l !== 'id')) {
      await payload.update({ collection: 'media', id, locale, data: { alt: altFor(locale) }, context })
    }
    ids[filename] = id
  }
  return ids
}

async function prepareCollection(payload: Payload, collection: 'gallery' | 'legal-documents', label: string) {
  const { totalDocs } = await payload.count({ collection })
  if (totalDocs > 0 && !FORCE) {
    log(`${label} sudah berisi ${totalDocs} data → dilewati (pakai "pnpm seed:force" untuk mengisi ulang).`)
    return false
  }
  if (totalDocs > 0) {
    await payload.delete({ collection, where: { id: { exists: true } }, context })
    log(`${label}: ${totalDocs} data lama dihapus (seed:force).`)
  }
  return true
}

async function seedLegalDocuments(payload: Payload) {
  section('Dokumen Legalitas')
  if (!(await prepareCollection(payload, 'legal-documents', 'Dokumen Legalitas'))) return

  let order = 0
  for (const [groupIndex, group] of siteContent.id.legal_groups.entries()) {
    for (const [rowIndex, row] of group.rows.entries()) {
      order += 10
      const date = parseIndonesianDate(row.v)
      const doc = await payload.create({
        collection: 'legal-documents',
        locale: 'id',
        data: {
          dokumen: row.d,
          pemegang: group.name,
          nomor: row.n,
          penerbit: row.i,
          berlakuSampai: date,
          berlakuTeks: date ? '' : row.v,
          urutan: order,
          tampil: true,
        },
        context,
      })
      for (const locale of locales.filter((l) => l !== 'id')) {
        const translated = siteContent[locale].legal_groups[groupIndex]!.rows[rowIndex]!
        await payload.update({
          collection: 'legal-documents',
          id: doc.id,
          locale,
          data: { dokumen: translated.d, penerbit: translated.i, berlakuTeks: date ? '' : translated.v },
          context,
        })
      }
      log(`+ ${row.d}${date ? ` (berlaku s.d. ${row.v})` : ''}`)
    }
  }
}

async function seedGallery(payload: Payload, media: MediaIds) {
  section('Galeri')
  if (!(await prepareCollection(payload, 'gallery', 'Galeri'))) return

  for (const [index, entry] of galleryContent.entries()) {
    // Tile armada memakai placeholder "[Foto armada]" sebagai isi gambar; keterangannya = judul armada.
    const captionKey = entry.caption_key === 'ph_fleet' ? 'tr_fleet' : entry.caption_key
    const foto = entry.image ? media[path.basename(entry.image)] : null
    const wide = entry.span === 'wide' || entry.span === 'wide-tall'

    const doc = await payload.create({
      collection: 'gallery',
      locale: 'id',
      data: {
        foto,
        caption: siteContent.id[captionKey]!,
        ukuran: entry.span,
        kolom: wide ? (String(entry.cols) as '2' | '3') : undefined,
        fokus: entry.focus ?? '',
        urutan: (index + 1) * 10,
        tampil: true,
      },
      context,
    })
    for (const locale of locales.filter((l) => l !== 'id')) {
      await payload.update({
        collection: 'gallery',
        id: doc.id,
        locale,
        data: { caption: siteContent[locale][captionKey]! },
        context,
      })
    }
    log(`+ ${siteContent.id[captionKey]}${foto ? '' : ' (tanpa foto → disembunyikan)'}`)
  }
}

async function seedGlobal(
  payload: Payload,
  slug: GlobalSlug,
  build: (locale: Locale) => Record<string, unknown>,
  isSeeded: (doc: Record<string, unknown>) => boolean,
) {
  section(GLOBAL_LABELS[slug])
  const cleaned = Object.fromEntries(
    locales.map((locale) => [
      locale,
      stripPlaceholders(build(locale), (p, original) => report.add(slug, p, locale, original)),
    ]),
  ) as Record<Locale, Record<string, unknown>>

  const current = (await payload.findGlobal({ slug, locale: 'id', depth: 0 })) as unknown as Record<string, unknown>
  if (isSeeded(current) && !FORCE) {
    log('Sudah terisi → dilewati (pakai "pnpm seed:force" untuk mengisi ulang).')
    return
  }

  let base: unknown
  for (const locale of locales) {
    const data = cleaned[locale]
    const payloadData = base ? attachArrayIds(data, base) : data
    await payload.updateGlobal({
      slug,
      locale,
      data: (slug === 'homepage' ? { ...payloadData, _status: 'published' } : payloadData) as never,
      depth: 0,
      context,
    })
    if (!base) base = await payload.findGlobal({ slug, locale: 'id', depth: 0 })
    log(`✓ ${locale}`)
  }
}

/**
 * Seed berjalan di proses lain (atau container `tools`), jadi cache konten di server website yang sedang
 * berjalan perlu dibersihkan lewat endpoint internal. Bila website belum berjalan, tidak ada cache.
 */
async function clearWebsiteCache() {
  section('Cache website')
  const base = (process.env.REVALIDATE_URL || process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '')
  const secret = process.env.PAYLOAD_SECRET
  if (!base || !secret) return log('Dilewati (REVALIDATE_URL / PAYLOAD_SECRET kosong).')
  try {
    const res = await fetch(`${base}/next/revalidate`, {
      method: 'POST',
      headers: { 'x-revalidate-token': revalidateToken(secret) },
      signal: AbortSignal.timeout(10_000),
    })
    log(res.ok ? `✓ Dibersihkan (${base})` : `⚠ Gagal (${res.status}) — konten baru tampil setelah ada perubahan di admin atau app di-restart.`)
  } catch {
    log(`Website di ${base} tidak sedang berjalan — tidak ada cache untuk dibersihkan.`)
  }
}

async function main() {
  console.log(`BIOSOIL seed${FORCE ? ' (force: isi ulang dari JSON)' : ''}`)
  const payload = await getPayload({ config })

  await seedAdmin(payload)
  const media = await seedMedia(payload)
  await seedLegalDocuments(payload)
  await seedGallery(payload, media)
  await seedGlobal(
    payload,
    'site-settings',
    (locale) => buildSiteSettings(siteContent[locale], locale, media),
    (doc) => Boolean(doc.namaPerusahaan),
  )
  await seedGlobal(
    payload,
    'homepage',
    (locale) => buildHomepage(siteContent[locale], locale, media),
    (doc) => Boolean((doc.hero as { judul?: string } | undefined)?.judul),
  )

  const tilesWithoutPhoto = await payload.find({
    collection: 'gallery',
    where: { foto: { exists: false } },
    depth: 0,
    limit: 100,
  })
  for (const tile of tilesWithoutPhoto.docs) {
    report.note(`Galeri › "${tile.caption}": foto belum ada (tile disembunyikan)`)
  }
  const home = await payload.findGlobal({ slug: 'homepage', depth: 0 })
  if (!home.pengangkutan?.fotoArmada) {
    report.note('Beranda › pengangkutan › fotoArmada: foto armada belum ada (tampil panel hijau ber-ikon truk)')
  }
  await clearWebsiteCache()
  await report.print(payload)
}

try {
  await main()
  process.exit(0)
} catch (error) {
  console.error('\nSeed gagal:', error)
  process.exit(1)
}
