import { QuotePreparation } from "@/features/quotes/quote-preparation";

export default function OrderQuotePreparationPage({ params }: PageProps<"/operacion/pedidos/[orderId]/cotizar">) {
  return <QuotePreparation params={params} />;
}
