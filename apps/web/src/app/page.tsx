import type { Metadata } from "next";
import { ContactBlock } from "@/features/brand/contact-block";
import { LandingHero } from "@/features/brand/landing-hero";
import { LandingIntro } from "@/features/brand/landing-intro";
import { ProcessCarousel } from "@/features/brand/process-carousel";
import { SiteFooter } from "@/features/brand/site-footer";
import { SiteHeader } from "@/features/brand/site-header";

export const metadata: Metadata = {
  title: "Margret Ayala — Confección a medida",
  description: "Diseño y confección femenina a medida. Viste la mujer que eres.",
};

export default function Home() {
  return (
    <>
      <SiteHeader current="inicio" />
      <main className="flex flex-1 flex-col">
        <LandingHero />
        <LandingIntro />
        <ProcessCarousel />
        <ContactBlock />
      </main>
      <SiteFooter />
    </>
  );
}
