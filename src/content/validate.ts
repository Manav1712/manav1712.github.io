import fs from "node:fs";
import path from "node:path";
import { apps, shortcuts } from "./apps";
import { documents } from "./documents";
import { isFileFolderId } from "./folders";
import { profile } from "./profile";
import { allRoutes, getDocumentById, hasRoute } from "./routes";
import { agentTrace } from "./trace";

const REQUIRED_WALLPAPERS = [
  "/assets/wallpaper-landscape.webp",
  "/assets/wallpaper-portrait.webp",
] as const;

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
    if (!hasRoute(app.route)) {
      throw new Error(`App "${app.id}" points to unregistered route: ${app.route}`);
    }
    if (seenDockOrders.has(app.dockOrder)) {
      throw new Error(`Duplicate dockOrder "${app.dockOrder}" on app "${app.id}"`);
    }
    seenDockOrders.add(app.dockOrder);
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

    if (doc.decisionLead) {
      const fields = ["role", "constraint", "decision", "outcome"] as const;
      for (const field of fields) {
        if (!doc.decisionLead[field].trim()) {
          throw new Error(`Document "${doc.id}" decision lead is missing ${field}`);
        }
      }
    }

    if (doc.traceFixtureId && doc.traceFixtureId !== agentTrace.id) {
      throw new Error(
        `Document "${doc.id}" references unknown trace fixture "${doc.traceFixtureId}"`,
      );
    }

    for (const link of doc.links ?? []) {
      if (!link.label.trim()) {
        throw new Error(`Document "${doc.id}" has a link with an empty label`);
      }
      let url: URL;
      try {
        url = new URL(link.href);
      } catch {
        throw new Error(`Document "${doc.id}" has an invalid link href: ${link.href}`);
      }
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        throw new Error(
          `Document "${doc.id}" link must use http or https: ${link.href}`,
        );
      }
    }
  }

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
