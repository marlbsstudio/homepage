import type { Metadata } from "next";
import Script from "next/script";
import { mohre } from "../cases";

const title = "MOHRE customer app — Case study · MARLBS";
const description =
  "From system to service: how Mustafa Kapadiya adapted the UAE Government Design System 2.0 into MOHRE’s customer-facing web and mobile app.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "article", images: [{ url: "/work/cs/m-payments.webp", width: 873, height: 673 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/work/cs/m-payments.webp"] },
};

export default function MohreCaseStudy() {
  return (
    <>
      <div className="csp" dangerouslySetInnerHTML={{ __html: mohre }} />
      <Script src="/case.js" strategy="afterInteractive" />
    </>
  );
}
