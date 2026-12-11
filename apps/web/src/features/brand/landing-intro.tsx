import Link from "next/link";
import { FlorTrazo } from "./ornaments";

// Bloque editorial de la página 14: titular a la izquierda y texto desplazado a la derecha.
export function LandingIntro() {
  return (
    <section
      aria-labelledby="lema"
      className="relative overflow-hidden bg-brand-pink text-brand-wine"
    >
      <FlorTrazo className="pointer-events-none absolute -top-12 -left-16 h-60 w-44 rotate-[18deg] text-brand-raspberry/50 sm:-left-8" />
      <FlorTrazo className="pointer-events-none absolute -right-16 bottom-0 h-72 w-52 -rotate-[26deg] text-brand-wine/20" />

      <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-6 py-20 md:grid-cols-12 md:gap-12 md:py-28">
        <div className="md:col-span-7">
          <p className="text-xs font-semibold tracking-[0.22em] uppercase">Confección a medida</p>
          <h1
            id="lema"
            className="editorial-type mt-6 text-[clamp(2.75rem,7vw,5.5rem)] leading-[0.92] text-balance"
          >
            Viste a tu medida
          </h1>
        </div>

        <div className="md:col-span-5 md:mt-16 md:border-l md:border-brand-wine/25 md:pl-10">
          <p className="text-base leading-relaxed text-pretty sm:text-lg">
            Diseñamos y confeccionamos prendas a tu medida, para mujer y hombre, pensadas para tu cuerpo, tus
            gustos y tus necesidades.
          </p>
          <p className="mt-4 text-base leading-relaxed text-pretty sm:text-lg">
            Elegimos contigo materiales, cortes y acabados, con atención cercana y cuidado
            artesanal, para que cada pieza sea exclusiva, cómoda y auténtica.
          </p>
          <Link
            href="#contacto"
            className="mt-8 inline-flex items-center gap-2 border-b border-brand-wine pb-1 text-sm font-semibold tracking-[0.14em] uppercase transition-colors hover:border-brand-raspberry"
          >
            Hablemos de tu prenda <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
