import path from 'path'
import { APIError, type CollectionConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'

export const MEDIA_MAX_BYTES = 10 * 1024 * 1024

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Media', plural: 'Media' },
  admin: {
    group: 'Konten',
    description:
      'Semua foto yang tampil di website. Teks alternatif (alt) juga dipakai sebagai keterangan foto (pill gelap di pojok kiri bawah). Atur titik fokus agar potongan foto tepat.',
    defaultColumns: ['filename', 'alt', 'updatedAt'],
  },
  access: {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    beforeValidate: [
      ({ req, data }) => {
        if (req.file && req.file.size > MEDIA_MAX_BYTES) {
          throw new APIError('Ukuran foto maksimal 10 MB.', 400, undefined, true)
        }
        return data
      },
    ],
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  upload: {
    // Relatif ke folder kerja server (root proyek / /app di Docker), bukan ke file ini: di build
    // produksi (standalone) letak file kode berbeda. Bisa diganti lewat env MEDIA_DIR.
    staticDir: path.resolve(process.cwd(), process.env.MEDIA_DIR || 'media'),
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    focalPoint: true,
    crop: true,
    adminThumbnail: 'thumbnail',
    imageSizes: [
      { name: 'thumbnail', width: 400, withoutEnlargement: true },
      { name: 'md', width: 960, withoutEnlargement: true },
      { name: 'lg', width: 1600, withoutEnlargement: true },
      { name: 'og', width: 1200, height: 630, position: 'centre' },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Teks alternatif / keterangan',
      required: true,
      localized: true,
      admin: {
        description:
          'Wajib, dalam 3 bahasa. Jelaskan isi foto singkat (mis. "Unit solvent extraction"). Dibaca pembaca layar dan tampil sebagai keterangan foto.',
      },
    },
  ],
}
