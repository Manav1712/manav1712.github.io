import { apps, shortcuts } from "./apps";
import { books } from "./books";
import { documents } from "./documents";
import { profile } from "./profile";
import type { BookRecord, SearchGroup, SearchItem } from "./types";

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
  "photo-booth": ["photo booth", "camera", "strip", "photos"],
  "neural-lab": ["neural lab", "neural network", "neural", "train"],
  arcade: ["arcade", "game", "platformer", "ridge run"],
  books: ["books", "book", "shelf", "reading", "essays", "papers"],
};

const DOCUMENT_ICONS = {
  project: "/assets/icons/files.png",
  note: "/assets/icons/notes.png",
} as const;

function bookSearchAliases(book: BookRecord): string[] {
  const aliases = new Set<string>([book.author, book.slug]);
  for (const part of book.author.split(/\s+/).filter(Boolean)) {
    aliases.add(part);
  }
  for (const alias of book.aliases) {
    if (alias.trim()) {
      aliases.add(alias);
    }
  }
  if (book.series?.trim()) {
    aliases.add(book.series);
    if (typeof book.volume === "number" && Number.isFinite(book.volume)) {
      aliases.add(`${book.series} ${book.volume}`);
      aliases.add(`${book.series} vol ${book.volume}`);
      aliases.add(`${book.series} vol. ${book.volume}`);
      aliases.add(`vol ${book.volume}`);
      aliases.add(`volume ${book.volume}`);
    }
  } else if (typeof book.volume === "number" && Number.isFinite(book.volume)) {
    aliases.add(String(book.volume));
    aliases.add(`vol ${book.volume}`);
    aliases.add(`volume ${book.volume}`);
  }
  return [...aliases];
}

function searchGroupFor(type: SearchItem["type"]): SearchGroup {
  if (type === "book") {
    return "books";
  }
  if (type === "project" || type === "note") {
    return "documents";
  }
  return "apps";
}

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
      iconSrc: app.iconSrc,
      group: "apps",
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
      iconSrc: shortcut.iconSrc,
      group: "apps",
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
    iconSrc: "/assets/icons/contacts.png",
    group: "apps",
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
      iconSrc: DOCUMENT_ICONS[doc.kind],
      group: "documents",
    });
  }

  for (const book of books) {
    items.push({
      id: `book:${book.id}`,
      type: "book",
      title: book.title,
      aliases: bookSearchAliases(book),
      summary: `${book.title} by ${book.author}.`,
      route: book.canonicalPath,
      featuredOrder: book.featuredOnHome ? 30 : 40,
      iconSrc: "/assets/icons/books.png",
      group: "books",
      detail: book.author,
    });
  }

  return items;
}

export const searchItems: readonly SearchItem[] = buildSearchItems();

export const defaultSearchSuggestions: readonly SearchItem[] = [
  searchItems.find((item) => item.id === "app:files")!,
  searchItems.find((item) => item.id === "app:notes")!,
  searchItems.find((item) => item.id === "app:books")!,
  searchItems.find((item) => item.id === "app:contacts")!,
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

function itemMatchesWord(
  word: string,
  title: string,
  aliases: readonly string[],
  detail: string,
): boolean {
  return (
    title.includes(word) ||
    detail.includes(word) ||
    aliases.some((alias) => alias.includes(word))
  );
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
    const detail = normalizeSearchText(item.detail ?? "");

    let rank: number | null = null;

    if (title === normalizedQuery || aliases.includes(normalizedQuery)) {
      rank = 1;
    } else if (title.startsWith(normalizedQuery) || detail.startsWith(normalizedQuery)) {
      rank = 2;
    } else if (
      queryWords.every((word) => itemMatchesWord(word, title, aliases, detail))
    ) {
      rank = 3;
    } else if (
      summary.includes(normalizedQuery) ||
      queryWords.every((word) => summary.includes(word))
    ) {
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

export function groupSearchItems(
  items: readonly SearchItem[],
): ReadonlyArray<{ group: SearchGroup; label: string; items: readonly SearchItem[] }> {
  const labels: Record<SearchGroup, string> = {
    apps: "Apps",
    documents: "Documents",
    books: "Books",
  };
  const order: readonly SearchGroup[] = ["apps", "documents", "books"];
  const buckets: Record<SearchGroup, SearchItem[]> = {
    apps: [],
    documents: [],
    books: [],
  };

  for (const item of items) {
    buckets[item.group ?? searchGroupFor(item.type)].push(item);
  }

  return order
    .filter((group) => buckets[group].length > 0)
    .map((group) => ({
      group,
      label: labels[group],
      items: buckets[group],
    }));
}
