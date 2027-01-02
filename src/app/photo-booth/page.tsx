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
    <div className="app-screen app-frame">
      <AppToolbar record={photoBoothRoute} />
      <main className="app-content booth-page">
        <h1 id="photo-booth-heading">Photo Booth</h1>
        <noscript>
          <p>
            Photo capture on this page needs JavaScript. The camera stays off until this
            page is open with JavaScript enabled. Images would stay on this device.
          </p>
        </noscript>
        <PhotoBoothApp />
      </main>
    </div>
  );
}
