import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Providers } from "./providers";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BackToTop } from "@/components/shared/BackToTop";

const GTM_ID = "GTM-NKC86WXM";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Elevore - Digital Business Solutions",
    template: "%s — Elevore",
  },
  description:
    "Elevore bantu bisnis maupun UMKM kamu naik level lewat website, aplikasi & automasi custom. Ngobrol dulu aja soal bisnismu, urusan digitalisasi kami yang akan urus",
  keywords: [
    "Elevore",
    "Elevore Indonesia",
    "Elevore Digital",
    "Elevore Digital Business Solutions",
    "Elevore ID",
    "Elevora",
    "Digital Business Solutions",
    "Jasa Pembuatan Website",
    "Jasa Pembuatan Website Bisnis",
    "Jasa Website UMKM",
    "Jasa Pembuatan Toko Online",
    "Jasa Website Company Profile",
    "Jasa Landing Page Profesional",
    "Jasa Pembuatan Dashboard Admin",
    "Aplikasi Kasir POS",
    "Sistem Manajemen Stok",
    "Sistem Pesanan Online",
    "Software Bisnis Custom",
    "Otomasi Bisnis WhatsApp",
    "Web Development Indonesia",
    "Web Agency Jakarta",
    "Jasa Web Developer Profesional",
    "Solusi Digital UMKM",
  ],
  authors: [{ name: "Elevore Team" }],
  creator: "Elevore",
  publisher: "Elevore",
  metadataBase: new URL("https://elevore.web.id"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "https://elevore.web.id",
    title: "Elevore - Digital Business Solutions",
    description:
      "Elevore bantu bisnis maupun UMKM kamu naik level lewat website, aplikasi & automasi custom. Ngobrol dulu aja soal bisnismu, urusan digitalisasi kami yang akan urus",
    siteName: "Elevore",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Elevore - Digital Business Solutions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Elevore - Digital Business Solutions",
    description:
      "Elevore bantu bisnis maupun UMKM kamu naik level lewat website, aplikasi & automasi custom. Ngobrol dulu aja soal bisnismu, urusan digitalisasi kami yang akan urus",
    images: ["/og-image.png"],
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
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Inject structured JSON-LD schema markup
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": "https://elevore.web.id/#organization",
        "name": "Elevore",
        "url": "https://elevore.web.id",
        "logo": "https://elevore.web.id/og-image.png",
        "image": "https://elevore.web.id/og-image.png",
        "description":
          "Elevore membantu UMKM dan bisnis naik level lewat website, aplikasi, dan otomasi custom.",
        "telephone": "085724244474",
        "areaServed": [
          { "@type": "City", "name": "Bandung" },
          { "@type": "Country", "name": "Indonesia" },
        ],
        "address": {
          "@type": "PostalAddress",
          "addressLocality": "Bandung",
          "addressRegion": "Jawa Barat",
          "addressCountry": "ID",
        },
        "sameAs": ["https://instagram.com/elevore.company"],
      },
      {
        "@type": "Service",
        "name": "Pembuatan Website dan Toko Online untuk UMKM",
        "serviceType": "Web development",
        "provider": { "@id": "https://elevore.web.id/#organization" },
        "areaServed": "Indonesia",
      },
      {
        "@type": "Service",
        "name": "Sistem Pesanan, Pencatatan Stok, dan Dashboard Laporan",
        "serviceType": "Custom business software",
        "provider": { "@id": "https://elevore.web.id/#organization" },
        "areaServed": "Indonesia",
      },
      {
        "@type": "Service",
        "name": "Otomasi Bisnis",
        "serviceType": "Business automation",
        "provider": { "@id": "https://elevore.web.id/#organization" },
        "areaServed": "Indonesia",
      },
      {
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "Harus paham teknis?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text":
                "Nggak kok. Kamu cukup cerita soal bisnismu. Urusan teknis kami yang pegang dan kami pastikan sesuai sama kebutuhan bisnismu.",
            },
          },
        ],
      },
    ],
  };

  return (
    <html
      lang="id"
      className={`${poppins.variable} h-full antialiased scroll-smooth`}
      suppressHydrationWarning
    >
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6862688611159369"
          crossOrigin="anonymous"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            // Escape "<" so data can never close the script tag early.
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body
        className="min-h-full flex flex-col bg-background text-foreground"
        suppressHydrationWarning
      >
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
            title="Google Tag Manager"
          />
        </noscript>
        <Script id="gtm-init" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});`}
        </Script>
        <Script
          id="gtm-script"
          src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
          strategy="afterInteractive"
        />
        <Providers>

          {/* Sticky Header Nav */}
          <Navbar />

          {/* Main Sections */}
          <main className="flex-grow">{children}</main>

          {/* Footer Navigation */}
          <Footer />

          {/* Back to top scroll widget */}
          <BackToTop />
        </Providers>
      </body>
    </html>
  );
}
