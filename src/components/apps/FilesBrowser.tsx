"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { DocumentBody } from "@/components/DocumentBody";
import { SearchTriggerButton } from "@/components/shell/SearchTriggerButton";
import {
  defaultFileFolderId,
  fileFolderById,
  fileFolderFromDocumentHref,
  fileFolderHashId,
  fileFolderIndexHref,
  fileFolders,
} from "@/content/folders";
import { profile } from "@/content/profile";
import { documents } from "@/content/documents";
import type { DocumentRecord, FileFolderId } from "@/content/types";
import "@/app/files.css";

const LIST_SCROLL_KEY = "files-list-scroll";

function groupProjectsByFolder(): Record<FileFolderId, readonly DocumentRecord[]> {
  const projects = documents.filter((document) => document.kind === "project");
  const grouped = Object.fromEntries(
    fileFolders.map((folder) => [folder.id, [] as DocumentRecord[]]),
  ) as Record<FileFolderId, DocumentRecord[]>;

  for (const project of projects) {
    if (project.folder) {
      grouped[project.folder].push(project);
    }
  }

  return grouped;
}

function folderItemCounts(
  projectsByFolder: Record<FileFolderId, readonly DocumentRecord[]>,
): Record<FileFolderId, number> {
  return Object.fromEntries(
    fileFolders.map((folder) => [folder.id, projectsByFolder[folder.id].length]),
  ) as Record<FileFolderId, number>;
}

function identifyingField(project: DocumentRecord): string {
  return project.summary;
}

function readHashFolder(): FileFolderId | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }
  return fileFolderHashId(window.location.hash);
}

function useHashFolder(): FileFolderId | undefined {
  const pathname = usePathname();
  const [hashFolder, setHashFolder] = useState<FileFolderId | undefined>();

  useEffect(() => {
    function sync() {
      setHashFolder(readHashFolder());
    }

    function syncAfterNavigation() {
      sync();
      queueMicrotask(sync);
      window.requestAnimationFrame(sync);
      window.setTimeout(sync, 0);
    }

    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", syncAfterNavigation);
    window.addEventListener("click", syncAfterNavigation);
    const interval = window.setInterval(sync, 50);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", syncAfterNavigation);
      window.removeEventListener("click", syncAfterNavigation);
      window.clearInterval(interval);
    };
  }, [pathname]);

  return hashFolder;
}

function rememberListScroll(folderId: FileFolderId) {
  const list = document.getElementById(folderId);
  const scroller =
    list?.closest(".files-lists") instanceof HTMLElement
      ? list.closest(".files-lists")
      : list;
  if (!(scroller instanceof HTMLElement)) {
    return;
  }
  try {
    sessionStorage.setItem(
      `${LIST_SCROLL_KEY}:${folderId}`,
      String(scroller.scrollTop || window.scrollY),
    );
  } catch {
    // Storage unavailable; skip list position persistence.
  }
}

function restoreListScroll(folderId: FileFolderId) {
  const list = document.getElementById(folderId);
  const scroller =
    list?.closest(".files-lists") instanceof HTMLElement
      ? list.closest(".files-lists")
      : list;
  if (!(scroller instanceof HTMLElement)) {
    return;
  }
  try {
    const saved = sessionStorage.getItem(`${LIST_SCROLL_KEY}:${folderId}`);
    if (saved === null) {
      return;
    }
    const top = Number(saved);
    if (Number.isNaN(top)) {
      return;
    }
    scroller.scrollTop = top;
    if (scroller === list) {
      window.scrollTo(0, top);
    }
  } catch {
    // Storage unavailable; skip list position restore.
  }
}

function DocumentsActions() {
  return (
    <section className="files-resume" aria-labelledby="files-resume-heading">
      <h2 id="files-resume-heading">Documents</h2>
      <ul className="plain-list">
        <li>
          <Link className="nav-link" href={profile.resumePagePath}>
            Résumé page
          </Link>
        </li>
        <li>
          <a className="nav-link" href={profile.resumePdfPath}>
            Download Résumé (PDF)
          </a>
        </li>
        <li>
          <Link className="nav-link" href="/contact/">
            Contact
          </Link>
        </li>
      </ul>
    </section>
  );
}

