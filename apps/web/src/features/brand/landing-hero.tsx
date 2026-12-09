import { BrandMark } from "./brand-mark";

// Apertura de la página 1: imagotipo rosa original centrado sobre vino.
export function LandingHero() {
  return (
    <section
      id="inicio"
      aria-label="Margret Ayala"
      className="flex min-h-[68vh] scroll-mt-24 items-center justify-center bg-brand-wine px-6 py-20 sm:min-h-[72vh]"
    >
      <div className="hidden w-full justify-center md:flex">
        <BrandMark
          variant="imagotipo"
          preload
          className="h-auto w-[clamp(32rem,38vw,34rem)]"
        />
      </div>

      <div className="flex w-full justify-center md:hidden">
        <BrandMark
          variant="monograma"
          className="h-auto w-[min(20rem,calc(100vw-3rem))]"
        />
      </div>
    </section>
  );
}
