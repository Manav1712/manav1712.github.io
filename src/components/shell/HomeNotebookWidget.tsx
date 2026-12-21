import Link from "next/link";
import { profile } from "@/content/profile";
import { getDocumentById } from "@/content/routes";

export function HomeNotebookWidget() {
  const startHere = getDocumentById("start-here");

  return (
    <Link
      className="home-widget home-widget--notebook"
      href="/notes/"
      data-launch-id="widget-notebook"
      data-home-page="desk"
    >
      <span className="widget-notes-bar" aria-hidden="true" />
      <div className="widget-body">
        <span className="widget-eyebrow widget-eyebrow--notes">Notes</span>
        <h1 className="widget-profile-name">{profile.name}</h1>
        <p className="widget-profile-headline">
          {startHere?.title ?? "Start here"}
        </p>
        <span className="widget-footer-hint">Open notebook</span>
      </div>
    </Link>
  );
}
