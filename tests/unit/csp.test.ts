import { describe, expect, it } from 'vitest'

import { buildCsp } from '@/lib/csp'

const directive = (csp: string, name: string) => csp.split(';').map((d) => d.trim()).find((d) => d.startsWith(`${name} `))

describe('buildCsp', () => {
  it('produksi: script hanya dengan nonce + strict-dynamic, tanpa unsafe-eval', () => {
    const csp = buildCsp('abc123', { dev: false })
    expect(directive(csp, 'script-src')).toBe("script-src 'self' 'nonce-abc123' 'strict-dynamic'")
    expect(directive(csp, 'frame-ancestors')).toBe("frame-ancestors 'self'")
    expect(directive(csp, 'object-src')).toBe("object-src 'none'")
    expect(csp).toContain('upgrade-insecure-requests')
    expect(csp).not.toContain('unsafe-eval')
  })

  it('development: izinkan unsafe-eval (React dev) dan tanpa upgrade-insecure-requests', () => {
    const csp = buildCsp('n', { dev: true })
    expect(directive(csp, 'script-src')).toContain("'unsafe-eval'")
    expect(csp).not.toContain('upgrade-insecure-requests')
  })

  it('Plausible & Turnstile menambah origin yang diperlukan saja', () => {
    const csp = buildCsp('n', {
      dev: false,
      plausibleSrc: 'https://plausible.io/js/script.js',
      turnstile: true,
    })
    expect(directive(csp, 'script-src')).toContain('https://plausible.io')
    expect(directive(csp, 'script-src')).toContain('https://challenges.cloudflare.com')
    expect(directive(csp, 'connect-src')).toBe("connect-src 'self' https://plausible.io")
    expect(directive(csp, 'frame-src')).toBe("frame-src 'self' https://challenges.cloudflare.com")
  })

  it('URL Plausible tidak valid diabaikan', () => {
    const csp = buildCsp('n', { dev: false, plausibleSrc: 'bukan url' })
    expect(directive(csp, 'connect-src')).toBe("connect-src 'self'")
  })
})
