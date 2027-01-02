import { profile } from "./profile";
import type { AppRecord, ShortcutRecord } from "./types";

export const apps: readonly AppRecord[] = [
  {
    id: "files",
    label: "Files",
    icon: "files",
    iconSrc: "/assets/icons/files.png",
    route: "/projects/",
    dockOrder: 1,
    description: "Public work, research, and technical documents.",
  },
  {
    id: "notes",
    label: "Notes",
    icon: "notes",
    iconSrc: "/assets/icons/notes.png",
    route: "/notes/",
    dockOrder: 2,
    description: "Published notes and local drafts saved on this device.",
  },
  {
    id: "calculator",
    label: "Calculator",
    icon: "calculator",
    iconSrc: "/assets/icons/calculator.png",
    route: "/calculator/",
    description: "Interactive calculator with keyboard and percentage support.",
  },
  {
    id: "photo-booth",
    label: "Photo Booth",
    icon: "photos",
    iconSrc: "/assets/icons/photos.png",
    route: "/photo-booth/",
    description: "Take a single photo or a timed three-shot strip on this device.",
  },
  {
    id: "neural-lab",
    label: "Neural Lab",
    icon: "neural-lab",
    iconSrc: "/assets/icons/neural-lab.png",
    route: "/neural-lab/",
    description:
      "Train a linear classifier or a small hidden-layer network on labeled 2D points.",
  },
  {
    id: "arcade",
    label: "Arcade",
    icon: "arcade",
    iconSrc: "/assets/icons/arcade.png",
    route: "/arcade/",
    description: "Play Ridge Run, a short original platformer, on this device.",
  },
  {
    id: "books",
    label: "Books",
    icon: "books",
    iconSrc: "/assets/icons/books.png",
    route: "/books/",
    description: "Personal shelf of books, essays, and papers.",
  },
  {
    id: "contacts",
    label: "Contacts",
    icon: "contacts",
    iconSrc: "/assets/icons/contacts.png",
    route: "/contact/",
    dockOrder: 3,
    description: "Direct email, résumé, and public profiles.",
  },
  {
    id: "github",
    label: "GitHub",
    icon: "github",
    iconSrc: "/assets/icons/github.png",
    route: profile.githubUrl,
    dockOrder: 4,
    external: true,
    description: "Public repositories and open-source contributions.",
  },
];

export const dockApps: readonly AppRecord[] = apps
  .filter((app) => app.dockOrder !== undefined)
  .slice()
  .sort((a, b) => (a.dockOrder ?? 0) - (b.dockOrder ?? 0));

export function getAppById(id: string): AppRecord | undefined {
  return apps.find((app) => app.id === id);
}

export const shortcuts: readonly ShortcutRecord[] = [
  {
    id: "resume",
    label: "Résumé",
    iconSrc: "/assets/icons/resume.png",
    route: profile.resumePagePath,
    external: false,
    description: "View résumé summary and download the PDF.",
  },
  {
    id: "github",
    label: "GitHub",
    iconSrc: "/assets/icons/github.png",
    route: profile.githubUrl,
    external: true,
    description: "Public repositories and open-source contributions.",
  },
];
