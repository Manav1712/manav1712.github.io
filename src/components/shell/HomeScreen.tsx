import Image from "next/image";
import Link from "next/link";
import { apps, shortcuts } from "@/content/apps";
import { profile } from "@/content/profile";
import { getDocumentById } from "@/content/routes";
import { DesktopStatusBar } from "./DesktopStatusBar";

const SPAN_COLOR_CLASS: Record<string, string> = {
  retrieve: "trace-bar-fill--retrieve",
  model: "trace-bar-fill--model",
  format: "trace-bar-fill--format",
};

export function HomeScreen() {
  const startHere = getDocumentById("start-here");
  const featuredWork = getDocumentById("agent-observability");
  const dockApps = [...apps].sort((a, b) => a.dockOrder - b.dockOrder);

  return (
    <div className="home-stage">
      <div className="home-wallpaper" aria-hidden="true" />
      <div className="home-wallpaper-scrim" aria-hidden="true" />

      <DesktopStatusBar />

      <main className="home-canvas">
        <div className="home-grid">
          <Link
            className="home-widget home-widget--profile"
            href={startHere?.canonicalPath ?? "/notes/"}
          >
            <span className="widget-notes-bar" aria-hidden="true" />
            <div className="widget-body">
              <span className="widget-eyebrow widget-eyebrow--notes">
                Pinned Note
              </span>
              <h1 className="widget-profile-name">{profile.name}</h1>
              <p className="widget-profile-headline">{profile.headline}</p>
              <span className="widget-footer-hint">Start here</span>
            </div>
          </Link>

          {featuredWork && (
            <Link
              className="home-widget home-widget--trace"
              href={featuredWork.canonicalPath}
            >
              <div className="widget-body">
                <div className="widget-trace-header">
                  <span className="widget-eyebrow widget-eyebrow--files">
                    Files · Agent Trace
                  </span>
                  {featuredWork.traceSummary && (
                    <span className="widget-trace-total tabular-nums">
                      {(featuredWork.traceSummary.totalMs / 1000).toFixed(1)} s
                    </span>
                  )}
                </div>

                <h2 className="widget-trace-title">{featuredWork.title}</h2>
                {featuredWork.traceSummary && (
                  <p className="widget-trace-question">
                    {featuredWork.traceSummary.question}
                  </p>
                )}

                {featuredWork.traceSummary && (
                  <div className="widget-trace-bars" aria-hidden="true">
                    {featuredWork.traceSummary.rows.map((row) => {
                      const total = featuredWork.traceSummary!.totalMs;
                      const leftPct = (row.startMs / total) * 100;
                      const widthPct = ((row.endMs - row.startMs) / total) * 100;
                      const durationMs = row.endMs - row.startMs;

                      return (
                        <div key={row.id} className="trace-mini-row">
                          <span className="trace-mini-label">{row.label}</span>
                          <div className="trace-mini-track">
                            <span
                              className={`trace-bar-fill ${SPAN_COLOR_CLASS[row.id] ?? ""}`}
                              style={{
                                left: `${leftPct}%`,
                                width: `${widthPct}%`,
                              }}
                            />
                          </div>
                          <span className="trace-mini-ms tabular-nums">
                            {durationMs} ms
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </Link>
          )}

          <nav
            className="home-shortcuts"
            aria-label="Home shortcuts"
          >
            {shortcuts.map((shortcut) => {
              const content = (
                <>
                  <span className="app-icon-frame">
                    <Image
                      src={shortcut.iconSrc}
                      alt=""
                      width={256}
                      height={256}
                      className="app-icon-img"
                      priority
                    />
                  </span>
                  <span className="shortcut-label">{shortcut.label}</span>
                </>
              );

              if (shortcut.external) {
                return (
                  <a
                    key={shortcut.id}
                    className="shortcut-tile"
                    href={shortcut.route}
                    rel="noopener noreferrer"
                  >
                    {content}
                  </a>
                );
              }

              return (
                <Link
                  key={shortcut.id}
                  className="shortcut-tile"
                  href={shortcut.route}
                >
                  {content}
                </Link>
              );
            })}
          </nav>
        </div>
      </main>

      <footer className="home-bottom-chrome">
        <Link className="home-pill" href="/overview/">
          Text view
        </Link>

        <nav className="home-dock" aria-label="Core apps">
          {dockApps.map((app) => (
            <Link
              key={app.id}
              className="dock-item"
              href={app.route}
              aria-label={app.label}
            >
              <span className="dock-tooltip" aria-hidden="true">
                {app.label}
              </span>
              <span className="app-icon-frame app-icon-frame--dock">
                <Image
                  src={app.iconSrc}
                  alt=""
                  width={256}
                  height={256}
                  className="app-icon-img"
                  priority
                />
              </span>
            </Link>
          ))}
        </nav>
      </footer>
    </div>
  );
}
