import type { Metadata } from "next";
import { ArcadeApp } from "@/components/apps/arcade/ArcadeApp";
import { AppToolbar } from "@/components/shell/AppToolbar";
import { arcadeRoute } from "@/content/routes";
import "./arcade.css";

export const metadata: Metadata = {
  title: arcadeRoute.title,
  description: arcadeRoute.description,
  alternates: {
    canonical: arcadeRoute.canonicalPath,
  },
  openGraph: {
    title: `${arcadeRoute.title} · Manav Jairam`,
    description: arcadeRoute.description,
    url: arcadeRoute.canonicalPath,
    siteName: "Manav Jairam",
    type: "website",
  },
};

export default function ArcadePage() {
  return (
    <div className="app-screen arcade-screen">
      <AppToolbar record={arcadeRoute} />
      <main className="arcade-stage">
        <h1 id="arcade-heading" className="arcade-heading">
          Arcade
        </h1>
        <noscript>
          <p>This page needs JavaScript to play Ridge Run.</p>
        </noscript>
        <ArcadeApp />
      </main>
    </div>
  );
}
