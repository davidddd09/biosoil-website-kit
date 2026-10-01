type CspOptions = {
  dev: boolean
  /** URL skrip Plausible (NEXT_PUBLIC_PLAUSIBLE_SRC) bila analitik aktif. */
  plausibleSrc?: string
  /** Cloudflare Turnstile aktif (NEXT_PUBLIC_TURNSTILE_SITE_KEY diisi). */
  turnstile?: boolean
}

const originOf = (url?: string) => {
  if (!url) return undefined
  try {
    return new URL(url).origin
  } catch {
    return undefined
  }
}

/**
 * Content-Security-Policy untuk halaman publik. Script hanya boleh dengan nonce per request
 * ('strict-dynamic'). Style memakai 'unsafe-inline' karena atribut style dari SSR (mis. object-position foto)
 * tidak bisa diberi nonce. `frame-ancestors 'self'` agar Live Preview admin bisa memuat halaman.
 */
export function buildCsp(nonce: string, { dev, plausibleSrc, turnstile }: CspOptions): string {
  const plausible = originOf(plausibleSrc)
  const cloudflare = turnstile ? 'https://challenges.cloudflare.com' : undefined

  const script = ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'", plausible, cloudflare, dev && "'unsafe-eval'"]
  const directives: [string, (string | false | undefined)[]][] = [
    ['default-src', ["'self'"]],
    ['script-src', script],
    ['style-src', ["'self'", "'unsafe-inline'"]],
    ['img-src', ["'self'", 'blob:', 'data:']],
    ['font-src', ["'self'"]],
    ['connect-src', ["'self'", plausible]],
    ['frame-src', ["'self'", cloudflare]],
    ['object-src', ["'none'"]],
    ['base-uri', ["'self'"]],
    ['form-action', ["'self'"]],
    ['frame-ancestors', ["'self'"]],
  ]

  const policy = directives.map(([name, values]) => `${name} ${values.filter(Boolean).join(' ')}`)
  if (!dev) policy.push('upgrade-insecure-requests')
  return policy.join('; ')
}
