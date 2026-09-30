import type { Access, CollectionConfig } from 'payload'

import { authenticated, isAdmin } from '@/access'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'

/** Publik hanya melihat dokumen yang dicentang "Tampil di website". */
const readVisibleOrAuthenticated: Access = ({ req }) => {
  if (req.user) return true
  return { tampil: { equals: true } }
}

export const LegalDocuments: CollectionConfig = {
  slug: 'legal-documents',
  labels: { singular: 'Dokumen Legalitas', plural: 'Dokumen Legalitas' },
  admin: {
    group: 'Konten',
    useAsTitle: 'dokumen',
    defaultColumns: ['dokumen', 'nomor', 'berlakuSampai', 'tampil', 'urutan'],
    listSearchableFields: ['dokumen', 'nomor', 'pemegang'],
    description:
      'Baris tabel "Legalitas & perizinan" di bagian 05 Kepatuhan. Dokumen dengan tanggal berlaku ≤ 60 hari lagi muncul sebagai peringatan di dashboard.',
  },
  defaultSort: 'urutan',
  access: {
    read: readVisibleOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: isAdmin,
  },
  hooks: {
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    {
      name: 'dokumen',
      type: 'text',
      label: 'Nama dokumen',
      required: true,
      localized: true,
      admin: { description: 'Kolom "Dokumen" di tabel legalitas, mis. "Nomor Induk Berusaha (NIB)".' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'pemegang',
          type: 'text',
          label: 'Pemegang',
          required: true,
          defaultValue: 'PT Biomass Soil Industry (BIOSOIL)',
          admin: {
            width: '50%',
            description:
              'Nama badan usaha pemegang dokumen. Dokumen dikelompokkan per pemegang; nama ini harus sama persis dengan salah satu "Kelompok pemegang" di Beranda → Kepatuhan.',
          },
        },
        {
          name: 'urutan',
          type: 'number',
          label: 'Urutan',
          defaultValue: 0,
          admin: { width: '25%', description: 'Angka kecil tampil lebih dulu.' },
        },
        {
          name: 'tampil',
          type: 'checkbox',
          label: 'Tampil di website',
          defaultValue: true,
          admin: { width: '25%', description: 'Hilangkan centang untuk menyembunyikan baris ini dari publik.' },
        },
      ],
    },
    {
      name: 'nomor',
      type: 'textarea',
      label: 'Nomor dokumen',
      required: true,
      admin: {
        rows: 2,
        description: 'Kolom "Nomor". Boleh lebih dari satu baris (tekan Enter). Sama untuk semua bahasa.',
      },
    },
    {
      name: 'penerbit',
      type: 'text',
      label: 'Penerbit',
      localized: true,
      admin: { description: 'Kolom "Penerbit", mis. "Kementerian Lingkungan Hidup (KLH)".' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'berlakuSampai',
          type: 'date',
          label: 'Berlaku sampai (tanggal)',
          admin: {
            width: '50%',
            date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM yyyy' },
            description:
              'Isi bila dokumen punya tanggal kedaluwarsa. Tanggal ditampilkan otomatis sesuai bahasa dan dipakai untuk peringatan dashboard.',
          },
        },
        {
          name: 'berlakuTeks',
          type: 'text',
          label: 'Berlaku sampai (teks)',
          localized: true,
          admin: {
            width: '50%',
            description: 'Dipakai bila tanggal kosong, mis. "Selama perusahaan berdiri".',
          },
        },
      ],
    },
    {
      name: 'lampiran',
      type: 'upload',
      relationTo: 'legal-files',
      label: 'Lampiran PDF (privat)',
      admin: { description: 'Salinan dokumen. Tidak pernah tampil atau bisa diunduh dari website publik.' },
    },
  ],
}
