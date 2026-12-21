import Image from "next/image";
import Link from "next/link";
import { barBox } from "@/components/trace/geometry";
import { SearchTriggerButton } from "@/components/shell/SearchTriggerButton";
import { apps, shortcuts } from "@/content/apps";
import { profile } from "@/content/profile";
import { getDocumentById } from "@/content/routes";
import { agentTrace } from "@/content/trace";
import { DesktopStatusBar } from "./DesktopStatusBar";

const SPAN_COLOR_CLASS: Record<string, string> = {
  retrieve: "trace-bar-fill--retrieve",
  model: "trace-bar-fill--model",
  format: "trace-bar-fill--format",
};

export function HomeScreen() {
  const startHere = getDocumentById("start-here");
  const featuredWork = getDocumentById("agent-observability");
  const trace =
    featuredWork?.traceFixtureId === agentTrace.id ? agentTrace : undefined;
  const dockApps = [...apps].sort((a, b) => a.dockOrder - b.dockOrder);

  return (
    <div className="home-stage">
      <div className="home-wallpaper" aria-hidden="true" />
      <div className="home-wallpaper-scrim" aria-hidden="true" />

      <DesktopStatusBar />

      <main className="home-canvas" data-home-canvas>
        <div className="home-grid">
          <Link
            className="home-widget home-widget--profile"
            href={startHere?.canonicalPath ?? "/notes/"}
            data-launch-id="widget-profile"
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
              data-launch-id="widget-trace"
            >
              <div className="widget-body">
                <div className="widget-trace-header">
                  <span className="widget-eyebrow widget-eyebrow--files">
                    Files · Agent Trace
                  </span>
                  {trace && (
                    <span className="widget-trace-total tabular-nums">
                      {(trace.samples.base.totalMs / 1000).toFixed(1)} s
                    </span>
                  )}
                </div>

                <h2 className="widget-trace-title">{featuredWork.title}</h2>
                {trace && (
                  <p className="widget-trace-question">{trace.question}</p>
                )}

                {trace && (
                  <div className="widget-trace-bars" aria-hidden="true">
                    {trace.spans.map((span) => {
                      const total = trace.samples.base.totalMs;
                      const durationMs = span.base.endMs - span.base.startMs;

                      return (
                        <div key={span.id} className="trace-mini-row">
                          <span className="trace-mini-label">{span.label}</span>
                          <div className="trace-mini-track">
                            <span
                              className={`trace-bar-fill ${SPAN_COLOR_CLASS[span.id] ?? ""}`}
                              style={barBox(span.base.startMs, span.base.endMs, total)}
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
                    data-launch-id={`shortcut-${shortcut.id}`}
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
                  data-launch-id={`shortcut-${shortcut.id}`}
                >
                  {content}
                </Link>
              );
            })}
          </nav>
        </div>
      </main>

      <footer className="home-bottom-chrome">
        <div className="home-pill-row">
          <SearchTriggerButton variant="home-pill" />
          <Link className="home-pill" href="/overview/">
            Text view
          </Link>
        </div>

        <nav className="home-dock" aria-label="Core apps">
          {dockApps.map((app) => (
            <Link
              key={app.id}
              className="dock-item"
              href={app.route}
              aria-label={app.label}
              data-launch-id={`dock-${app.id}`}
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
