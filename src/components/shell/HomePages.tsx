import Image from "next/image";
import Link from "next/link";
import { BooksWidget } from "@/components/shell/BooksWidget";
import { CalculatorWidget } from "@/components/shell/CalculatorWidget";
import { HomeClockWidget } from "@/components/shell/HomeClockWidget";
import { HomeNotebookWidget } from "@/components/shell/HomeNotebookWidget";
import { ArcadeWidget } from "@/components/shell/ArcadeWidget";
import { NeuralLabWidget } from "@/components/shell/NeuralLabWidget";
import { PhotoBoothWidget } from "@/components/shell/PhotoBoothWidget";
import { profile } from "@/content/profile";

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
  {
    id: "books",
    label: "Books",
    href: "/books/",
    iconSrc: "/assets/icons/books.png",
  },
];

const playTiles: readonly HomeTile[] = [
  {
    id: "calculator",
    label: "Calculator",
    href: "/calculator/",
    iconSrc: "/assets/icons/calculator.png",
  },
  {
    id: "photo-booth",
    label: "Photo Booth",
    href: "/photo-booth/",
    iconSrc: "/assets/icons/photos.png",
  },
  {
    id: "neural-lab",
    label: "Neural Lab",
    href: "/neural-lab/",
    iconSrc: "/assets/icons/neural-lab.png",
  },
  {
    id: "arcade",
    label: "Arcade",
    href: "/arcade/",
    iconSrc: "/assets/icons/arcade.png",
  },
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
      <BooksWidget />
      <nav className="home-shortcuts" aria-label="Desk shortcuts">
        {deskTiles.map((tile) => (
          <ShortcutTile key={tile.id} tile={tile} page="desk" />
        ))}
      </nav>
    </div>
  );
}

export function PlayPage() {
  return (
    <div className="home-grid home-grid--play">
      <CalculatorWidget />
      <div className="home-play-apps">
        <Link
          className="home-widget home-widget--notes home-widget--play-compose"
          href="/notes/?compose=1"
          data-launch-id="widget-play-new-note"
          data-home-page="play"
        >
          <span className="widget-notes-bar" aria-hidden="true" />
          <div className="widget-body">
            <span className="widget-eyebrow widget-eyebrow--notes">Notes</span>
            <h2 className="widget-play-title">New note</h2>
            <span className="widget-footer-hint">Start writing</span>
          </div>
        </Link>
        <PhotoBoothWidget />
        <NeuralLabWidget />
        <ArcadeWidget />
      </div>
      <nav className="home-shortcuts" aria-label="Play shortcuts">
        {playTiles.map((tile) => (
          <ShortcutTile key={tile.id} tile={tile} page="play" />
        ))}
      </nav>
    </div>
  );
}
