// Placeholder M1 — diganti halaman one-page lengkap di M3.
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params

  return (
    <main id="top" className="bg-forest-900 text-ivory min-h-screen px-5 py-24 md:px-24">
      <p className="text-leaf text-xs font-semibold tracking-[0.16em] uppercase">BIOSOIL · {locale}</p>
      <h1 className="font-display mt-6 text-[40px] leading-[1.08] font-normal md:text-[68px] md:leading-[1.06]">
        PT Biomass Soil Industry
      </h1>
    </main>
  )
}
