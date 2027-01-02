import fs from "node:fs";
import path from "node:path";
import { apps, shortcuts } from "./apps";
import { books, getFeaturedBook } from "./books";
import { documents } from "./documents";
import { isFileFolderId, isNoteFolderId } from "./folders";
import { legacyPages } from "./legacy";
import { profile } from "./profile";
import { allRoutes, getDocumentById, hasRoute } from "./routes";
import { normalizeSearchText, rankSearchItems, searchItems } from "./search";
import type { BookKind } from "./types";

const REQUIRED_WALLPAPERS = [
  "/assets/wallpaper-landscape.webp",
  "/assets/wallpaper-portrait.webp",
] as const;

const HIDDEN_UNFINISHED_ROUTES = new Set<string>(["/photos/"]);
const LOREM_IPSUM_PATTERN = /\blorem\s+ipsum\b/i;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const BOOK_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const BOOK_KINDS = new Set<BookKind>(["book", "essay", "paper"]);

function assertNoLoremIpsum(value: string, context: string): void {
  if (LOREM_IPSUM_PATTERN.test(value)) {
    throw new Error(`Placeholder Lorem ipsum copy is forbidden in ${context}`);
  }
}

function assertPublicFileExists(publicPath: string, label: string): void {
  const fullPath = path.join(process.cwd(), "public", publicPath.replace(/^\/+/, ""));
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing required ${label} at ${fullPath}`);
  }
}

export function validateContentManifest(): void {
  const seenPaths = new Set<string>();
  const seenTitles = new Set<string>();

  for (const route of allRoutes) {
    if (!route.canonicalPath.startsWith("/") || !route.canonicalPath.endsWith("/")) {
      throw new Error(`Route path must start and end with "/": ${route.canonicalPath}`);
    }
    if (route.canonicalPath === "/") {
      throw new Error('Catch-all routes must not include "/"');
    }
    if (HIDDEN_UNFINISHED_ROUTES.has(route.canonicalPath)) {
      throw new Error(`Unfinished route must stay hidden before its release: ${route.canonicalPath}`);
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
    const normalizedTitle = route.title.trim().toLowerCase();
    if (seenTitles.has(normalizedTitle)) {
      throw new Error(`Duplicate route title "${route.title}" on ${route.canonicalPath}`);
    }
    seenTitles.add(normalizedTitle);
    assertNoLoremIpsum(route.title, `route title ${route.canonicalPath}`);
    assertNoLoremIpsum(route.description, `route description ${route.canonicalPath}`);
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

    assertNoLoremIpsum(doc.title, `document "${doc.id}" title`);
    assertNoLoremIpsum(doc.summary, `document "${doc.id}" summary`);
    for (const section of doc.sections) {
      assertNoLoremIpsum(section.heading, `document "${doc.id}" section heading`);
      for (const paragraph of section.paragraphs) {
        assertNoLoremIpsum(paragraph, `document "${doc.id}" section "${section.heading}"`);
      }
    }
  }

  validateLegacyPages();
  validateBooks();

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

function validateBooks(): void {
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();
  const featured = books.filter((book) => book.featuredOnHome);

  if (featured.length > 1) {
    throw new Error("Books shelf cannot mark more than one Home-featured item");
  }

  if (books.length === 0 && featured.length !== 0) {
    throw new Error("Empty Books shelf cannot mark a Home-featured item");
  }

  if (books.length > 0 && books.length !== 34) {
    throw new Error(`Books shelf must contain the 34 supplied titles, found ${books.length}`);
  }

  for (const book of books) {
    if (!book.id.trim()) {
      throw new Error("Book record is missing an id");
    }
    if (seenIds.has(book.id)) {
      throw new Error(`Duplicate book id: ${book.id}`);
    }
    seenIds.add(book.id);

    if (!BOOK_SLUG.test(book.slug)) {
      throw new Error(`Book "${book.id}" slug must be lowercase kebab-case`);
    }
    if (seenSlugs.has(book.slug)) {
      throw new Error(`Duplicate book slug: ${book.slug}`);
    }
    seenSlugs.add(book.slug);

    if (!BOOK_KINDS.has(book.kind)) {
      throw new Error(`Book "${book.id}" kind must be book, essay, or paper`);
    }
    if (!book.title.trim() || !book.author.trim()) {
      throw new Error(`Book "${book.id}" must have a non-empty title and author`);
    }
    if (!Array.isArray(book.aliases) || book.aliases.length === 0) {
      throw new Error(`Book "${book.id}" must include search aliases`);
    }
    for (const alias of book.aliases) {
      if (!alias.trim()) {
        throw new Error(`Book "${book.id}" has an empty alias`);
      }
      assertNoLoremIpsum(alias, `book "${book.id}" alias`);
    }
    if (book.series !== undefined && !book.series.trim()) {
      throw new Error(`Book "${book.id}" series must be omitted or non-empty`);
    }
    if (book.volume !== undefined) {
      if (!Number.isInteger(book.volume) || book.volume < 1) {
        throw new Error(`Book "${book.id}" volume must be a positive integer`);
      }
      if (!book.series) {
        throw new Error(`Book "${book.id}" volume requires a series`);
      }
    }
    if (book.sourceUrl || book.sourceLabel) {
      if (!book.sourceLabel?.trim()) {
        throw new Error(`Book "${book.id}" must have a source label`);
      }
      if (!book.sourceUrl?.startsWith("https://")) {
        throw new Error(`Book "${book.id}" source URL must use https://`);
      }
      assertNoLoremIpsum(book.sourceLabel, `book "${book.id}" source label`);
    }
    if (book.coverSrc) {
      if (!book.coverSrc.startsWith("/assets/books/")) {
        throw new Error(`Book "${book.id}" cover must be a local /assets/books/ file`);
      }
      if (!book.coverUsage?.trim()) {
        throw new Error(`Book "${book.id}" cover is missing a usage basis`);
      }
      assertPublicFileExists(book.coverSrc, `book cover for "${book.id}"`);
      assertNoLoremIpsum(book.coverUsage, `book "${book.id}" cover usage`);
    }
    if (book.canonicalPath !== `/books/${book.slug}/`) {
      throw new Error(
        `Book "${book.id}" canonicalPath must be /books/${book.slug}/`,
      );
    }
    if (!hasRoute(book.canonicalPath)) {
      throw new Error(`Book "${book.id}" is missing route ${book.canonicalPath}`);
    }

    assertNoLoremIpsum(book.title, `book "${book.id}" title`);
    assertNoLoremIpsum(book.author, `book "${book.id}" author`);
    if (book.note) {
      if (!book.note.trim()) {
        throw new Error(`Book "${book.id}" note must be omitted or non-empty`);
      }
      assertNoLoremIpsum(book.note, `book "${book.id}" note`);
    }
  }

  if (books.length === 34) {
    const requiredAliases: Array<{ id: string; alias: string }> = [
      { id: "the-metamorphosis", alias: "Metamorphosis" },
      { id: "the-story-of-my-experiments-with-truth", alias: "My Experiments with Truth" },
      { id: "in-search-of-schrodingers-cat", alias: "Schrodinger" },
      { id: "one-hundred-years-of-solitude", alias: "Garcia Marquez" },
      {
        id: "the-seven-deaths-of-evelyn-hardcastle",
        alias: "The 7 1/2 Deaths of Evelyn Hardcastle",
      },
    ];
    for (const required of requiredAliases) {
      const book = books.find((entry) => entry.id === required.id);
      if (!book?.aliases.includes(required.alias)) {
        throw new Error(
          `Book "${required.id}" is missing required alias "${required.alias}"`,
        );
      }
    }

    const kafka = books.find((book) => book.id === "the-metamorphosis");
    const ovid = books.find((book) => book.id === "metamorphoses");
    if (!kafka || !ovid || kafka.author !== "Franz Kafka" || ovid.author !== "Ovid") {
      throw new Error("Kafka and Ovid must remain separate shelf records");
    }

    const manga = books.filter((book) => book.series && book.volume);
    if (manga.length !== 8) {
      throw new Error("Books shelf must include eight separate manga volume records");
    }
  }
}

