import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Shell } from "@/components/shell";

const siteTitle = "Vintage Ties in Pakistan — One-of-One Neckties";
const siteDescription =
  "Shop one-of-one vintage and patterned ties for men in Pakistan: paisley, striped, floral and black ties, handpicked in Lahore with cash on delivery nationwide.";

export const metadata: Metadata = {
  metadataBase: new URL("https://almostformal.shop"),
  title: {
    default: `${siteTitle} | Almost Formal`,
    template: "%s | Almost Formal",
  },
  description: siteDescription,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: "Almost Formal",
    title: `${siteTitle} | Almost Formal`,
    description: siteDescription,
    url: "https://almostformal.shop",
    images: [{ url: "/images/tie-2.webp", alt: "Patterned vintage tie from the Almost Formal collection in Pakistan" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteTitle} | Almost Formal`,
    description: siteDescription,
    images: ["/images/tie-2.webp"],
  },
  robots: { index: true, follow: true },
  other: { "geo.region": "PK", "geo.placename": "Lahore" },
  icons: {
    icon: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
    apple: [{ url: "/apple-icon.png", sizes: "180x180" }],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://almostformal.shop/#organization",
      name: "Almost Formal",
      alternateName: "Almost Formal — Vintage Ties Pakistan",
      url: "https://almostformal.shop",
      logo: "https://almostformal.shop/images/almost-formal-green-logo.webp",
      description:
        "Almost Formal is a Lahore-based tie brand selling one-of-one vintage and patterned neckties for men across Pakistan, with cash on delivery.",
      email: "almostformal@gmail.com",
      telephone: "+92-320-8893136",
      sameAs: ["https://www.instagram.com/almost.formal/"],
      areaServed: { "@type": "Country", name: "Pakistan" },
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+92-320-8893136",
        contactType: "customer service",
        areaServed: "PK",
        availableLanguage: ["English", "Urdu"],
      },
    },
    {
      "@type": "WebSite",
      "@id": "https://almostformal.shop/#website",
      name: "Almost Formal",
      url: "https://almostformal.shop",
      inLanguage: "en-PK",
      publisher: { "@id": "https://almostformal.shop/#organization" },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-PK">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
        <Providers>
          <Shell>{children}</Shell>
        </Providers>
      </body>
    </html>
  );
}
