import type { Metadata, Viewport } from "next";
import "./globals.css";

const title = "MARLBS — Articulation with logic";
const description =
  "MARLBS — the design practice of Mustafa Kapadiya, Senior UI/UX Product Designer in Dubai. A cinematic story from print craft to the UAE Government Design System 2.0 to luxury real estate, now designing with AI.";

// Absolute base for social previews. On Vercel this is picked up automatically;
// set NEXT_PUBLIC_SITE_URL (e.g. https://marlbs.com) if you use a custom domain.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  icons: { icon: "/favicon.svg" },
  openGraph: { title, description, type: "website", images: [{ url: "/og.png", width: 1200, height: 630, alt: "MARLBS" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#111114",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/fonts/montserrat.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
