import type { Metadata } from "next";
import { HomeScreen } from "@/components/shell/HomeScreen";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Manav Jairam",
    description:
      "Manav Jairam's personal workspace for notes, files, contact details, and a résumé.",
    url: "/",
    siteName: "Manav Jairam",
    type: "website",
  },
};

export default function HomePage() {
  return <HomeScreen />;
}
