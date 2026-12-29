import Link from "next/link";

export function NeuralLabWidget() {
  return (
    <Link
      className="home-widget home-widget--neural"
      href="/neural-lab/"
      data-launch-id="widget-play-neural-lab"
      data-home-page="play"
    >
      <span className="widget-notes-bar widget-notes-bar--neural" aria-hidden="true" />
      <div className="widget-body">
        <span className="widget-eyebrow widget-eyebrow--neural">Neural Lab</span>
        <h2 className="widget-play-title">Train a boundary</h2>
        <span className="widget-footer-hint widget-footer-hint--neural">Open lab</span>
      </div>
    </Link>
  );
}
