import Image from "next/image";
import Link from "next/link";
import { HomeClockWidget } from "@/components/shell/HomeClockWidget";
import { HomeNotebookWidget } from "@/components/shell/HomeNotebookWidget";
import { profile } from "@/content/profile";
import { getDocumentById } from "@/content/routes";

type HomeTile = {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly iconSrc: string;
  readonly external?: boolean;
};

const deskTiles: readonly HomeTile[] = [
  {
    id: "files",
    label: "Files",
    href: "/projects/",
    iconSrc: "/assets/icons/files.png",
  },
  {
    id: "contact",
    label: "Contact",
    href: "/contact/",
    iconSrc: "/assets/icons/contacts.png",
  },
  {
    id: "resume",
    label: "Résumé",
    href: profile.resumePagePath,
    iconSrc: "/assets/icons/resume.png",
  },
  {
    id: "github",
    label: "GitHub",
    href: profile.githubUrl,
    iconSrc: "/assets/icons/github.png",
    external: true,
  },
];

const playTiles: readonly HomeTile[] = [
  {
    id: "notes",
    label: "Notes",
    href: "/notes/",
    iconSrc: "/assets/icons/notes.png",
  },
  {
    id: "files",
    label: "Files",
    href: "/projects/",
    iconSrc: "/assets/icons/files.png",
  },
  {
    id: "resume",
    label: "Résumé",
    href: profile.resumePagePath,
    iconSrc: "/assets/icons/resume.png",
  },
  {
    id: "contact",
    label: "Contact",
    href: "/contact/",
    iconSrc: "/assets/icons/contacts.png",
  },
];

function ShortcutTile({
  tile,
  page,
}: {
  tile: HomeTile;
  page: "desk" | "play";
}) {
  const content = (
    <>
      <span className="app-icon-frame">
        <Image
          src={tile.iconSrc}
          alt=""
          width={256}
          height={256}
          className="app-icon-img"
        />
      </span>
      <span className="shortcut-label">{tile.label}</span>
    </>
  );

  if (tile.external) {
    return (
      <a
        className="shortcut-tile"
        href={tile.href}
        rel="noopener noreferrer"
        data-launch-id={`shortcut-${page}-${tile.id}`}
        data-home-page={page}
      >
        {content}
      </a>
    );
  }

  return (
    <Link
      className="shortcut-tile"
      href={tile.href}
      data-launch-id={`shortcut-${page}-${tile.id}`}
      data-home-page={page}
    >
      {content}
    </Link>
  );
}

export function DeskPage() {
  return (
    <div className="home-grid">
      <HomeClockWidget />
      <HomeNotebookWidget />
      <nav className="home-shortcuts" aria-label="Desk shortcuts">
        {deskTiles.map((tile) => (
          <ShortcutTile key={tile.id} tile={tile} page="desk" />
        ))}
      </nav>
    </div>
  );
}

export function PlayPage() {
  const startHere = getDocumentById("start-here");
  const research = getDocumentById("princeton");

  return (
    <div className="home-grid">
      <Link
        className="home-widget home-widget--notes"
        href={startHere?.canonicalPath ?? "/notes/"}
        data-launch-id="widget-play-notes"
        data-home-page="play"
      >
        <span className="widget-notes-bar" aria-hidden="true" />
        <div className="widget-body">
          <span className="widget-eyebrow widget-eyebrow--notes">Notes</span>
          <h2 className="widget-play-title">{startHere?.title ?? "Start here"}</h2>
          <span className="widget-footer-hint">Open note</span>
        </div>
      </Link>
      {research && (
        <Link
          className="home-widget home-widget--research"
          href={research.canonicalPath}
          data-launch-id="widget-play-research"
          data-home-page="play"
        >
          <div className="widget-body">
            <span className="widget-eyebrow widget-eyebrow--files">Files</span>
            <h2 className="widget-play-title">{research.title}</h2>
            <span className="widget-footer-hint">Open research</span>
          </div>
        </Link>
      )}
      <nav className="home-shortcuts" aria-label="Play shortcuts">
        {playTiles.map((tile) => (
          <ShortcutTile key={tile.id} tile={tile} page="play" />
        ))}
      </nav>
    </div>
  );
}
