import { revalidateTag } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

/** Semua data CMS untuk website publik memakai satu cache tag. */
export const CMS_CACHE_TAG = 'cms'

function revalidateSite(context: Record<string, unknown>, logger: { warn: (msg: string) => void }) {
  // Seed & skrip CLI berjalan di luar runtime Next.js → tidak ada cache untuk dibersihkan.
  if (context.disableRevalidate) return
  try {
    revalidateTag(CMS_CACHE_TAG, { expire: 0 })
  } catch (error) {
    logger.warn(`revalidateTag gagal: ${(error as Error).message}`)
  }
}

export const revalidateAfterChange: CollectionAfterChangeHook = ({ doc, req }) => {
  revalidateSite(req.context, req.payload.logger)
  return doc
}

export const revalidateAfterDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  revalidateSite(req.context, req.payload.logger)
  return doc
}

export const revalidateGlobalAfterChange: GlobalAfterChangeHook = ({ doc, req }) => {
  // Simpan draf / autosave tidak mengubah versi publik → cache tidak perlu dibersihkan.
  if ((doc as { _status?: string })._status === 'draft') return doc
  revalidateSite(req.context, req.payload.logger)
  return doc
}
