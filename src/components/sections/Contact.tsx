import type { ComponentProps } from 'react'

import { ChatIcon, MapPin } from '@/components/ui/icons'
import { Container, h2, SectionLabel, sectionY } from '@/components/ui/layout'
import { has } from '@/lib/cms'
import { contactFormLabels } from '@/lib/contact'
import { telUrl, whatsappUrl } from '@/lib/format'
import type { Locale } from '@/i18n/config'
import type { Homepage, SiteSetting } from '@/payload-types'

import { ContactForm } from './ContactForm'

type Props = {
  data: Homepage['kontak']
  settings: SiteSetting
  locale: Locale
  action?: ComponentProps<typeof ContactForm>['action']
  turnstileSiteKey?: string
}

function AddressCard({ label, address, mapsUrl, mapsCta }: { label?: string | null; address?: string | null; mapsUrl?: string | null; mapsCta?: string | null }) {
  if (!has(address)) return null
  return (
    <div className="bg-paper border-line flex flex-col gap-2 rounded-[6px] border p-5 xl:gap-2.5 xl:p-6">
      {has(label) && (
        <span className="text-brand text-[11px] font-semibold tracking-[0.14em] uppercase xl:text-xs">{label}</span>
      )}
      <address className="text-[15px] leading-[1.6] not-italic">{address}</address>
      {has(mapsUrl) && has(mapsCta) && (
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand hover:text-brand-dark mt-auto flex min-h-11 items-center gap-2 text-sm font-semibold no-underline transition-colors duration-150"
        >
          <MapPin />
          {mapsCta}
        </a>
      )}
    </div>
  )
}

export function Contact({ data, settings, locale, action, turnstileSiteKey }: Props) {
  const rows = [
    { label: data?.labelTelepon, value: settings.telepon, href: has(settings.telepon) ? telUrl(settings.telepon) : undefined },
    { label: data?.labelEmail, value: settings.email, href: has(settings.email) ? `mailto:${settings.email}` : undefined },
    { label: data?.labelJam, value: settings.jamOperasional },
  ].filter((r) => has(r.value))
  const wa = whatsappUrl(settings.whatsapp || settings.telepon)

  return (
    <section id="kontak" className={sectionY}>
      <Container className="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16 xl:gap-[88px]">
        <div className="flex flex-col gap-6 xl:gap-7">
          {has(data?.label) && <SectionLabel number="07">{data.label}</SectionLabel>}
          {has(data?.judul) && <h2 className={h2}>{data.judul}</h2>}
          {has(data?.lead) && <p className="text-ink-2 m-0 text-base leading-[1.7] xl:text-lg xl:leading-[1.75]">{data.lead}</p>}

          {rows.length > 0 && (
            <dl className="border-line m-0 flex flex-col border-t">
              {rows.map((row) => (
                <div
                  key={row.label ?? row.value}
                  className="border-line flex flex-col gap-1 border-b py-3.5 md:flex-row md:justify-between md:gap-6 md:py-[18px] md:text-base"
                >
                  <dt className="text-muted-2 text-xs md:text-base">{row.label}</dt>
                  <dd className="m-0 text-[15px] font-semibold md:text-right md:text-base">
                    {row.href ? (
                      <a href={row.href} className="text-ink hover:text-brand no-underline">
                        {row.value}
                      </a>
                    ) : (
                      row.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {wa && has(data?.whatsappCta) && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="border-brand text-brand hover:bg-brand hover:text-ivory flex h-[54px] items-center justify-center gap-2.5 rounded-[4px] border text-[15px] font-semibold no-underline transition-colors duration-150 md:self-start md:px-7"
            >
              <ChatIcon />
              {data.whatsappCta}
            </a>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <AddressCard label={data?.labelKantor} address={settings.alamatKantor} mapsUrl={settings.mapsKantor} mapsCta={data?.mapsCta} />
            <AddressCard label={data?.labelPabrik} address={settings.alamatPabrik} mapsUrl={settings.mapsPabrik} mapsCta={data?.mapsCta} />
          </div>
        </div>

        <ContactForm
          locale={locale}
          labels={contactFormLabels(data?.formulir)}
          action={action}
          turnstileSiteKey={turnstileSiteKey}
        />
      </Container>
    </section>
  )
}
