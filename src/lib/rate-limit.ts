/**
 * Rate limit sederhana di memori (sliding window per kunci, mis. IP).
 * Cukup untuk satu instance server (VPS). Untuk beberapa instance/serverless, pindahkan ke Postgres/Redis.
 */
export function createRateLimiter({
  max,
  windowMs,
  now = Date.now,
}: {
  max: number
  windowMs: number
  now?: () => number
}) {
  const hits = new Map<string, number[]>()

  return {
    /** Catat satu percobaan. `false` = melebihi batas. */
    hit(key: string): boolean {
      const t = now()
      const recent = (hits.get(key) ?? []).filter((ts) => t - ts < windowMs)
      if (recent.length >= max) {
        hits.set(key, recent)
        return false
      }
      recent.push(t)
      hits.set(key, recent)
      if (hits.size > 5000) {
        for (const [k, list] of hits) if (list.every((ts) => t - ts >= windowMs)) hits.delete(k)
      }
      return true
    },
  }
}
