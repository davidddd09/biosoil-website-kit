import path from 'path'
import type { CollectionConfig } from 'payload'

import { authenticated, isAdmin } from '@/access'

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
    // Relatif ke folder kerja server (root proyek / /app di Docker), bukan ke file ini: di build
    // produksi (standalone) letak file kode berbeda. Bisa diganti lewat env LEGAL_FILES_DIR.
    staticDir: path.resolve(process.cwd(), process.env.LEGAL_FILES_DIR || 'legal-files'),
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
