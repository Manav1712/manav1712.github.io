import fs from "node:fs";
import path from "node:path";
import { apps, shortcuts } from "./apps";
import { documents } from "./documents";
import { isFileFolderId, isNoteFolderId } from "./folders";
import { profile } from "./profile";
import { allRoutes, getDocumentById, hasRoute } from "./routes";
import { normalizeSearchText, rankSearchItems, searchItems } from "./search";

const REQUIRED_WALLPAPERS = [
  "/assets/wallpaper-landscape.webp",
  "/assets/wallpaper-portrait.webp",
] as const;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function assertPublicFileExists(publicPath: string, label: string): void {
  const fullPath = path.join(process.cwd(), "public", publicPath.replace(/^\/+/, ""));
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing required ${label} at ${fullPath}`);
  }
}

export function validateContentManifest(): void {
  const seenPaths = new Set<string>();

  for (const route of allRoutes) {
    if (!route.canonicalPath.startsWith("/") || !route.canonicalPath.endsWith("/")) {
      throw new Error(`Route path must start and end with "/": ${route.canonicalPath}`);
    }
    if (route.canonicalPath === "/") {
      throw new Error('Catch-all routes must not include "/"');
    }
    if (route.canonicalPath === profile.resumePdfPath) {
      throw new Error("Catch-all routes must not collide with static resume PDF");
    }
    if (seenPaths.has(route.canonicalPath)) {
      throw new Error(`Duplicate canonical route path: ${route.canonicalPath}`);
    }
    seenPaths.add(route.canonicalPath);

    if (!route.title.trim() || !route.description.trim()) {
      throw new Error(`Route missing title or description: ${route.canonicalPath}`);
    }
    if (route.parentPath !== "/" && !hasRoute(route.parentPath)) {
      throw new Error(
        `Route ${route.canonicalPath} references missing parentPath: ${route.parentPath}`,
      );
    }
  }

  const seenDockOrders = new Set<number>();
  for (const app of apps) {
    if (app.external) {
      if (!app.route.startsWith("https://")) {
        throw new Error(`External app "${app.id}" must use an https:// URL`);
      }
    } else if (!hasRoute(app.route)) {
      throw new Error(`App "${app.id}" points to unregistered route: ${app.route}`);
    }
    if (app.dockOrder !== undefined) {
      if (seenDockOrders.has(app.dockOrder)) {
        throw new Error(`Duplicate dockOrder "${app.dockOrder}" on app "${app.id}"`);
      }
      seenDockOrders.add(app.dockOrder);
    }
    assertPublicFileExists(app.iconSrc, `app icon for "${app.id}"`);
  }

  for (const shortcut of shortcuts) {
    if (!shortcut.external && !hasRoute(shortcut.route)) {
      throw new Error(
        `Shortcut "${shortcut.id}" points to unregistered route: ${shortcut.route}`,
      );
    }
    assertPublicFileExists(shortcut.iconSrc, `shortcut icon for "${shortcut.id}"`);
  }

  for (const wallpaperPath of REQUIRED_WALLPAPERS) {
    assertPublicFileExists(wallpaperPath, "wallpaper asset");
  }

  const seenIds = new Set<string>();
  for (const doc of documents) {
    if (seenIds.has(doc.id)) {
      throw new Error(`Duplicate document id: ${doc.id}`);
    }
    seenIds.add(doc.id);

    for (const relatedId of doc.relatedIds) {
      if (relatedId === doc.id) {
        throw new Error(`Document "${doc.id}" cannot reference itself in relatedIds`);
      }
      if (!getDocumentById(relatedId)) {
        throw new Error(
          `Document "${doc.id}" references missing relatedId: "${relatedId}"`,
        );
      }
    }

    if (doc.kind === "project" && !isFileFolderId(doc.folder)) {
      throw new Error(`Project "${doc.id}" must name a known folder`);
    }

    if (doc.kind !== "project" && doc.folder) {
      throw new Error(`Document "${doc.id}" cannot belong to a Files folder`);
    }

    if (doc.kind === "note") {
      if (!isNoteFolderId(doc.noteFolder)) {
        throw new Error(`Note "${doc.id}" must name a known noteFolder`);
      }
      if (!doc.publishedAt || !ISO_DATE.test(doc.publishedAt)) {
        throw new Error(`Note "${doc.id}" must set publishedAt as YYYY-MM-DD`);
      }
      if (!doc.displayDate?.trim()) {
        throw new Error(`Note "${doc.id}" must set a displayDate`);
      }
    }

    if (doc.kind === "project" && doc.noteFolder) {
      throw new Error(`Project "${doc.id}" cannot belong to a Notes folder`);
    }

    if (doc.decisionLead) {
      const fields = ["role", "constraint", "decision", "outcome"] as const;
      for (const field of fields) {
        if (!doc.decisionLead[field].trim()) {
          throw new Error(`Document "${doc.id}" decision lead is missing ${field}`);
        }
      }
    }

    if (doc.externalLinks) {
      for (const link of doc.externalLinks) {
        if (!link.label.trim()) {
          throw new Error(`Document "${doc.id}" has an external link with an empty label`);
        }
        if (!link.href.startsWith("https://")) {
          throw new Error(
            `Document "${doc.id}" external link "${link.label}" must use an https:// URL`,
          );
        }
      }
    }
  }

  const princeton = documents.find((doc) => doc.id === "princeton");
  if (!princeton || princeton.folder !== "research") {
    throw new Error('Document "princeton" must exist in the research folder');
  }

  const startHere = documents.find((doc) => doc.id === "start-here");
  if (!startHere?.pinned) {
    throw new Error('Document "start-here" must be pinned');
  }

  validateSearchIndex();

  const resumeFile = path.join(
    process.cwd(),
    "public",
    profile.resumePdfPath.replace(/^\/+/, ""),
  );
  if (!fs.existsSync(resumeFile)) {
    throw new Error(`Missing required résumé PDF at ${resumeFile}`);
  }
}

