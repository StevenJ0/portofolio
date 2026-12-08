import type { Metadata } from "next";
import localFont from "next/font/local";
import { SITE_DESCRIPTION, SITE_TITLE, siteUrl } from "@/lib/site";
import "@/styles/globals.css";

const manrope = localFont({ src: "../fonts/manrope.woff2", variable: "--font-manrope", weight: "200 800", display: "swap", preload: false });
const instrument = localFont({ src: [{ path: "../fonts/instrument-sans.woff2", weight: "400 700", style: "normal" }, { path: "../fonts/instrument-sans-italic.woff2", weight: "400 700", style: "italic" }], variable: "--font-instrument", display: "swap", preload: false });
const plex = localFont({ src: [{ path: "../fonts/ibm-plex-mono-regular.woff2", weight: "400", style: "normal" }, { path: "../fonts/ibm-plex-mono-medium.woff2", weight: "500", style: "normal" }], variable: "--font-plex-mono", display: "swap", preload: false });

const title = SITE_TITLE;
const description = SITE_DESCRIPTION;

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title,
  description,
  openGraph: { type: "website", title, description },
  twitter: { card: "summary", title, description },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-scroll-behavior="smooth" className={`${manrope.variable} ${instrument.variable} ${plex.variable}`}><body>{children}</body></html>;
}
