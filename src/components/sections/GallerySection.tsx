import type { CSSProperties } from 'react'

import { Container, h2, SectionLabel, sectionY } from '@/components/ui/layout'
import { Photo } from '@/components/ui/Photo'
import { asMedia, has } from '@/lib/cms'
import { packGallery, tileSpans } from '@/lib/gallery-layout'
import type { Gallery, Homepage } from '@/payload-types'

/** Grid galeri: desktop 4 kolom × 280 px, mobile 2 kolom × 170 px. Posisi dihitung agar tidak ada celah. */
export function GallerySection({ data, items }: { data: Homepage['galeri']; items: Gallery[] }) {
  const tiles = items
    .map((item) => ({ item, media: asMedia(item.foto) }))
    .filter((t): t is { item: Gallery; media: NonNullable<ReturnType<typeof asMedia>> } => Boolean(t.media))
  if (tiles.length === 0) return null

  const desktop = packGallery(tiles.map((t) => tileSpans(t.item, 'desktop')), 4)
  const mobile = packGallery(tiles.map((t) => tileSpans(t.item, 'mobile')), 2)

  return (
    <section id="galeri" className={sectionY}>
      <Container className="flex flex-col gap-[22px] xl:gap-12">
        {has(data?.label) && <SectionLabel number="06">{data.label}</SectionLabel>}
        {has(data?.judul) && <h2 className={h2}>{data.judul}</h2>}

        <ul className="m-0 grid list-none auto-rows-[170px] grid-cols-2 gap-2.5 p-0 md:auto-rows-[200px] md:grid-cols-4 md:gap-4 lg:auto-rows-[240px] xl:auto-rows-[280px]">
          {tiles.map(({ item, media }, i) => {
            const d = desktop[i]!
            const m = mobile[i]!
            const style = {
              '--m-col': `${m.col} / span ${m.colSpan}`,
              '--m-row': `${m.row} / span ${m.rowSpan}`,
              '--d-col': `${d.col} / span ${d.colSpan}`,
              '--d-row': `${d.row} / span ${d.rowSpan}`,
            } as CSSProperties
            const sizes = `(min-width: 1440px) ${d.colSpan * 312}px, (min-width: 768px) ${d.colSpan * 25}vw, ${m.colSpan * 50}vw`
            return (
              <li
                key={item.id}
                style={style}
                className="[grid-column:var(--m-col)] [grid-row:var(--m-row)] md:[grid-column:var(--d-col)] md:[grid-row:var(--d-row)]"
              >
                <Photo
                  media={{ ...media, alt: has(item.caption) ? item.caption : media.alt }}
                  sizes={sizes}
                  position={item.fokus}
                  captionSize="gallery"
                  className="h-full"
                />
              </li>
            )
          })}
        </ul>
      </Container>
    </section>
  )
}
