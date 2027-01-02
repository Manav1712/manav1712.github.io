import Image from "next/image";
import Link from "next/link";
import { getAppById } from "@/content/apps";
import { profile } from "@/content/profile";
import type { HomePageId } from "./ShellContext";

type HomeTile = {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly iconSrc: string;
  readonly external?: boolean;
};

function requireAppTile(
  id: string,
  label?: string,
): HomeTile {
  const app = getAppById(id);
  if (!app) {
    throw new Error(`Home grid is missing app "${id}"`);
  }
  return {
    id: app.id,
    label: label ?? app.label,
    href: app.route,
    iconSrc: app.iconSrc,
    external: app.external,
  };
}

const pageOneTiles: readonly HomeTile[] = [
  requireAppTile("files"),
  requireAppTile("notes"),
  requireAppTile("books"),
  requireAppTile("contacts", "Contact"),
  {
    id: "resume",
    label: "Résumé",
    href: profile.resumePagePath,
    iconSrc: "/assets/icons/resume.png",
  },
  requireAppTile("github"),
];

const pageTwoTiles: readonly HomeTile[] = [
  requireAppTile("calculator"),
  requireAppTile("neural-lab"),
  requireAppTile("photo-booth"),
  requireAppTile("arcade"),
];

function ShortcutTile({
  tile,
  page,
}: {
  tile: HomeTile;
  page: HomePageId;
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
          draggable={false}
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
        draggable={false}
        data-launch-id={`grid-${page}-${tile.id}`}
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
      draggable={false}
      data-launch-id={`grid-${page}-${tile.id}`}
      data-home-page={page}
    >
      {content}
    </Link>
  );
}

function HomeAppGrid({
  page,
  tiles,
  label,
}: {
  page: HomePageId;
  tiles: readonly HomeTile[];
  label: string;
}) {
  return (
    <nav className="home-shortcuts" aria-label={label} data-home-grid={page}>
      {tiles.map((tile) => (
        <ShortcutTile key={tile.id} tile={tile} page={page} />
      ))}
    </nav>
  );
}

export function HomePageOne() {
  return <HomeAppGrid page="1" tiles={pageOneTiles} label="Apps, page 1" />;
}

export function HomePageTwo() {
  return <HomeAppGrid page="2" tiles={pageTwoTiles} label="Apps, page 2" />;
}
