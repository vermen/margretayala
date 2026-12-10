import { SiteFooter } from "@/features/brand/site-footer";
import { SiteHeader } from "@/features/brand/site-header";
import { QuoteRequestForm } from "@/features/quote-requests/quote-request-form";

export default function RequestQuotePage() {
  return (
    <>
      <SiteHeader current="cotizar" />
      <main className="workflow-type mx-auto grid w-full max-w-2xl flex-1 content-start gap-5 px-4 py-10 text-brand-wine sm:px-6">
        <h1 className="font-display text-4xl">Solicita una cotización</h1>
        <p>Cuéntanos qué prenda quieres confeccionar. No necesitas una cuenta ni tener tus medidas a mano.</p>
        <QuoteRequestForm />
      </main>
      <SiteFooter />
    </>
  );
}
