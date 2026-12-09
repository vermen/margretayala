import { QuotePreparation } from "@/features/quotes/quote-preparation";

export default function RequestQuotePreparationPage({ params }: PageProps<"/operacion/solicitudes/[requestId]/cotizar">) {
  return <QuotePreparation params={params} />;
}
