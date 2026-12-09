import fs from "node:fs";
import path from "node:path";
import { apps } from "./apps";
import { documents } from "./documents";
import { isFileFolderId } from "./folders";
import { profile } from "./profile";
import { allRoutes, getDocumentById, hasRoute } from "./routes";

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

  for (const app of apps) {
    if (!hasRoute(app.route)) {
      throw new Error(`App "${app.id}" points to unregistered route: ${app.route}`);
    }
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
