import fs from "node:fs";
import path from "node:path";
import { apps, shortcuts } from "./apps";
import { documents } from "./documents";
import { profile } from "./profile";
import { allRoutes, getDocumentById, hasRoute } from "./routes";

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

    if (doc.traceSummary) {
      const { totalMs, rows } = doc.traceSummary;
      for (const row of rows) {
        if (row.startMs < 0 || row.endMs <= row.startMs || row.endMs > totalMs) {
          throw new Error(
            `Trace row "${row.id}" in "${doc.id}" has invalid bounds (${row.startMs}..${row.endMs} vs ${totalMs})`,
          );
        }
      }
    }
  }

  const resumeFile = path.join(
    process.cwd(),
    "public",
    profile.resumePdfPath.replace(/^\/+/, ""),
  );
  if (!fs.existsSync(resumeFile)) {
    throw new Error(`Missing required résumé PDF at ${resumeFile}`);
  }
}
