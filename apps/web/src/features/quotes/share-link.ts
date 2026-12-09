export function getQuoteWebOrigin(): URL | null {
  try {
    const url = new URL(process.env.PUBLIC_WEB_URL ?? "");
    const allowedProtocol = url.protocol === "https:" || (url.protocol === "http:" && isLoopback(url));
    if (!allowedProtocol || url.username || url.password || url.pathname !== "/" || url.search || url.hash) return null;
    return url;
  } catch {
    return null;
  }
}

export function isLoopback(url: URL): boolean {
  return ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
}

export function buildShareLinks(origin: URL, token: string, whatsapp: string) {
  const quote = new URL(`/c/${encodeURIComponent(token)}`, origin);
  const chat = new URL(`https://wa.me/${whatsapp.replace(/^\+/, "")}`);
  chat.searchParams.set("text", `Hola, tu cotización de Margret Ayala está lista. Puedes consultarla en este enlace privado: ${quote.href}`);
  return { quoteUrl: quote.href, chatUrl: chat.href };
}
