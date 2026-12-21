import Link from "next/link";
import { DocumentBody } from "@/components/DocumentBody";
import { SearchTriggerButton } from "@/components/shell/SearchTriggerButton";
import { fileFolders } from "@/content/folders";
import { profile } from "@/content/profile";
import { getDocumentsByKind } from "@/content/routes";
import type { DocumentRecord, FileFolderId } from "@/content/types";

function groupProjectsByFolder(): Record<FileFolderId, readonly DocumentRecord[]> {
  const projects = getDocumentsByKind("project");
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

export function FilesBrowser({ activeDocument }: { activeDocument?: DocumentRecord }) {
  const currentFolderId = activeDocument?.folder ?? "featured-work";
  const projectsByFolder = groupProjectsByFolder();

  return (
    <div
      className="files-shell"
      id="work"
      data-level={activeDocument ? "document" : "index"}
    >
      <header className="files-header">
        <div className="files-toolbar">
          <nav className="files-toolbar-nav" aria-label="Page navigation">
            <Link className="nav-link" href="/">
              Home
            </Link>
            {activeDocument && (
              <Link className="nav-link" href="/projects/">
                Back to Files
              </Link>
            )}
            <SearchTriggerButton variant="toolbar" />
            <Link className="nav-link" href="/overview/">
              Text view
            </Link>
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
            <p className="muted">Featured engineering work, research, and archive.</p>
          </div>
        )}
      </header>

      <main className="files-columns">
        <nav id="folders" className="files-folders" aria-label="Folders">
          <ul className="plain-list">
            {fileFolders.map((folder) => {
              const isCurrent = folder.id === currentFolderId;
              return (
                <li key={folder.id}>
                  <a
                    className="nav-link files-folder-link"
                    href={`#${folder.id}`}
                    data-current={isCurrent ? "true" : undefined}
                    aria-current={isCurrent ? "true" : undefined}
                  >
                    {folder.label}
                  </a>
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
                      return (
                        <li key={project.id} className="files-item">
                          <Link
                            className="nav-link files-item-link"
                            href={project.canonicalPath}
                            aria-current={isOpen ? "page" : undefined}
                          >
                            {project.title}
                          </Link>
                          <p className="muted files-item-summary">{project.summary}</p>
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
            <DocumentBody document={activeDocument} />
          ) : (
            <p className="files-placeholder">Select a project.</p>
          )}
        </div>
      </main>
    </div>
  );
}
