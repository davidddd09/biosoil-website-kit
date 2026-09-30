import { Container, SectionLabel, sectionY } from '@/components/ui/layout'
import { has } from '@/lib/cms'
import type { Locale } from '@/i18n/config'
import type { Homepage, LegalDocument } from '@/payload-types'

import { LegalTable } from './LegalTable'

type FlowCard = { judul?: string | null; deskripsi?: string | null; tag?: string | null } | undefined

export function Compliance({
  data,
  legal,
  locale,
}: {
  data: Homepage['kepatuhan']
  legal: LegalDocument[]
  locale: Locale
}) {
  if (!data) return null
  const { alurSbe: a, alurSbeo: b, alurDobe: c } = data

  return (
    <section id="kepatuhan" className={`bg-sand ${sectionY}`}>
      <Container className="flex flex-col gap-6 xl:gap-[72px]">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 xl:gap-[88px]">
          <div className="flex flex-col gap-6">
            {has(data.label) && <SectionLabel number="05">{data.label}</SectionLabel>}
            {has(data.judul) && (
              <h2 className="font-display m-0 text-[32px] leading-[1.15] font-normal tracking-[-0.01em] text-balance md:text-[40px] xl:text-[46px] xl:tracking-[-0.015em]">
                {data.judul}
              </h2>
            )}
            {has(data.intro) && (
              <p className="text-ink-2 m-0 text-base leading-[1.7] xl:text-[17px] xl:leading-[1.75]">{data.intro}</p>
            )}
            {has(data.angka) && (
              <div className="flex flex-col gap-1.5 xl:gap-2 xl:pt-4">
                <span className="font-display text-brand text-[120px] leading-[0.9] font-light tracking-[-0.04em] xl:text-[184px]">
                  {data.angka}
                </span>
                {has(data.keteranganAngka) && (
                  <span className="text-muted max-w-[380px] text-[13px] leading-[1.6] xl:text-sm">{data.keteranganAngka}</span>
                )}
              </div>
            )}
          </div>

          <Flow a={a} b={b} c={c} process={data.alurProses} />
        </div>

        <LegalTable data={data} docs={legal} locale={locale} />
      </Container>
    </section>
  )
}

function Flow({ a, b, c, process }: { a: FlowCard; b: FlowCard; c: FlowCard; process?: string | null }) {
  if (!has(a?.judul)) return null
  return (
    <div className="mt-2 flex flex-col lg:mt-0" role="group" aria-label={[a?.judul, process, b?.judul, c?.judul].filter(Boolean).join(' → ')}>
      {/* SBE dari refinery — tag bahaya selalu merah-coklat */}
      <div className="bg-paper flex flex-col gap-2 rounded-[6px] border border-[#D6CCB8] p-5 md:flex-row-reverse md:items-center md:justify-between md:gap-6 md:px-9 md:py-8">
        {has(a?.tag) && (
          <span className="bg-hazard-tint text-hazard-ink self-start rounded-full px-2.5 py-[5px] text-xs font-bold whitespace-nowrap md:self-auto md:px-3.5 md:py-[7px] md:text-[13px]">
            {a.tag}
          </span>
        )}
        <div className="flex flex-col gap-2">
          <span className="font-display text-[22px] font-normal md:text-[28px]">{a?.judul}</span>
          {has(a?.deskripsi) && <span className="text-muted text-[15px] md:text-base">{a.deskripsi}</span>}
        </div>
      </div>

      <div className="flex h-[72px] items-center gap-3.5 pl-6 md:h-24 md:gap-4 md:pl-9">
        <span aria-hidden="true" className="bg-forest-900 h-full w-px" />
        {has(process) && (
          <span className="bg-forest-900 text-ivory rounded-full px-3.5 py-2 text-xs font-semibold md:px-4 md:py-[9px] md:text-[13px] md:tracking-[0.03em]">
            {process}
          </span>
        )}
      </div>

      <div className="grid gap-3 md:grid-cols-2 md:gap-4">
        {/* SBEO = minyak → satu-satunya pemakaian amber */}
        <div className="bg-amber text-forest-900 flex flex-col gap-2 rounded-[6px] p-5 md:gap-2.5 md:p-8">
          {has(b?.tag) && (
            <span className="bg-forest-900 text-ivory self-start rounded-full px-2.5 py-[5px] text-[11px] font-semibold md:px-3 md:py-1.5 md:text-xs">
              {b.tag}
            </span>
          )}
          <span className="font-display text-[22px] font-normal md:pt-3 md:text-[28px]">{b?.judul}</span>
          {has(b?.deskripsi) && <span className="text-[15px] md:text-base">{b.deskripsi}</span>}
        </div>
        <div data-surface="dark" className="bg-forest-900 text-ivory flex flex-col gap-2 rounded-[6px] p-5 md:gap-2.5 md:p-8">
          {has(c?.tag) && (
            <span className="bg-safe-tint text-forest-900 self-start rounded-full px-2.5 py-[5px] text-[11px] font-bold md:px-3 md:py-1.5 md:text-xs">
              {c.tag}
            </span>
          )}
          <span className="font-display text-[22px] font-normal md:pt-3 md:text-[28px]">{c?.judul}</span>
          {has(c?.deskripsi) && <span className="text-on-dark text-[15px] md:text-base">{c.deskripsi}</span>}
        </div>
      </div>
    </div>
  )
}
