import type { Metadata } from "next";
import { ContactBlock } from "@/features/brand/contact-block";
import { CurveDivider } from "@/features/brand/curve-divider";
import { FlorTrazo } from "@/features/brand/ornaments";
import { SiteFooter } from "@/features/brand/site-footer";
import { SiteHeader } from "@/features/brand/site-header";

export const metadata: Metadata = {
  title: "Nosotros — Margret Ayala",
  description:
    "Misión, visión y valores de Margret Ayala: confección a medida para mujer y hombre con calidad, responsabilidad, personalización y versatilidad.",
};

const VALUES = [
  {
    title: "Calidad",
    description: "Materiales y acabados que sostienen cada prenda en el tiempo.",
  },
  {
    title: "Responsabilidad",
    description: "Compromiso claro con cada cliente y con el trabajo artesanal.",
  },
  {
    title: "Personalización",
    description: "Cada diseño parte de tu cuerpo, tus gustos y tus necesidades.",
  },
  {
    title: "Versatilidad",
    description: "Prendas que acompañan distintos momentos y estilos.",
  },
];

const MISSION =
  "Ofrecer moda actual, original y exclusiva con acabados de calidad, atención personalizada y asesoría de imagen.";

const VISION =
  "Lograr reconocimiento por diseños de calidad a precios justos que atiendan distintos cuerpos y necesidades, crecer y generar trabajo para madres cabeza de familia y mujeres artesanas.";

export default function AboutPage() {
  return (
    <>
      <SiteHeader current="nosotros" />

      <main className="flex flex-1 flex-col">
        <section
          aria-labelledby="nosotros-titulo"
          className="relative overflow-hidden bg-brand-pink px-6 py-20 text-brand-wine sm:py-24"
        >
          <FlorTrazo className="pointer-events-none absolute -top-16 -left-14 h-56 w-40 rotate-[18deg] text-brand-raspberry/50" />

          <div className="relative mx-auto w-full max-w-6xl">
            <p className="text-xs font-semibold tracking-[0.22em] uppercase">Nosotros</p>
            <h1
              id="nosotros-titulo"
              className="editorial-type mt-6 max-w-3xl text-[clamp(2.5rem,6vw,4.75rem)] leading-[0.95] text-balance"
            >
              Elegancia que se adapta a ti
            </h1>

            <div className="mt-10 grid gap-6 md:grid-cols-12 md:gap-12">
              <p className="text-base leading-relaxed text-pretty sm:text-lg md:col-span-7">
                Margret Ayala es una marca santandereana de diseño y confección a medida para mujer y hombre.
                Busca que cada persona se sienta cómoda, segura y auténtica con prendas que se
                adapten a su cuerpo, sus gustos y sus necesidades.
              </p>
              <p className="text-base leading-relaxed text-pretty sm:text-lg md:col-span-4 md:col-start-9 md:mt-12">
                Elegancia, comodidad y exclusividad con atención cercana, calidad de materiales y
                cuidado artesanal en cada pieza.
              </p>
            </div>
          </div>
        </section>

        <div className="bg-brand-pink text-brand-wine">
          <CurveDivider className="block h-12 w-full sm:h-20" />
        </div>

        <section
          aria-labelledby="mision-vision"
          className="relative overflow-hidden bg-brand-wine px-6 pt-10 pb-20 text-brand-cream sm:pt-12 sm:pb-24"
        >
          <FlorTrazo className="pointer-events-none absolute -right-16 bottom-0 h-64 w-48 -rotate-[26deg] text-brand-cream/15" />

          <h2 id="mision-vision" className="sr-only">
            Misión y visión
          </h2>

          <div className="relative mx-auto grid w-full max-w-6xl gap-12 md:grid-cols-2">
            <div>
              <p className="text-xs font-semibold tracking-[0.22em] text-brand-pink uppercase">
                Misión
              </p>
              <p className="editorial-type mt-5 text-2xl leading-snug text-balance sm:text-3xl">
                {MISSION}
              </p>
            </div>

            <div className="md:border-l md:border-brand-cream/20 md:pl-12">
              <p className="text-xs font-semibold tracking-[0.22em] text-brand-pink uppercase">
                Visión
              </p>
              <p className="editorial-type mt-5 text-2xl leading-snug text-balance sm:text-3xl">
                {VISION}
              </p>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="valores"
          className="relative overflow-hidden bg-brand-cream px-6 py-20 text-brand-wine sm:py-24"
        >
          <FlorTrazo className="pointer-events-none absolute top-6 -right-12 h-44 w-32 rotate-[24deg] text-brand-wine/15" />

          <div className="relative mx-auto w-full max-w-6xl">
            <h2
              id="valores"
              className="editorial-type text-[clamp(2rem,4vw,3rem)] leading-tight"
            >
              Nuestros valores
            </h2>

            <ul className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2">
              {VALUES.map(({ title, description }) => (
                <li key={title} className="border-t border-brand-wine/20 pt-5">
                  <h3 className="editorial-type text-2xl">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-brand-wine/80">{description}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <ContactBlock />
      </main>

      <SiteFooter />
    </>
  );
}
