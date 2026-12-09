import type { Metadata } from "next";
import Link from "next/link";
import { ContactBlock } from "@/features/brand/contact-block";
import { LandingCarousel } from "@/features/brand/landing-carousel";
import { LandingIntro } from "@/features/brand/landing-intro";
import { SiteFooter } from "@/features/brand/site-footer";
import { SiteHeader } from "@/features/brand/site-header";
import { primaryButton } from "@/features/orders/styles";

export const metadata: Metadata = {
  title: "Margret Ayala — Confección a medida",
  description: "Diseño y confección femenina a medida. Viste la mujer que eres.",
};

export default function Home() {
  return (
    <>
      <SiteHeader current="inicio" />
      <main className="flex flex-1 flex-col">
        <LandingCarousel />
        <LandingIntro />
        <div className="flex justify-center bg-brand-cream px-4 py-6">
          <Link href="/cotizar" className={primaryButton}>Solicitar cotización</Link>
        </div>
        <ContactBlock />
      </main>
      <SiteFooter />
    </>
  );
}
