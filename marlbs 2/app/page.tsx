import Script from "next/script";
import { markup } from "./markup";

export default function Home() {
  return (
    <>
      <div className="mk-root" dangerouslySetInnerHTML={{ __html: markup }} />
      <Script src="/marlbs.js" strategy="afterInteractive" />
    </>
  );
}
