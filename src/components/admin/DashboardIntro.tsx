import type { ServerProps } from 'payload'
import type { CSSProperties } from 'react'

import { formatDate } from '@/lib/format'
import { EXPIRY_WARNING_DAYS, expiringDocuments } from '@/lib/legal-expiry'

const card: CSSProperties = {
  border: '1px solid var(--theme-elevation-150)',
  borderRadius: 6,
  padding: '16px 20px',
  background: 'var(--theme-elevation-0)',
}

/** Di atas dashboard admin: peringatan dokumen legal yang hampir/sudah kedaluwarsa + pintasan halaman. */
export async function DashboardIntro({ payload }: ServerProps) {
  const { docs } = await payload.find({
    collection: 'legal-documents',
    where: { berlakuSampai: { exists: true } },
    depth: 0,
    limit: 200,
    pagination: false,
    locale: 'id',
  })
  const warnings = expiringDocuments(docs)
  const adminRoute = payload.config.routes.admin

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 32 }}>
      {warnings.length > 0 && (
        <section
          role="alert"
          style={{ ...card, borderColor: '#5A2410', background: '#F2DCCF' }}
          aria-labelledby="peringatan-legal"
        >
          <h2 id="peringatan-legal" style={{ margin: '0 0 8px', fontSize: 18, color: '#5A2410' }}>
            Peringatan: dokumen legal perlu diperpanjang
          </h2>
          <p style={{ margin: '0 0 12px', color: '#5A2410' }}>
            Masa berlaku berikut berakhir dalam {EXPIRY_WARNING_DAYS} hari atau sudah lewat. Perbarui dokumennya lalu ubah
            tanggal berlakunya.
          </p>
          <ul style={{ margin: 0, paddingLeft: 20, color: '#16201B' }}>
            {warnings.map((doc) => (
              <li key={doc.id} style={{ marginBottom: 4 }}>
                <a href={`${adminRoute}/collections/legal-documents/${doc.id}`} style={{ fontWeight: 600 }}>
                  {doc.dokumen}
                </a>{' '}
                — berlaku s.d. {formatDate(doc.berlakuSampai, 'id')} (
                {doc.daysLeft < 0
                  ? `sudah lewat ${Math.abs(doc.daysLeft)} hari`
                  : doc.daysLeft === 0
                    ? 'berakhir hari ini'
                    : `${doc.daysLeft} hari lagi`}
                )
              </li>
            ))}
          </ul>
        </section>
      )}

      <section style={card} aria-labelledby="pintasan-halaman">
        <h2 id="pintasan-halaman" style={{ margin: '0 0 6px', fontSize: 18 }}>
          Selamat datang di admin website BIOSOIL
        </h2>
        <p style={{ margin: '0 0 12px', color: 'var(--theme-elevation-600)' }}>
          Ubah teks & foto halaman utama di <strong>Beranda</strong> (simpan draf → pratinjau → Publikasikan). Nomor telepon,
          email, alamat, dan SEO ada di <strong>Pengaturan Situs</strong>. Setiap teks punya versi Indonesia, English, dan
          中文 — pilih bahasa di kanan atas formulir.
        </p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <a className="btn btn--style-primary btn--size-medium" href={`${adminRoute}/globals/homepage`} style={{ margin: 0 }}>
            <span className="btn__content">Ubah Beranda</span>
          </a>
          <a
            className="btn btn--style-secondary btn--size-medium"
            href={`${adminRoute}/globals/site-settings`}
            style={{ margin: 0 }}
          >
            <span className="btn__content">Pengaturan Situs</span>
          </a>
        </div>
      </section>
    </div>
  )
}
