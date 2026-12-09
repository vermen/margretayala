import { InstagramIcon, WhatsAppIcon } from "./social-icons";

const CONTACTS = [
  {
    label: "WhatsApp",
    detail: "+57 313 328 7473",
    href: "https://wa.me/573133287473",
    Icon: WhatsAppIcon,
  },
  {
    label: "Instagram",
    detail: "@Margretayala",
    href: "https://www.instagram.com/margretayala/",
    Icon: InstagramIcon,
  },
];

// Contacto de la página 4: bloque vino, iconos circulares rosa y etiquetas visibles.
export function ContactBlock() {
  return (
    <section
      id="contacto"
      aria-labelledby="contacto-titulo"
      className="scroll-mt-24 bg-brand-wine px-6 py-20 text-brand-cream sm:py-24"
    >
      <div className="mx-auto w-full max-w-6xl">
        <h2
          id="contacto-titulo"
          className="editorial-type max-w-xl text-[clamp(2rem,5vw,3.25rem)] leading-tight text-balance"
        >
          Hablemos de tu prenda
        </h2>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-brand-cream/85">
          Escríbenos por WhatsApp o Instagram para diseñar y confeccionar una pieza hecha para ti.
        </p>

        <ul className="mt-10 grid max-w-2xl gap-4 sm:grid-cols-2">
          {CONTACTS.map(({ label, detail, href, Icon }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-4 rounded-sm border border-brand-cream/25 p-4 transition-colors hover:border-brand-pink hover:bg-brand-pink/10"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-pink text-brand-wine">
                  <Icon className="size-6" />
                </span>
                <span>
                  <span className="block text-sm font-semibold tracking-[0.14em] uppercase">
                    {label}
                  </span>
                  <span className="block text-sm text-brand-cream/80">{detail}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
