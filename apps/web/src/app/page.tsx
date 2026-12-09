import type { Metadata } from "next";
import { ContactBlock } from "@/features/brand/contact-block";
import { LandingCarousel } from "@/features/brand/landing-carousel";
import { LandingIntro } from "@/features/brand/landing-intro";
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
        <LandingCarousel />
        <LandingIntro />
        <ContactBlock />
      </main>
      <SiteFooter />
    </>
  );
}
