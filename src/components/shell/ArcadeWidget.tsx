import Link from "next/link";

export function ArcadeWidget() {
  return (
    <Link
      className="home-widget home-widget--arcade"
      href="/arcade/"
      data-launch-id="widget-play-arcade"
      data-home-page="play"
    >
      <span className="widget-notes-bar widget-notes-bar--arcade" aria-hidden="true" />
      <div className="widget-body">
        <span className="widget-eyebrow widget-eyebrow--arcade">Arcade</span>
        <h2 className="widget-play-title">Ridge Run</h2>
        <span className="widget-footer-hint widget-footer-hint--arcade">Play</span>
      </div>
    </Link>
  );
}
