import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Fuentes variables de marca, versionadas en references/marca/03_TIPOGRAFIAS.
const bodoni = localFont({
  src: "../../references/marca/03_TIPOGRAFIAS/Bodoni_Moda/BodoniModa-VariableFont_opsz,wght.ttf",
  variable: "--font-bodoni",
  display: "swap",
});

const montserrat = localFont({
  src: "../../references/marca/03_TIPOGRAFIAS/Montserrat/Montserrat-VariableFont_wght.ttf",
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Margret Ayala",
  description: "Diseño y confección femenina a medida. Viste la mujer que eres.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${bodoni.variable} ${montserrat.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
