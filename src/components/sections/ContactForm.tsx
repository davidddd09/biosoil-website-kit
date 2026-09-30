'use client'

import Script from 'next/script'
import { useActionState, useEffect, useId, useRef } from 'react'

import { ArrowRight } from '@/components/ui/icons'
import type { ContactActionState, ContactFormLabels } from '@/lib/contact'

type Props = {
  locale: string
  labels: ContactFormLabels
  action?: (state: ContactActionState, formData: FormData) => Promise<ContactActionState>
  turnstileSiteKey?: string
}

const initialState: ContactActionState = { status: 'idle' }

const fieldClass =
  'h-12 w-full rounded-none border-0 border-b border-[#BDB39F] bg-transparent px-0.5 text-base font-normal tracking-normal normal-case text-ink outline-offset-2 aria-[invalid=true]:border-hazard-ink'
const labelClass = 'flex flex-col gap-1.5 text-xs font-semibold tracking-[0.12em] uppercase text-muted-2'

/** Formulir "Kirim pesan": input bergaris bawah, label huruf kapital, tombol gelap penuh. */
export function ContactForm({ locale, labels, action, turnstileSiteKey }: Props) {
  const [state, formAction, pending] = useActionState(
    action ?? (async (s: ContactActionState) => s),
    initialState,
  )
  const formRef = useRef<HTMLFormElement>(null)
  const statusRef = useRef<HTMLParagraphElement>(null)
  const uid = useId()
  const id = (name: string) => `${uid}-${name}`

  useEffect(() => {
    if (state.status === 'success') {
      formRef.current?.reset()
      statusRef.current?.focus()
    } else if (state.status === 'error' && state.fieldErrors) {
      const first = Object.keys(state.fieldErrors)[0]
      if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
    } else if (state.status === 'error') {
      statusRef.current?.focus()
    }
  }, [state])

  const errorText = (name: 'nama' | 'perusahaan' | 'email' | 'pesan') => {
    const code = state.status === 'error' ? state.fieldErrors?.[name] : undefined
    if (!code) return null
    return code === 'email' ? labels.errorEmail : labels.errorWajib
  }

  const field = (name: 'nama' | 'perusahaan' | 'email' | 'pesan') => {
    const error = errorText(name)
    return {
      id: id(name),
      name,
      'aria-invalid': error ? true : undefined,
      'aria-describedby': error ? id(`${name}-error`) : undefined,
    }
  }

  const fieldError = (name: 'nama' | 'perusahaan' | 'email' | 'pesan') => {
    const error = errorText(name)
    return error ? (
      <span id={id(`${name}-error`)} className="text-hazard-ink text-[13px] font-medium tracking-normal normal-case">
        {error}
      </span>
    ) : null
  }

  const statusMessage =
    state.status === 'success'
      ? labels.sukses
      : state.status === 'error' && state.message === 'rate'
        ? labels.errorTerlaluSering
        : state.status === 'error' && state.message === 'failed'
          ? labels.gagal
          : null

  return (
    <form
      ref={formRef}
      action={formAction}
      noValidate
      aria-labelledby={id('title')}
      className="bg-paper border-line flex flex-col gap-6 rounded-[6px] border p-6 md:p-10 xl:gap-7 xl:p-14"
    >
      {labels.judul && (
        <h3 id={id('title')} className="font-display m-0 text-[26px] font-normal xl:text-[32px]">
          {labels.judul}
        </h3>
      )}

      <input type="hidden" name="locale" value={locale} />
      {/* Honeypot anti-spam: tidak terlihat oleh manusia. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:gap-7">
        <label htmlFor={id('nama')} className={labelClass}>
          {labels.nama}
          <input {...field('nama')} type="text" required autoComplete="name" maxLength={120} className={fieldClass} />
          {fieldError('nama')}
        </label>
        <label htmlFor={id('perusahaan')} className={labelClass}>
          {labels.perusahaan}
          <input {...field('perusahaan')} type="text" autoComplete="organization" maxLength={160} className={fieldClass} />
          {fieldError('perusahaan')}
        </label>
      </div>

      <label htmlFor={id('email')} className={labelClass}>
        {labels.email}
        <input {...field('email')} type="email" required autoComplete="email" maxLength={200} className={fieldClass} />
        {fieldError('email')}
      </label>

      <label htmlFor={id('peran')} className={labelClass}>
        {labels.peran}
        <select id={id('peran')} name="peran" defaultValue="refinery" className={`${fieldClass} cursor-pointer`}>
          <option value="refinery">{labels.opsiRefinery}</option>
          <option value="buyer">{labels.opsiPembeli}</option>
          <option value="other">{labels.opsiLainnya}</option>
        </select>
      </label>

      <label htmlFor={id('pesan')} className={labelClass}>
        {labels.pesan}
        <textarea
          {...field('pesan')}
          required
          rows={4}
          maxLength={5000}
          className={`${fieldClass} h-auto min-h-[112px] resize-y py-2.5`}
        />
        {fieldError('pesan')}
      </label>

      {turnstileSiteKey && (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />
          <div className="cf-turnstile" data-sitekey={turnstileSiteKey} data-language={locale} />
        </>
      )}

      <button
        type="submit"
        disabled={pending}
        className="bg-forest-900 text-ivory hover:bg-forest-700 flex h-[54px] cursor-pointer items-center justify-center gap-3 rounded-[4px] border-0 text-[15px] font-semibold tracking-[0.03em] transition-colors duration-150 disabled:cursor-wait disabled:opacity-70 xl:h-14"
      >
        {pending ? labels.mengirim : labels.kirim}
        {!pending && <ArrowRight />}
      </button>

      <p
        ref={statusRef}
        tabIndex={-1}
        role="status"
        aria-live="polite"
        // Region live selalu ada di DOM (tidak display:none) agar pesan baru diumumkan pembaca layar.
        className={`m-0 rounded-[4px] text-[15px] leading-[1.6] outline-none ${
          !statusMessage
            ? ''
            : state.status === 'success'
              ? 'bg-safe-tint text-forest-900 px-4 py-3'
              : 'bg-hazard-tint text-hazard-ink px-4 py-3'
        }`}
      >
        {statusMessage}
      </p>
    </form>
  )
}
