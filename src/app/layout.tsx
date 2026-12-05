import type { Metadata } from "next";
import localFont from "next/font/local";
import "@/styles/globals.css";

const manrope = localFont({ src: "../fonts/manrope.ttf", variable: "--font-manrope", weight: "400 700", display: "swap", preload: false });
const instrument = localFont({ src: [{ path: "../fonts/instrument-sans.ttf", weight: "400 500", style: "normal" }, { path: "../fonts/instrument-sans-italic.ttf", weight: "400 500", style: "italic" }], variable: "--font-instrument", display: "swap", preload: false });
const plex = localFont({ src: [{ path: "../fonts/ibm-plex-mono-regular.ttf", weight: "400", style: "normal" }, { path: "../fonts/ibm-plex-mono-medium.ttf", weight: "500", style: "normal" }], variable: "--font-plex-mono", display: "swap", preload: false });

const title = "Steven Jonathan Sihombing — Portfolio";
const description = "Portfolio of a Software Engineer specializing in Backend Development & AI Engineering.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { type: "website", title, description },
  twitter: { card: "summary", title, description },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-scroll-behavior="smooth" className={`${manrope.variable} ${instrument.variable} ${plex.variable}`}><body>{children}</body></html>;
}
