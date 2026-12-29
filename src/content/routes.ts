import { notFound } from "next/navigation";
import { books } from "./books";
import { documents } from "./documents";
import { legacyPages } from "./legacy";
import { profile } from "./profile";
import type { BookRecord, DocumentRecord, RouteRecord } from "./types";

export function normalizePathname(pathname: string): string {
  const trimmed = pathname.trim();
  if (!trimmed || trimmed === "/") {
    return "/";
  }
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

export const photoBoothRoute: RouteRecord = {
  kind: "photo-booth",
  canonicalPath: "/photo-booth/",
  title: "Photo Booth",
  description: "Take a single photo or a timed three-shot strip on this device.",
  parentPath: "/",
  parentLabel: "Home",
};

export const neuralLabRoute: RouteRecord = {
  kind: "neural-lab",
  canonicalPath: "/neural-lab/",
  title: "Neural Lab",
  description:
    "Train a linear classifier or a small hidden-layer network on labeled 2D points.",
  parentPath: "/",
  parentLabel: "Home",
};

export const arcadeRoute: RouteRecord = {
  kind: "arcade",
  canonicalPath: "/arcade/",
  title: "Arcade",
  description: "Play Ridge Run, a short original platformer, on this device.",
  parentPath: "/",
  parentLabel: "Home",
};

const staticRoutes: readonly RouteRecord[] = [
  {
    kind: "files-index",
    canonicalPath: "/projects/",
    title: "Files",
    description: "Public work, research, and technical documents.",
    parentPath: "/",
    parentLabel: "Home",
  },
  {
    kind: "notes-index",
    canonicalPath: "/notes/",
    title: "Notes",
    description: "Published notes and local drafts saved on this device.",
    parentPath: "/",
    parentLabel: "Home",
  },
  {
    kind: "calculator",
    canonicalPath: "/calculator/",
    title: "Calculator",
    description: "Interactive calculator with keyboard and percentage support.",
    parentPath: "/",
    parentLabel: "Home",
  },
  photoBoothRoute,
  neuralLabRoute,
  arcadeRoute,
  {
    kind: "books-index",
    canonicalPath: "/books/",
    title: "Books",
    description: "Personal shelf of books, essays, and papers.",
    parentPath: "/",
    parentLabel: "Home",
  },
  {
    kind: "contact",
    canonicalPath: "/contact/",
    title: "Contact",
    description: `Contact details and public links for ${profile.name}.`,
    parentPath: "/",
    parentLabel: "Home",
  },
  {
    kind: "cv",
    canonicalPath: "/cv/",
    title: "Résumé",
    description: `Résumé and PDF download for ${profile.name}.`,
    parentPath: "/",
    parentLabel: "Home",
  },
  {
    kind: "overview",
    canonicalPath: "/overview/",
    title: "Text view",
    description: `Plain-text directory of ${profile.name}'s portfolio, work, notes, résumé, and contact details.`,
    parentPath: "/",
    parentLabel: "Home",
  },
];

const bookRoutes: readonly RouteRecord[] = books.map((book) => ({
  kind: "book",
  canonicalPath: book.canonicalPath,
  title: book.title,
  description: `${book.title} by ${book.author}.`,
  parentPath: "/books/",
  parentLabel: "Books",
  book,
}));

const documentRoutes: readonly RouteRecord[] = documents.map((document) => ({
  kind: "document",
  canonicalPath: document.canonicalPath,
  title: document.title,
  description: document.summary,
  parentPath: document.parentPath,
  parentLabel: document.parentLabel,
  document,
}));

const legacyRoutes: readonly RouteRecord[] = legacyPages.map((legacy) => ({
  kind: "legacy",
  canonicalPath: legacy.canonicalPath,
  title: legacy.title,
  description: legacy.description,
  parentPath: legacy.parentPath,
  parentLabel: legacy.parentLabel,
  legacy,
}));

export const allRoutes: readonly RouteRecord[] = [
  ...staticRoutes,
  ...bookRoutes,
  ...documentRoutes,
  ...legacyRoutes,
];

const routeMap = new Map<string, RouteRecord>(
  allRoutes.map((route) => [route.canonicalPath, route]),
);

const documentMap = new Map<string, DocumentRecord>(
  documents.map((doc) => [doc.id, doc]),
);

const bookMap = new Map<string, BookRecord>(books.map((book) => [book.id, book]));

export const allPagePaths: readonly string[] = allRoutes.map(
  (route) => route.canonicalPath,
);

/** Routes with their own `page.tsx`, omitted from the catch-all export. */
export const dedicatedPagePaths = new Set<string>([
  photoBoothRoute.canonicalPath,
  neuralLabRoute.canonicalPath,
  arcadeRoute.canonicalPath,
]);

export function getDocumentsByKind(
  kind: DocumentRecord["kind"],
): readonly DocumentRecord[] {
  return documents.filter((doc) => doc.kind === kind);
}

export function getDocumentById(id: string): DocumentRecord | undefined {
  return documentMap.get(id);
}

export function getBookById(id: string): BookRecord | undefined {
  return bookMap.get(id);
}

export function getRelatedDocuments(
  document: DocumentRecord,
): readonly DocumentRecord[] {
  return document.relatedIds
    .map((id) => documentMap.get(id))
    .filter((doc): doc is DocumentRecord => doc !== undefined);
}

export function lookupRoute(pathname: string): RouteRecord {
  const normalized = normalizePathname(pathname);
  const record = routeMap.get(normalized);
  if (!record) {
    notFound();
  }
  return record;
}

export function hasRoute(pathname: string): boolean {
  return routeMap.has(normalizePathname(pathname));
}