function FolderGlyph() {
  return (
    <svg
      className="files-folder-icon"
      width="18"
      height="18"
      viewBox="0 0 18 18"
      aria-hidden="true"
    >
      <path
        d="M2.5 5.2c0-.7.5-1.2 1.2-1.2h3.1l1.2 1.4h6.3c.7 0 1.2.5 1.2 1.2v6.2c0 .7-.5 1.2-1.2 1.2H3.7c-.7 0-1.2-.5-1.2-1.2V5.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

function FilesReader({
  document,
}: {
  document: DocumentRecord;
}) {
  return <DocumentBody document={document} presentation="files" />;
}

export function FilesBrowser({ activeDocument }: { activeDocument?: DocumentRecord }) {
  const projectsByFolder = useMemo(() => groupProjectsByFolder(), []);
  const counts = useMemo(
    () => folderItemCounts(projectsByFolder),
    [projectsByFolder],
  );
  const fallbackFolderId = defaultFileFolderId(counts);
  const hashFolder = useHashFolder();
  const currentFolderId =
    activeDocument?.folder ?? hashFolder ?? fallbackFolderId;
  const currentFolder = fileFolderById(currentFolderId);
  const currentProjects = projectsByFolder[currentFolderId];
  const previewDocument =
    activeDocument ?? currentProjects[0] ?? undefined;
  const folderHref = (folderId: FileFolderId) =>
    activeDocument
      ? fileFolderFromDocumentHref(folderId)
      : fileFolderIndexHref(folderId);
  const listBackHref = activeDocument
    ? fileFolderFromDocumentHref(currentFolderId)
    : "/projects/";
  const view = activeDocument ? "document" : hashFolder ? "list" : "folders";

  useEffect(() => {
    window.scrollTo(0, 0);
    const shell = document.querySelector(".files-shell");
    if (shell instanceof HTMLElement) {
      shell.scrollTop = 0;
    }
    const columns = document.querySelector(".files-columns");
    if (columns instanceof HTMLElement) {
      columns.scrollTop = 0;
    }
    const folders = document.getElementById("folders");
    if (folders) {
      folders.scrollTop = 0;
    }
    if (activeDocument) {
      return;
    }
    restoreListScroll(currentFolderId);
  }, [activeDocument, currentFolderId]);

  useEffect(() => {
    function reconcileRoute() {
      const path = window.location.pathname.endsWith("/")
        ? window.location.pathname
        : `${window.location.pathname}/`;
      if (activeDocument && path === "/projects/") {
        window.location.replace(`${path}${window.location.hash}`);
      }
    }

    window.addEventListener("popstate", reconcileRoute);
    return () => window.removeEventListener("popstate", reconcileRoute);
  }, [activeDocument]);

  return (
    <div
      className="files-shell"
      id="work"
      data-level={activeDocument ? "document" : "index"}
      data-folder={currentFolderId}
      data-view={view}
    >
      <header className="files-header">
        <div className="files-toolbar">
          <nav className="files-toolbar-nav" aria-label="Page navigation">
            <Link className="nav-link" href="/">
              Home
            </Link>
            {activeDocument && (
              <>
                <Link
                  className="nav-link files-back-to-list"
                  href={listBackHref}
                >
                  Back to {currentFolder.label}
                </Link>
                <Link className="nav-link files-back-to-files" href="/projects/">
                  Back to Files
                </Link>
              </>
            )}
            <SearchTriggerButton variant="toolbar" />
            <a className="nav-link files-folders-toggle" href="#folders">
              Folders
            </a>
            <a className="nav-link files-folders-done" href={`#${currentFolderId}`}>
              Close folders
            </a>
          </nav>
        </div>
        {!activeDocument && (
          <div className="files-title-block">
            <h1 className="files-title">Files</h1>
          </div>
        )}
      </header>

      <main className="files-columns">
        <nav id="folders" className="files-folders" aria-label="Folders">
          <ul className="plain-list files-folder-list">
            {fileFolders.map((folder) => {
              const isCurrent = folder.id === currentFolderId;
              return (
                <li key={folder.id}>
                  <Link
                    className="nav-link files-folder-link"
                    href={folderHref(folder.id)}
                    scroll={false}
                    data-current={isCurrent ? "true" : undefined}
                    aria-current={isCurrent ? "true" : undefined}
                  >
                    <FolderGlyph />
                    <span className="files-folder-label">{folder.label}</span>
                    <span className="files-folder-count tabular-nums">
                      {counts[folder.id]}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <DocumentsActions />
        </nav>

        <div className="files-lists">
          {fileFolders.map((folder) => {
            const projects = projectsByFolder[folder.id];
            const isCurrent = folder.id === currentFolderId;

            return (
              <section
                key={folder.id}
                id={folder.id}
                className="files-list"
                aria-labelledby={`${folder.id}-heading`}
                data-current={isCurrent ? "true" : undefined}
              >
                <Link className="nav-link files-back-to-folders" href="/projects/">
                  Back to folders
                </Link>
                <h2 id={`${folder.id}-heading`}>{folder.label}</h2>
                {projects.length === 0 ? (
                  <p className="files-empty">{folder.emptyState}</p>
                ) : (
                  <ul className="plain-list">
                    {projects.map((project) => {
                      const isOpen = project.id === activeDocument?.id;
                      const isPreview =
                        !activeDocument && project.id === previewDocument?.id;
                      return (
                        <li key={project.id} className="files-item">
                          <Link
                            className="nav-link files-item-link"
                            href={project.canonicalPath}
                            aria-current={isOpen ? "page" : undefined}
                            data-preview={isPreview ? "true" : undefined}
                            onClick={() => rememberListScroll(folder.id)}
                          >
                            <span className="files-item-title">{project.title}</span>
                          </Link>
                          <p className="muted files-item-detail">
                            {identifyingField(project)}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </div>

        <div className="files-reader">
          {activeDocument ? (
            <FilesReader document={activeDocument} />
          ) : (
            fileFolders.map((folder) => {
              const preview = projectsByFolder[folder.id][0];
              const isCurrent = folder.id === currentFolderId;
              return (
                <div
                  key={folder.id}
                  className="files-reader-preview"
                  data-folder={folder.id}
                  data-current={isCurrent ? "true" : undefined}
                >
                  {preview ? (
                    <FilesReader document={preview} />
                  ) : (
                    <p className="files-placeholder">{folder.emptyState}</p>
                  )}
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}
