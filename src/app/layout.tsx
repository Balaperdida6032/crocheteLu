import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Crochetelu | Crochet boutique",
  description: "Ecommerce de prendas de crochet artesanales y sostenibles.",
  metadataBase: new URL("https://crochetelu.com"),
  openGraph: {
    title: "Crochetelu",
    description:
      "Descubri prendas de crochet tejidas a mano con fibras naturales.",
    url: "https://crochetelu.com",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
