import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AnalyticsProvider } from "@/components/analytics/analytics-provider";
import { StructuredData } from "@/components/seo/structured-data";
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
  title: {
    default: "Crochetelu | Indumentaria tejida a crochet artesanal",
    template: "%s | Crochetelu"
  },
  description: "Descubrí prendas de crochet tejidas a mano con fibras naturales. Indumentaria artesanal, sostenible y única. Hecho en Uruguay con amor y dedicación.",
  keywords: [
    "crochet",
    "indumentaria artesanal",
    "prendas tejidas a mano",
    "ropa sostenible",
    "boutique crochet",
    "Made ByLu",
    "Uruguay",
    "fibras naturales",
    "ropa única",
    "tejido artesanal"
  ],
  authors: [{ name: "Made ByLu", url: "https://crochetelu.com" }],
  creator: "Made ByLu",
  publisher: "Crochetelu",
  metadataBase: new URL("https://crochetelu.com"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "es_UY",
    url: "https://crochetelu.com",
    title: "Crochetelu | Indumentaria tejida a crochet artesanal",
    description: "Descubrí prendas de crochet tejidas a mano con fibras naturales. Indumentaria artesanal, sostenible y única. Hecho en Uruguay con amor y dedicación.",
    siteName: "Crochetelu",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Crochetelu - Indumentaria tejida a crochet artesanal",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Crochetelu | Indumentaria tejida a crochet artesanal",
    description: "Descubrí prendas de crochet tejidas a mano con fibras naturales. Indumentaria artesanal, sostenible y única.",
    images: ["/twitter-image.jpg"],
    creator: "@madebyyluu",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "tu-codigo-de-verificacion-google",
    yandex: "tu-codigo-de-verificacion-yandex",
    yahoo: "tu-codigo-de-verificacion-yahoo",
  },
  category: "fashion",
  classification: "E-commerce de indumentaria artesanal",
  other: {
    "geo.region": "UY",
    "geo.placename": "Uruguay",
    "geo.position": "-34.9011;-56.1645",
    "ICBM": "-34.9011, -56.1645",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <StructuredData />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <AnalyticsProvider />
        {children}
      </body>
    </html>
  );
}
