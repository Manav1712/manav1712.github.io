import type { Metadata } from "next";
import Link from "next/link";
import { apps, shortcuts } from "@/content/apps";
import { profile } from "@/content/profile";
import { getDocumentById } from "@/content/routes";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  const featuredWork = getDocumentById("agent-observability");

  return (
    <main className="page-shell">
      <header>
        <h1>{profile.name}</h1>
        <p className="muted">{profile.headline}</p>
      </header>

      {featuredWork && (
        <section className="section-block" aria-labelledby="featured-heading">
          <h2 id="featured-heading">Featured work</h2>
          <div className="surface-card">
            <h3>
              <Link className="nav-link" href={featuredWork.canonicalPath}>
                {featuredWork.title}
              </Link>
            </h3>
            <p className="muted">{featuredWork.summary}</p>
          </div>
        </section>
      )}

      <nav className="section-block" aria-label="Core apps">
        <h2>Apps</h2>
        <ul className="plain-list">
          {apps.map((app) => (
            <li key={app.id} className="surface-card">
              <Link className="nav-link" href={app.route}>
                {app.label}
              </Link>
              <p className="muted">{app.description}</p>
            </li>
          ))}
        </ul>
      </nav>

      <nav className="section-block" aria-label="Shortcuts and text view">
        <h2>Shortcuts</h2>
        <ul className="plain-list">
          {shortcuts.map((shortcut) => (
            <li key={shortcut.id}>
              {shortcut.external ? (
                <a
                  className="nav-link"
                  href={shortcut.route}
                  rel="noopener noreferrer"
                >
                  {shortcut.label}
                </a>
              ) : (
                <Link className="nav-link" href={shortcut.route}>
                  {shortcut.label}
                </Link>
              )}
              <span className="muted"> — {shortcut.description}</span>
            </li>
          ))}
          <li>
            <a className="nav-link" href={profile.resumePdfPath}>
              Download Résumé (PDF)
            </a>
          </li>
          <li>
            <Link className="nav-link" href="/overview/">
              Text view
            </Link>
            <span className="muted"> — Plain single-page directory of all links.</span>
          </li>
        </ul>
      </nav>
    </main>
  );
}
