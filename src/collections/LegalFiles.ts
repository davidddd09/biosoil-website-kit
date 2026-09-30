import path from 'path'
import type { CollectionConfig } from 'payload'
import { fileURLToPath } from 'url'

import { authenticated, isAdmin } from '@/access'

const dirname = path.dirname(fileURLToPath(import.meta.url))

/**
 * Salinan PDF dokumen legal. PRIVAT: file hanya bisa diunduh oleh pengguna yang login,
 * dan disimpan di luar folder publik (`/legal-files`).
 */
export const LegalFiles: CollectionConfig = {
  slug: 'legal-files',
  labels: { singular: 'Lampiran Legal (PDF)', plural: 'Lampiran Legal (PDF)' },
  admin: {
    group: 'Konten',
    description:
      'Salinan PDF dokumen legalitas. Tidak pernah tampil di website publik — hanya bisa dibuka setelah login admin.',
    defaultColumns: ['filename', 'title', 'updatedAt'],
  },
  access: {
    read: authenticated,
    create: authenticated,
    update: authenticated,
    delete: isAdmin,
  },
  upload: {
    staticDir: path.resolve(dirname, '../../legal-files'),
    mimeTypes: ['application/pdf'],
    focalPoint: false,
    crop: false,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Judul lampiran',
      admin: { description: 'Opsional, mis. "SLO 2025 — scan bertanda tangan".' },
    },
  ],
}
