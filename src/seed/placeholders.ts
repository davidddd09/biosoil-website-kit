/** Nilai berformat `[DALAM KURUNG SIKU]` di content/*.json adalah placeholder yang belum diisi. */
export function isPlaceholder(value: unknown): value is string {
  return typeof value === 'string' && /^\s*\[[^\]]*\]\s*$/.test(value)
}

/**
 * Menyalin `value` dan mengganti setiap placeholder dengan string kosong.
 * `onFound(path, original)` dipanggil untuk setiap placeholder, dengan path bertitik (mis. `spesifikasi.0.nilai`).
 */
export function stripPlaceholders<T>(value: T, onFound: (path: string, original: string) => void, path = ''): T {
  if (isPlaceholder(value)) {
    onFound(path, value)
    return '' as T
  }
  if (Array.isArray(value)) {
    return value.map((item, index) => stripPlaceholders(item, onFound, join(path, String(index)))) as T
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [key, child] of Object.entries(value)) {
      out[key] = stripPlaceholders(child, onFound, join(path, key))
    }
    return out as T
  }
  return value
}

const join = (base: string, key: string) => (base ? `${base}.${key}` : key)
