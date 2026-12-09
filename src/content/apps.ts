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
    description: "Featured engineering work, case studies, and technical artifacts.",
  },
  {
    id: "notes",
    label: "Notes",
    icon: "notes",
    iconSrc: "/assets/icons/notes.png",
    route: "/notes/",
    dockOrder: 2,
    description: "Engineering notes and architectural decisions.",
  },
  {
    id: "photos",
    label: "Photos",
    icon: "photos",
    iconSrc: "/assets/icons/photos.png",
    route: "/photos/",
    dockOrder: 3,
    description: "Outside work — curated personal photography and stories.",
  },
  {
    id: "contacts",
    label: "Contacts",
    icon: "contacts",
    iconSrc: "/assets/icons/contacts.png",
    route: "/contact/",
    dockOrder: 4,
    description: "Direct email, résumé, and public profiles.",
  },
];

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