function validateLegacyPages(): void {
  const seenIds = new Set<string>();

  for (const page of legacyPages) {
    if (seenIds.has(page.id)) {
      throw new Error(`Duplicate legacy page id: ${page.id}`);
    }
    seenIds.add(page.id);

    assertNoLoremIpsum(page.intro, `legacy page "${page.id}" intro`);

    if (page.canonicalTarget) {
      if (page.canonicalTarget === page.canonicalPath) {
        throw new Error(
          `Legacy page "${page.id}" canonicalTarget must differ from canonicalPath`,
        );
      }
      if (!hasRoute(page.canonicalTarget)) {
        throw new Error(
          `Legacy page "${page.id}" canonicalTarget points to missing route: ${page.canonicalTarget}`,
        );
      }
    }

    const seenSectionIds = new Set<string>();
    for (const section of page.sections) {
      assertNoLoremIpsum(section.heading, `legacy page "${page.id}" heading`);
      if (section.id) {
        if (seenSectionIds.has(section.id)) {
          throw new Error(
            `Legacy page "${page.id}" has duplicate section id "${section.id}"`,
          );
        }
        seenSectionIds.add(section.id);
      }
      for (const paragraph of section.paragraphs) {
        assertNoLoremIpsum(
          paragraph,
          `legacy page "${page.id}" section "${section.heading}"`,
        );
      }
      if (section.internalLinks) {
        for (const link of section.internalLinks) {
          if (link.href !== "/" && !hasRoute(link.href)) {
            throw new Error(
              `Legacy page "${page.id}" section link points to missing route: ${link.href}`,
            );
          }
        }
      }
    }

    if (page.externalLinks) {
      for (const link of page.externalLinks) {
        if (!link.label.trim()) {
          throw new Error(`Legacy page "${page.id}" has an external link with an empty label`);
        }
        if (!link.href.startsWith("https://")) {
          throw new Error(
            `Legacy page "${page.id}" external link "${link.label}" must use an https:// URL`,
          );
        }
      }
    }

    if (page.relatedLinks) {
      for (const link of page.relatedLinks) {
        if (link.href !== "/" && !hasRoute(link.href)) {
          throw new Error(
            `Legacy page "${page.id}" related link points to missing route: ${link.href}`,
          );
        }
      }
    }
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

    if (HIDDEN_UNFINISHED_ROUTES.has(item.route)) {
      throw new Error(`Search item "${item.id}" must not expose unfinished route: ${item.route}`);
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
    "books",
    "neural lab",
    "arcade",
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
    { query: "photos", expectedRoute: "/photo-booth/", expectedTitleIncludes: "photo booth" },
    { query: "photo booth", expectedRoute: "/photo-booth/", expectedTitleIncludes: "photo booth" },
    { query: "books", expectedRoute: "/books/", expectedTitleIncludes: "books" },
    { query: "book", expectedRoute: "/books/", expectedTitleIncludes: "books" },
    {
      query: "schrodinger",
      expectedRoute: "/books/in-search-of-schrodingers-cat/",
    },
    { query: "bleach 74", expectedRoute: "/books/bleach-vol-74/" },
    { query: "neural lab", expectedRoute: "/neural-lab/", expectedTitleIncludes: "neural lab" },
    { query: "neural network", expectedRoute: "/neural-lab/", expectedTitleIncludes: "neural lab" },
    { query: "arcade", expectedRoute: "/arcade/", expectedTitleIncludes: "arcade" },
    { query: "platformer", expectedRoute: "/arcade/", expectedTitleIncludes: "arcade" },
    { query: "zzzz", empty: true },
  ];

  const featuredBook = getFeaturedBook();
  if (featuredBook) {
    expectations.push({
      query: featuredBook.author,
      expectedRoute: featuredBook.canonicalPath,
    });
  }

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

  const murakami = rankSearchItems("murakami").filter((item) => item.type === "book");
  if (murakami.length !== 5) {
    throw new Error(
      `Search query "murakami" must return 5 book results, got ${murakami.length}`,
    );
  }

  const ishiguro = rankSearchItems("ishiguro").filter((item) => item.type === "book");
  if (ishiguro.length !== 2) {
    throw new Error(
      `Search query "ishiguro" must return 2 book results, got ${ishiguro.length}`,
    );
  }
}
