import Image from 'next/image'

import { has } from '@/lib/cms'
import { objectPosition } from '@/lib/format'
import type { Media } from '@/payload-types'

const captionSizes = {
  lg: 'left-3 bottom-3 px-3 py-1.5 text-xs md:left-5 md:bottom-5 md:px-4 md:py-2 md:text-[13px]',
  sm: 'left-3 bottom-3 px-3 py-1.5 text-[11px] md:left-3.5 md:bottom-3.5 md:text-xs',
  gallery: 'left-2.5 bottom-2.5 px-3 py-1.5 text-[11px] md:left-4 md:bottom-4 md:text-[13px]',
}

const captionTones = {
  dark: 'bg-forest-900 text-ivory font-medium',
  light: 'bg-ivory text-forest-900 font-semibold',
}

type PhotoProps = {
  media: Media | null
  sizes: string
  className?: string
  /** Kapsyen = teks alt Media, dalam pill. `none` = tanpa kapsyen. */
  caption?: keyof typeof captionTones | 'none'
  captionSize?: keyof typeof captionSizes
  position?: string | null
  priority?: boolean
  background?: string
}

/** Foto CMS dengan `next/image` (AVIF/WebP, lazy) dan kapsyen pill di kiri bawah. */
export function Photo({
  media,
  sizes,
  className = '',
  caption = 'dark',
  captionSize = 'lg',
  position,
  priority,
  background = 'bg-sand-2',
}: PhotoProps) {
  if (!media?.url) return null
  return (
    <figure className={`relative m-0 overflow-hidden rounded-[6px] ${background} ${className}`}>
      <Image
        src={media.url}
        alt={media.alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
        style={{ objectPosition: objectPosition(media, position) }}
      />
      {caption !== 'none' && has(media.alt) && (
        // Teks sama dengan alt → disembunyikan dari pembaca layar agar tidak dibaca dua kali.
        <figcaption
          aria-hidden="true"
          className={`absolute rounded-full ${captionSizes[captionSize]} ${captionTones[caption]}`}
        >
          {media.alt}
        </figcaption>
      )}
    </figure>
  )
}
