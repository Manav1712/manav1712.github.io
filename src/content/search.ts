import { apps, shortcuts } from "./apps";
import { documents } from "./documents";
import { profile } from "./profile";
import type { SearchItem } from "./types";

export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

const APP_ALIASES: Record<string, readonly string[]> = {
  files: ["files", "projects", "work"],
  notes: ["notes", "note", "new note", "draft", "drafts"],
  calculator: ["calculator", "calc", "math", "percentage"],
  contacts: ["contacts", "contact"],
  photos: ["photos"],
};

function buildSearchItems(): readonly SearchItem[] {
  const items: SearchItem[] = [];

  for (const app of apps) {
    if (app.external) {
      continue;
    }
    items.push({
      id: `app:${app.id}`,
      type: "app",
      title: app.label,
      aliases: APP_ALIASES[app.id] ?? [app.id, app.label.toLowerCase()],
      summary: app.description,
      route: app.route,
      featuredOrder: 100 + (app.dockOrder ?? 50),
    });
  }

  for (const shortcut of shortcuts) {
    if (shortcut.external) {
      continue;
    }
    const aliases =
      shortcut.id === "resume"
        ? ["resume", "cv", "résumé"]
        : [shortcut.id, shortcut.label.toLowerCase()];
    items.push({
      id: `shortcut:${shortcut.id}`,
      type: "shortcut",
      title: shortcut.label,
      aliases,
      summary: shortcut.description,
      route: shortcut.route,
      featuredOrder: shortcut.id === "resume" ? 0 : 50,
    });
  }

  items.push({
    id: "contact:card",
    type: "contact",
    title: "Contact",
    aliases: ["email", "mail", "contact", profile.email],
    summary: `Email, GitHub, LinkedIn, and résumé for ${profile.name}.`,
    route: "/contact/",
    featuredOrder: 6,
  });

  items.push({
    id: "photo:album",
    type: "photo",
    title: "Photos",
    aliases: ["photos", "album", "outside work"],
    summary: "Outside work — curated personal photography and stories.",
    route: "/photos/",
    featuredOrder: 90,
  });

  for (const doc of documents) {
    items.push({
      id: `${doc.kind}:${doc.id}`,
      type: doc.kind,
      title: doc.title,
      aliases: doc.aliases,
      summary: doc.summary,
      route: doc.canonicalPath,
      featuredOrder: doc.featuredOrder,
    });
  }

  return items;
}

export const searchItems: readonly SearchItem[] = buildSearchItems();

export const defaultSearchSuggestions: readonly SearchItem[] = [
  searchItems.find((item) => item.id === "app:notes")!,
  searchItems.find((item) => item.id === "app:calculator")!,
  searchItems.find((item) => item.id === "app:files")!,
  searchItems.find((item) => item.id === "shortcut:resume")!,
  searchItems.find((item) => item.id === "contact:card")!,
];

type RankedHit = {
  readonly item: SearchItem;
  readonly rank: number;
};

function compareHits(a: RankedHit, b: RankedHit): number {
  if (a.rank !== b.rank) {
    return a.rank - b.rank;
  }
  const aOrder = a.item.featuredOrder ?? Number.POSITIVE_INFINITY;
  const bOrder = b.item.featuredOrder ?? Number.POSITIVE_INFINITY;
  if (aOrder !== bOrder) {
    return aOrder - bOrder;
  }
  return a.item.title.localeCompare(b.item.title);
}

export function rankSearchItems(query: string): readonly SearchItem[] {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) {
    return defaultSearchSuggestions;
  }

  const queryWords = normalizedQuery.split(" ").filter(Boolean);
  const hits: RankedHit[] = [];
  const seenRoutes = new Set<string>();

  for (const item of searchItems) {
    const title = normalizeSearchText(item.title);
    const aliases = item.aliases.map(normalizeSearchText);
    const summary = normalizeSearchText(item.summary);

    let rank: number | null = null;

    if (title === normalizedQuery || aliases.includes(normalizedQuery)) {
      rank = 1;
    } else if (title.startsWith(normalizedQuery)) {
      rank = 2;
    } else if (
      queryWords.every(
        (word) => title.includes(word) || aliases.some((alias) => alias.includes(word)),
      )
    ) {
      rank = 3;
    } else if (summary.includes(normalizedQuery) || queryWords.every((word) => summary.includes(word))) {
      rank = 4;
    }

    if (rank === null) {
      continue;
    }

    // Prefer the first hit for a given canonical route so duplicate entries
    // for the same destination do not appear twice.
    if (seenRoutes.has(item.route)) {
      const existingIndex = hits.findIndex((hit) => hit.item.route === item.route);
      if (existingIndex >= 0 && rank < hits[existingIndex].rank) {
        hits[existingIndex] = { item, rank };
      }
      continue;
    }

    seenRoutes.add(item.route);
    hits.push({ item, rank });
  }

  return hits.sort(compareHits).map((hit) => hit.item);
}
