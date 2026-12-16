import type { Metadata } from "next";
import Script from "next/script";
import { dls } from "../cases";

const title = "UAE Government Design System 2.0 — Case study · MARLBS";
const description =
  "How Mustafa Kapadiya designed the UAE Government Design System 2.0 and designsystem.gov.ae with TDRA — one open, bilingual standard for every federal website.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "article", images: [{ url: "/work/cs/dls-home.webp", width: 1556, height: 778 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/work/cs/dls-home.webp"] },
};

export default function DlsCaseStudy() {
  return (
    <>
      <div className="csp" dangerouslySetInnerHTML={{ __html: dls }} />
      <Script src="/case.js" strategy="afterInteractive" />
    </>
  );
}
