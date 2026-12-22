import type { Metadata } from "next";
import { PhotoBoothApp } from "@/components/apps/PhotoBoothApp";
import { AppToolbar } from "@/components/shell/AppToolbar";
import { photoBoothRoute } from "@/content/routes";
import "./photo-booth.css";

export const metadata: Metadata = {
  title: photoBoothRoute.title,
  description: photoBoothRoute.description,
  alternates: {
    canonical: photoBoothRoute.canonicalPath,
  },
  openGraph: {
    title: `${photoBoothRoute.title} · Manav Jairam`,
    description: photoBoothRoute.description,
    url: photoBoothRoute.canonicalPath,
    siteName: "Manav Jairam",
    type: "website",
  },
};

export default function PhotoBoothPage() {
  return (
    <div className="app-screen">
      <AppToolbar record={photoBoothRoute} />
      <main className="page-shell">
        <h1 id="photo-booth-heading">Photo Booth</h1>
        <p className="muted">
          Take a single photo or a timed three-shot strip. The camera starts only after you tap Start camera.
        </p>
        <noscript>
          <p>Photo capture on this page needs JavaScript.</p>
        </noscript>
        <PhotoBoothApp />
      </main>
    </div>
  );
}
