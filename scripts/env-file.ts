/** Helper kecil untuk membaca/mengubah isi file .env tanpa merusak komentar & urutan baris. */

const lineFor = (key: string) => new RegExp(`^${key}=(.*)$`, 'm')

export function readEnvValue(text: string, key: string): string {
  return lineFor(key).exec(text)?.[1]?.trim() ?? ''
}

export function setEnvValues(text: string, values: Record<string, string>): string {
  let out = text
  for (const [key, value] of Object.entries(values)) {
    const pattern = lineFor(key)
    if (pattern.test(out)) {
      // Fungsi pengganti agar karakter `$` di nilai tidak ditafsirkan sebagai pola pengganti.
      out = out.replace(pattern, () => `${key}=${value}`)
    } else {
      out = `${out.replace(/\n?$/, '\n')}${key}=${value}\n`
    }
  }
  return out
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)
}
