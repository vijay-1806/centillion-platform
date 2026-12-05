import type { Metadata } from "next";
import { c } from "@/lib/content";
import "./globals.css";

const url = process.env.NEXT_PUBLIC_SITE_URL || "https://centillionlabs.com";
const description = c.heroSubtitle + " " + c.missionBody;

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: c.metaTitle,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title: c.metaTitle,
    description,
    url,
    images: ["/images/og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: c.metaTitle,
    description,
    images: ["/images/og.png"],
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=switzer@400,500,600&display=swap"
        />
      </head>
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": ["Organization", "ProfessionalService"],
              name: c.brand,
              url,
              description,
            }).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
