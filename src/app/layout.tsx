import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sistema de Gestão para Construtoras",
  description: "Plataforma integrada de gestão de obras, orçamentos, finanças e equipes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="h-full">{children}</body>
    </html>
  );
}
