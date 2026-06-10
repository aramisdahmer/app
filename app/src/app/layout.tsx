import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Aramis Dammer | Private Banking & Wealth Management",
  description: "Estruturação patrimonial avançada para investidores de alta renda. Fundos exclusivos, offshores, planejamento de sucessão e inteligência financeira sofisticada.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${cormorant.variable} ${jakarta.variable} scroll-smooth h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-luxury-navy text-slate-100 font-sans selection:bg-luxury-gold selection:text-luxury-navy">
        {children}
      </body>
    </html>
  );
}
