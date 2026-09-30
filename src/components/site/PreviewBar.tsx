'use client'

import { RefreshRouteOnSave } from '@payloadcms/live-preview-react'
import { useRouter } from 'next/navigation'

/**
 * Tampil hanya dalam mode pratinjau draf: memuat ulang halaman setiap kali admin menyimpan
 * (termasuk autosave) dan menampilkan penanda + tautan keluar.
 */
export function PreviewBar({ serverURL, locale }: { serverURL: string; locale: string }) {
  const router = useRouter()
  return (
    <>
      <RefreshRouteOnSave refresh={() => router.refresh()} serverURL={serverURL} />
      <div
        role="status"
        className="bg-leaf text-forest-900 border-forest-900 fixed right-3 bottom-3 z-50 flex items-center gap-3 rounded-full border px-4 py-2 text-[13px] font-semibold"
      >
        Pratinjau draf
        <a href={`/next/exit-preview?locale=${locale}`} className="text-forest-900 underline">
          Keluar
        </a>
      </div>
    </>
  )
}
