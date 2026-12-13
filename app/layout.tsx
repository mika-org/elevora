import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { DeferredScripts } from "@/components/shared/DeferredScripts";
import { getBrandingContent } from "@/lib/landing-db";

const GTM_ID = "GTM-NKC86WXM";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
        url: "/logo.png",
        width: 1080,
        height: 1080,
        alt: "Elevore - Digital Business Solutions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Elevore - Digital Business Solutions",
    description:
      "Elevore bantu bisnis maupun UMKM kamu naik level lewat website, aplikasi & automasi custom. Ngobrol dulu aja soal bisnismu, urusan digitalisasi kami yang akan urus",
    images: ["/logo.png"],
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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const branding = await getBrandingContent();
  // Inject structured JSON-LD schema markup
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": "https://elevore.web.id/#organization",
        "name": "Elevore",
        "url": "https://elevore.web.id",
        "logo": "https://elevore.web.id/logo.png",
        "image": "https://elevore.web.id/logo.png",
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
        <DeferredScripts />
        <Providers initialBranding={branding}>
          <SiteChrome>{children}</SiteChrome>
        </Providers>
      </body>
    </html>
  );
}