function validateSearchIndex(): void {
  const seenIds = new Set<string>();
  for (const item of searchItems) {
    if (seenIds.has(item.id)) {
      throw new Error(`Duplicate search item id: ${item.id}`);
    }
    seenIds.add(item.id);

    if (!item.title.trim() || !item.summary.trim() || !item.route.trim()) {
      throw new Error(`Search item "${item.id}" is missing title, summary, or route`);
    }

    if (item.route.startsWith("/") && !item.route.startsWith("http") && !hasRoute(item.route)) {
      throw new Error(`Search item "${item.id}" points to missing route: ${item.route}`);
    }
  }

  const requiredAliases = [
    "calculator",
    "notes",
    "new note",
    "files",
    "resume",
    "cv",
    "princeton",
    "music",
    "email",
  ];
  const allAliases = new Set(
    searchItems.flatMap((item) =>
      [item.title, ...item.aliases].map((value) => normalizeSearchText(value)),
    ),
  );
  for (const alias of requiredAliases) {
    if (!allAliases.has(normalizeSearchText(alias))) {
      throw new Error(`Search index is missing required alias "${alias}"`);
    }
  }

  const expectations: Array<{
    query: string;
    expectedRoute?: string;
    expectedTitleIncludes?: string;
    empty?: boolean;
  }> = [
    { query: "calculator", expectedRoute: "/calculator/", expectedTitleIncludes: "calculator" },
    { query: "notes", expectedRoute: "/notes/", expectedTitleIncludes: "notes" },
    { query: "new note", expectedRoute: "/notes/" },
    { query: "files", expectedRoute: "/projects/", expectedTitleIncludes: "files" },
    { query: "cv", expectedRoute: "/cv/", expectedTitleIncludes: "résumé" },
    { query: "princeton", expectedRoute: "/projects/princeton/" },
    { query: "music", expectedRoute: "/notes/custom-spotify-wrapped/" },
    { query: "email", expectedRoute: "/contact/" },
    { query: "zzzz", empty: true },
  ];

  for (const expectation of expectations) {
    const ranked = rankSearchItems(expectation.query);
    if (expectation.empty) {
      if (ranked.length !== 0) {
        throw new Error(
          `Search query "${expectation.query}" must return an empty result set`,
        );
      }
      continue;
    }

    if (ranked.length === 0) {
      throw new Error(`Search query "${expectation.query}" returned no results`);
    }

    if (expectation.expectedRoute && ranked[0].route !== expectation.expectedRoute) {
      throw new Error(
        `Search query "${expectation.query}" expected top route ${expectation.expectedRoute}, got ${ranked[0].route}`,
      );
    }

    if (
      expectation.expectedTitleIncludes &&
      !normalizeSearchText(ranked[0].title).includes(
        normalizeSearchText(expectation.expectedTitleIncludes),
      )
    ) {
      throw new Error(
        `Search query "${expectation.query}" top title "${ranked[0].title}" does not include "${expectation.expectedTitleIncludes}"`,
      );
    }
  }

  const accented = rankSearchItems("  résumé  ");
  if (accented[0]?.route !== "/cv/") {
    throw new Error('Diacritic normalization failed for query "  résumé  "');
  }
}
