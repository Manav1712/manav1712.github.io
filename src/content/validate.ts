import fs from "node:fs";
import path from "node:path";
import { apps, shortcuts } from "./apps";
import { documents } from "./documents";
import { isFileFolderId, isNoteFolderId } from "./folders";
import { profile } from "./profile";
import { allRoutes, getDocumentById, hasRoute } from "./routes";
import { normalizeSearchText, rankSearchItems, searchItems } from "./search";
import { agentTrace } from "./trace";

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

    if (doc.traceFixtureId && doc.traceFixtureId !== agentTrace.id) {
      throw new Error(
        `Document "${doc.id}" references unknown trace fixture "${doc.traceFixtureId}"`,
      );
    }
  }

  const princeton = documents.find((doc) => doc.id === "princeton");
  if (!princeton || princeton.folder !== "research") {
    throw new Error('Document "princeton" must exist in the research folder');
  }

  const agentGateway = documents.find((doc) => doc.id === "agent-gateway");
  if (!agentGateway || agentGateway.folder !== "featured-work") {
    throw new Error('Document "agent-gateway" must exist in featured-work');
  }

  const startHere = documents.find((doc) => doc.id === "start-here");
  if (!startHere?.pinned) {
    throw new Error('Document "start-here" must be pinned');
  }

  validateSearchIndex();
  validateAgentTrace();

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
    "resume",
    "cv",
    "latency",
    "waterfall",
    "infra",
    "terraform",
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
    secondRoute?: string;
  }> = [
    { query: "cv", expectedRoute: "/cv/", expectedTitleIncludes: "résumé" },
    {
      query: "latency",
      expectedRoute: "/projects/agent-observability/",
      secondRoute: "/notes/why-averages-hid-the-slow-turn/",
    },
    { query: "terraform", expectedRoute: "/projects/agent-gateway/" },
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

    if (expectation.secondRoute) {
      if (ranked.length < 2 || ranked[1].route !== expectation.secondRoute) {
        throw new Error(
          `Search query "${expectation.query}" expected second route ${expectation.secondRoute}`,
        );
      }
    }
  }

  const accented = rankSearchItems("  résumé  ");
  if (accented[0]?.route !== "/cv/") {
    throw new Error('Diacritic normalization failed for query "  résumé  "');
  }
}

function assertTraceWindow(
  spanId: string,
  sample: string,
  startMs: number,
  endMs: number,
  axisMs: number,
): void {
  if (startMs < 0 || endMs <= startMs || endMs > axisMs) {
    throw new Error(
      `Trace span "${spanId}" in sample "${sample}" has invalid bounds (${startMs}..${endMs} vs ${axisMs})`,
    );
  }
}

function validateAgentTrace(): void {
  const baseAxis = agentTrace.samples.base.totalMs;
  const slowAxis = agentTrace.samples.slow.totalMs;
  const slowdownMs = 800;

  if (baseAxis !== 1200 || slowAxis !== 2000 || slowAxis - baseAxis !== slowdownMs) {
    throw new Error("Trace axes must be 1,200 ms and 2,000 ms, 800 ms apart");
  }

  const expectedIds = ["retrieve", "model", "format"] as const;
  const spanIds = agentTrace.spans.map((span) => span.id);
  if (
    spanIds.length !== expectedIds.length ||
    expectedIds.some((id, index) => spanIds[index] !== id)
  ) {
    throw new Error(`Trace spans must be ${expectedIds.join(", ")}`);
  }

  const observability = documents.find((doc) => doc.id === "agent-observability");
  if (observability?.traceFixtureId !== agentTrace.id) {
    throw new Error(
      'Document "agent-observability" must reference the agent trace fixture',
    );
  }

  for (const span of agentTrace.spans) {
    assertTraceWindow(span.id, "base", span.base.startMs, span.base.endMs, baseAxis);
    assertTraceWindow(span.id, "slow", span.slow.startMs, span.slow.endMs, slowAxis);

    const baseDuration = span.base.endMs - span.base.startMs;
    const slowDuration = span.slow.endMs - span.slow.startMs;

    const specimenColors = {
      retrieve: "#78cbbf",
      model: "#a19af4",
      format: "#f3b36b",
    } as const;
    if (span.color !== specimenColors[span.id]) {
      throw new Error(
        `Trace span "${span.id}" must use specimen color ${specimenColors[span.id]}`,
      );
    }

    if (span.id === "retrieve" || span.id === "format") {
      if (baseDuration !== slowDuration) {
        throw new Error(
          `Trace span "${span.id}" must keep the same duration in both samples`,
        );
      }
    }

    if (span.id === "model" && slowDuration - baseDuration !== slowdownMs) {
      throw new Error(
        `Model span must grow by the full ${slowdownMs} ms slowdown (grew by ${slowDuration - baseDuration} ms)`,
      );
    }
  }
}
