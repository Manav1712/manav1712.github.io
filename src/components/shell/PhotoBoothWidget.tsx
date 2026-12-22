import Link from "next/link";

export function PhotoBoothWidget() {
  return (
    <Link
      className="home-widget home-widget--photo"
      href="/photo-booth/"
      data-launch-id="widget-play-photo-booth"
      data-home-page="play"
    >
      <span className="widget-notes-bar widget-notes-bar--photo" aria-hidden="true" />
      <div className="widget-body">
        <span className="widget-eyebrow widget-eyebrow--photo">Photo Booth</span>
        <h2 className="widget-play-title">Take a strip</h2>
        <span className="widget-footer-hint widget-footer-hint--photo">Tap to start</span>
      </div>
    </Link>
  );
}
