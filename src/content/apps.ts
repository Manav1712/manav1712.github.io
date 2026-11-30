import { profile } from "./profile";
import type { AppRecord, ShortcutRecord } from "./types";

export const apps: readonly AppRecord[] = [
  {
    id: "files",
    label: "Files",
    icon: "files",
    route: "/projects/",
    dockOrder: 1,
    description: "Featured engineering work, case studies, and technical artifacts.",
  },
  {
    id: "notes",
    label: "Notes",
    icon: "notes",
    route: "/notes/",
    dockOrder: 2,
    description: "Engineering notes and architectural decisions.",
  },
  {
    id: "contacts",
    label: "Contacts",
    icon: "contacts",
    route: "/contact/",
    dockOrder: 4,
    description: "Direct email, résumé, and public profiles.",
  },
];

export const shortcuts: readonly ShortcutRecord[] = [
  {
    id: "resume",
    label: "Résumé",
    route: profile.resumePagePath,
    external: false,
    description: "View résumé summary and download the PDF.",
  },
  {
    id: "github",
    label: "GitHub",
    route: profile.githubUrl,
    external: true,
    description: "Public repositories and open-source contributions.",
  },
];
