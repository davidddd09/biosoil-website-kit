import Image from 'next/image'

import { ArrowRight } from '@/components/ui/icons'
import { Container, h2, SectionLabel, sectionY } from '@/components/ui/layout'
import { asMedia, has } from '@/lib/cms'
import { objectPosition } from '@/lib/format'
import type { Homepage } from '@/payload-types'

type Product = NonNullable<NonNullable<Homepage['produk']>['produk1']>

function SpecList({ rows }: { rows: Product['spesifikasi'] }) {
  const visible = (rows ?? []).filter((r) => has(r.label) && has(r.nilai))
  if (visible.length === 0) return null
  return (
    <dl className="m-0 flex flex-col xl:mt-2">
      {visible.map((r) => (
        <div
          key={r.id}
          className="border-line-2 flex justify-between gap-3 border-t py-3 text-sm xl:gap-6 xl:py-[15px] xl:text-[15px]"
        >
          <dt className="text-muted">{r.label}</dt>
          <dd className="m-0 text-right font-semibold">{r.nilai}</dd>
        </div>
      ))}
    </dl>
  )
}

function ProductCard({
  number,
  product,
  linkText,
  panelBg,
}: {
  number: string
  product: Product | undefined
  linkText?: string | null
  panelBg: string
}) {
  if (!product || !has(product.nama)) return null
  const photo = asMedia(product.foto)

  return (
    <article className="bg-paper border-line flex flex-col overflow-hidden rounded-[6px] border">
      <div className="relative h-[220px] overflow-hidden px-6 py-[22px] xl:h-[280px] xl:px-9 xl:py-8" style={{ background: panelBg }}>
        {photo?.url && (
          <Image
            src={photo.url}
            alt={photo.alt}
            fill
            sizes="(min-width: 1440px) 610px, (min-width: 768px) 50vw, 100vw"
            className="object-cover"
            style={{ objectPosition: objectPosition(photo) }}
          />
        )}
        <div className="relative flex items-center justify-between">
          {/* Nomor di atas foto selalu berlatar (DESIGN.md: tanpa teks di atas foto tanpa latar). */}
          <span className="bg-ivory/90 text-forest-900 rounded-full px-2.5 py-1 text-xs font-semibold tracking-[0.16em] xl:text-[13px]">
            {number}
          </span>
          {has(product.tag) && (
            <span className="bg-forest-900 text-ivory rounded-full px-3 py-1.5 text-[11px] font-semibold xl:px-3.5 xl:py-[7px] xl:text-xs xl:tracking-[0.04em]">
              {product.tag}
            </span>
          )}
        </div>
      </div>

      <div className="flex grow flex-col gap-3.5 p-6 xl:gap-[18px] xl:p-10">
        <h3 className="font-display m-0 text-[22px] leading-[1.25] font-normal xl:text-[28px]">{product.nama}</h3>
        {has(product.subjudul) && <p className="text-ink-2 m-0 text-[15px] font-semibold xl:text-base">{product.subjudul}</p>}
        {has(product.deskripsi) && (
          <p className="text-muted m-0 text-[15px] leading-[1.7] xl:text-base xl:leading-[1.75]">{product.deskripsi}</p>
        )}
        <SpecList rows={product.spesifikasi} />
        {has(linkText) && (
          <a
            href="#kontak"
            className="text-brand hover:text-brand-dark mt-auto flex min-h-11 items-center gap-2 text-[15px] font-semibold tracking-[0.02em] no-underline transition-colors duration-150 xl:gap-2.5"
          >
            {linkText}
            <ArrowRight />
          </a>
        )}
      </div>
    </article>
  )
}

export function Products({ data }: { data: Homepage['produk'] }) {
  return (
    <section id="produk" className={sectionY}>
      <Container className="flex flex-col gap-6 xl:gap-16">
        <div className="grid items-end gap-6 lg:grid-cols-2 lg:gap-24">
          <div className="flex flex-col gap-6">
            {has(data?.label) && <SectionLabel number="03">{data.label}</SectionLabel>}
            {has(data?.judul) && <h2 className={h2}>{data.judul}</h2>}
          </div>
          {has(data?.intro) && (
            <p className="text-ink-2 m-0 text-base leading-[1.7] xl:text-lg xl:leading-[1.75]">{data.intro}</p>
          )}
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:gap-8">
          <ProductCard number="01" product={data?.produk1} linkText={data?.tautan} panelBg="#E8D9B5" />
          <ProductCard number="02" product={data?.produk2} linkText={data?.tautan} panelBg="#ECEBE8" />
        </div>
      </Container>
    </section>
  )
}
