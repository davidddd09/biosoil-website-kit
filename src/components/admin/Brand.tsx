import Image from 'next/image'

/** Logo di halaman login admin (logo asli hijau untuk latar terang). */
export function AdminLogo() {
  return (
    <Image
      src="/brand/logo-original.png"
      alt="BIOSOIL — PT Biomass Soil Industry"
      width={1487}
      height={517}
      priority
      style={{ width: 240, height: 'auto' }}
    />
  )
}

/** Ikon kecil di navigasi admin. */
export function AdminIcon() {
  return <Image src="/brand/icon-mark.png" alt="BIOSOIL" width={256} height={256} style={{ width: 28, height: 28 }} />
}
