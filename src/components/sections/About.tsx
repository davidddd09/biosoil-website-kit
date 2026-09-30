import { Container, h2, SectionLabel, sectionY } from '@/components/ui/layout'
import { Photo } from '@/components/ui/Photo'
import { asMedia, has } from '@/lib/cms'
import type { Homepage } from '@/payload-types'

export function About({ data }: { data: Homepage['tentang'] }) {
  return (
    <section id="tentang" className={sectionY}>
      <Container className="flex flex-col gap-6 xl:gap-12">
        {has(data?.label) && <SectionLabel number="01">{data.label}</SectionLabel>}
        {has(data?.judul) && <h2 className={`${h2} max-w-[1080px] xl:leading-[1.15]`}>{data.judul}</h2>}

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12 lg:pt-4 xl:gap-[72px]">
          <Photo
            media={asMedia(data?.fotoUtama)}
            sizes="(min-width: 1440px) 730px, (min-width: 1024px) 56vw, 100vw"
            className="h-[280px] md:h-[420px] xl:h-[580px]"
          />

          <div className="flex flex-col gap-6">
            {has(data?.paragraf1) && (
              <p className="text-ink-2 m-0 text-base leading-[1.75] xl:text-[19px]">{data.paragraf1}</p>
            )}
            {has(data?.paragraf2) && (
              <p className="text-muted-2 m-0 text-[15px] leading-[1.65] italic xl:text-base xl:leading-[1.7]">
                {data.paragraf2}
              </p>
            )}
            <div aria-hidden="true" className="bg-line h-px xl:my-2" />

            <Photo
              media={asMedia(data?.sbeFoto)}
              sizes="(min-width: 1440px) 520px, (min-width: 1024px) 40vw, 100vw"
              className="h-[200px] xl:h-[220px]"
              captionSize="sm"
            />
            {has(data?.sbeJudul) && (
              <h3 className="font-display m-0 text-2xl leading-[1.2] font-normal xl:text-[30px]">{data.sbeJudul}</h3>
            )}
            {has(data?.sbeIsi) && (
              <p className="text-ink-2 m-0 text-[15px] leading-[1.75] xl:text-[17px]">{data.sbeIsi}</p>
            )}
            {has(data?.regulasiTeks) && (
              <div className="flex flex-col gap-2 border-y border-[#9FC7B6] py-4 xl:flex-row xl:gap-4 xl:py-5">
                {has(data?.regulasiLabel) && (
                  <span className="text-brand shrink-0 text-[11px] font-semibold tracking-[0.14em] uppercase xl:pt-[3px] xl:text-xs">
                    {data.regulasiLabel}
                  </span>
                )}
                <p className="text-ink-2 m-0 text-sm leading-[1.65] xl:text-[15px]">{data.regulasiTeks}</p>
              </div>
            )}
            {has(data?.sumber) && <p className="text-muted-2 m-0 text-xs xl:text-[13px]">{data.sumber}</p>}
          </div>
        </div>
      </Container>
    </section>
  )
}
