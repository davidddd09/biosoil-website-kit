import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { s3Storage } from '@payloadcms/storage-s3'
import { id } from '@payloadcms/translations/languages/id'
import path from 'path'
import { buildConfig, type Plugin } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { ContactSubmissions } from './collections/ContactSubmissions'
import { Gallery } from './collections/Gallery'
import { LegalDocuments } from './collections/LegalDocuments'
import { LegalFiles } from './collections/LegalFiles'
import { Media } from './collections/Media'
import { Users } from './collections/Users'
import { Homepage } from './globals/Homepage'
import { SiteSettings } from './globals/SiteSettings'
import { defaultLocale, localeLabels, locales } from './i18n/config'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const env = process.env

const email = env.SMTP_HOST
  ? nodemailerAdapter({
      defaultFromAddress: env.SMTP_FROM_ADDRESS || 'no-reply@localhost',
      defaultFromName: env.SMTP_FROM_NAME || 'Website BIOSOIL',
      // Verifikasi koneksi SMTP hanya saat server produksi berjalan (bukan dev / `next build`).
      skipVerify: env.NODE_ENV !== 'production' || env.NEXT_PHASE === 'phase-production-build',
      transportOptions: {
        host: env.SMTP_HOST,
        port: Number(env.SMTP_PORT || 587),
        secure: env.SMTP_SECURE === 'true',
        auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
      },
    })
  : undefined

const plugins: Plugin[] = []
if (env.S3_BUCKET) {
  plugins.push(
    s3Storage({
      bucket: env.S3_BUCKET,
      collections: { media: true },
      config: {
        region: env.S3_REGION || 'auto',
        endpoint: env.S3_ENDPOINT || undefined,
        forcePathStyle: env.S3_FORCE_PATH_STYLE !== 'false',
        credentials: {
          accessKeyId: env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: env.S3_SECRET_ACCESS_KEY || '',
        },
      },
    }),
  )
}

const serverURL = env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

// Produksi wajib punya PAYLOAD_SECRET yang kuat (dilewati saat `next build`, yang belum membaca env runtime).
if (
  env.NODE_ENV === 'production' &&
  env.NEXT_PHASE !== 'phase-production-build' &&
  (env.PAYLOAD_SECRET ?? '').length < 32
) {
  throw new Error('PAYLOAD_SECRET wajib diisi minimal 32 karakter acak (openssl rand -hex 32).')
}

export default buildConfig({
  serverURL,
  secret: env.PAYLOAD_SECRET || '',
  // Cookie login hanya diterima dari domain website sendiri.
  cors: [serverURL],
  csrf: [serverURL],
  admin: {
    user: Users.slug,
    theme: 'light',
    dateFormat: 'd MMMM yyyy',
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' — Admin BIOSOIL',
      icons: [{ rel: 'icon', type: 'image/png', url: '/brand/icon-mark.png' }],
    },
    components: {
      graphics: {
        Logo: '/components/admin/Brand#AdminLogo',
        Icon: '/components/admin/Brand#AdminIcon',
      },
      beforeNavLinks: ['/components/admin/PageNavLinks#PageNavLinks'],
      beforeDashboard: ['/components/admin/DashboardIntro#DashboardIntro'],
    },
    livePreview: {
      globals: ['homepage'],
      url: ({ locale }) => `${serverURL}/next/preview?locale=${locale?.code ?? defaultLocale}`,
      breakpoints: [
        { name: 'mobile', label: 'Mobile (390)', width: 390, height: 844 },
        { name: 'tablet', label: 'Tablet (768)', width: 768, height: 1024 },
        { name: 'desktop', label: 'Desktop (1440)', width: 1440, height: 900 },
      ],
    },
  },
  // Admin selalu berbahasa Indonesia.
  i18n: {
    supportedLanguages: { id },
    fallbackLanguage: 'id',
  },
  localization: {
    locales: locales.map((code) => ({ code, label: localeLabels[code].full })),
    defaultLocale,
    fallback: true,
  },
  collections: [Gallery, LegalDocuments, ContactSubmissions, Media, LegalFiles, Users],
  globals: [Homepage, SiteSettings],
  upload: {
    // Batas keras per file. Media dibatasi lagi 10 MB di koleksinya; PDF legal boleh lebih besar.
    limits: { fileSize: 25 * 1024 * 1024 },
  },
  email,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: env.DATABASE_URL || '',
    },
    // Development: skema disinkronkan otomatis (push). Produksi: migrasi di src/migrations dijalankan
    // otomatis saat server start. Setelah mengubah koleksi/global: `pnpm payload migrate:create <nama>`.
    prodMigrations: migrations,
  }),
  sharp,
  plugins,
})
