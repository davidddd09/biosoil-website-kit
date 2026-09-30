import type { ContactInput } from './contact-validation'

const ROLE_LABELS: Record<ContactInput['peran'], string> = {
  refinery: 'Refinery / pemasok SBE',
  buyer: 'Pembeli SBEO',
  other: 'Lainnya',
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/** Email notifikasi untuk tim BIOSOIL (selalu Bahasa Indonesia). */
export function contactNotificationEmail(input: ContactInput, adminUrl: string) {
  const subject = `[Website BIOSOIL] Pesan baru dari ${input.nama}${input.perusahaan ? ` (${input.perusahaan})` : ''}`
  const rows: [string, string][] = [
    ['Nama', input.nama],
    ['Perusahaan', input.perusahaan || '—'],
    ['Email', input.email],
    ['Pengirim adalah', ROLE_LABELS[input.peran]],
    ['Bahasa halaman', input.locale.toUpperCase()],
  ]

  const text = [
    'Pesan baru dari formulir kontak website BIOSOIL.',
    '',
    ...rows.map(([k, v]) => `${k}: ${v}`),
    '',
    'Pesan:',
    input.pesan,
    '',
    `Lihat semua pesan: ${adminUrl}`,
  ].join('\n')

  const html = `<!doctype html><html lang="id"><body style="margin:0;background:#F6F2EA;font-family:Arial,sans-serif;color:#16201B">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<p style="margin:0 0 16px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#085A47;font-weight:bold">Website BIOSOIL · Pesan baru</p>
<table style="width:100%;border-collapse:collapse;background:#FBF8F2;border:1px solid #DCD3C2">
${rows
  .map(
    ([k, v]) =>
      `<tr><td style="padding:10px 14px;border-bottom:1px solid #E3DBCB;color:#4E5751;width:40%">${escapeHtml(k)}</td><td style="padding:10px 14px;border-bottom:1px solid #E3DBCB;font-weight:bold">${escapeHtml(v)}</td></tr>`,
  )
  .join('\n')}
</table>
<p style="margin:24px 0 8px;color:#4E5751">Pesan:</p>
<div style="white-space:pre-wrap;line-height:1.6;background:#FBF8F2;border:1px solid #DCD3C2;padding:14px">${escapeHtml(input.pesan)}</div>
<p style="margin:24px 0 0"><a href="${escapeHtml(adminUrl)}" style="color:#085A47">Buka Pesan Masuk di admin</a></p>
</div></body></html>`

  return { subject, text, html }
}
