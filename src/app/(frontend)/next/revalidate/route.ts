import { revalidateTag } from 'next/cache'

import { CMS_CACHE_TAG } from '@/hooks/revalidate'
import { isValidRevalidateToken } from '@/lib/revalidate-token'

/**
 * Bersihkan cache konten website. Dipanggil oleh `pnpm seed` (yang berjalan di proses/container lain
 * dan tidak bisa membersihkan cache server secara langsung). Dilindungi token turunan PAYLOAD_SECRET.
 */
export async function POST(request: Request) {
  if (!isValidRevalidateToken(request.headers.get('x-revalidate-token'), process.env.PAYLOAD_SECRET)) {
    return Response.json({ revalidated: false }, { status: 401 })
  }
  revalidateTag(CMS_CACHE_TAG, { expire: 0 })
  return Response.json({ revalidated: true })
}
