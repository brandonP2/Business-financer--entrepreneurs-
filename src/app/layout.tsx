import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Business Financer",
  description:
    "Registra ingresos y costos de tu negocio y obtén rentabilidad, runway y alertas de liquidez en tiempo real.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-cream text-text-primary">
        {children}
      </body>
    </html>
  );
}
