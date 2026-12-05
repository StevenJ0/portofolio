"use client";

import LandingPageViews from "@/components/views/landingPage";
import { LocaleProvider } from "@/context/LocaleContext";

export default function LegacyHome() {
  return <LocaleProvider><LandingPageViews /></LocaleProvider>;
}
