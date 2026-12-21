import Link from "next/link";
import { CopyNoteLinkButton } from "@/components/apps/CopyNoteLinkButton";
import { NotesScrollMemory } from "@/components/apps/NotesScrollMemory";
import { DocumentBody } from "@/components/DocumentBody";
import { SearchTriggerButton } from "@/components/shell/SearchTriggerButton";
import { noteFolders } from "@/content/folders";
import { getDocumentsByKind } from "@/content/routes";
import type { DocumentRecord, NoteFolderId } from "@/content/types";

type ListId = "all" | NoteFolderId;

type ListDefinition = {
  readonly id: ListId;
  readonly label: string;
  readonly emptyState: string;
  readonly showPinned: boolean;
};

const listDefinitions: readonly ListDefinition[] = [
  {
    id: "all",
    label: "All Notes",
    emptyState: "Nothing in Notes yet.",
    showPinned: true,
  },
  ...noteFolders.map((folder) => ({
    id: folder.id as ListId,
    label: folder.label,
    emptyState: folder.emptyState,
    showPinned: folder.id === "engineering",
  })),
];

function comparePublishedDesc(a: DocumentRecord, b: DocumentRecord): number {
  const aDate = a.publishedAt ?? "";
  const bDate = b.publishedAt ?? "";
  if (aDate !== bDate) {
    return bDate.localeCompare(aDate);
  }
  return a.title.localeCompare(b.title);
}

function notesForList(
  notes: readonly DocumentRecord[],
  listId: ListId,
): readonly DocumentRecord[] {
  if (listId === "all") {
    return notes;
  }
  return notes.filter((note) => note.noteFolder === listId);
}

function folderLabel(folderId: NoteFolderId | undefined): string {
  if (!folderId) {
    return "Notes";
  }
  return noteFolders.find((folder) => folder.id === folderId)?.label ?? "Notes";
}

function NoteRow({
  note,
  isOpen,
}: {
  note: DocumentRecord;
  isOpen: boolean;
}) {
  return (
    <li className="notes-item">
      <Link
        className="nav-link notes-item-link"
        href={note.canonicalPath}
        aria-current={isOpen ? "page" : undefined}
      >
        <span className="notes-item-title">{note.title}</span>
        <span className="muted notes-item-summary">{note.summary}</span>
        {note.displayDate ? (
          <time className="muted notes-item-date tabular-nums" dateTime={note.publishedAt}>
            {note.displayDate}
          </time>
        ) : null}
      </Link>
    </li>
  );
}

function NoteListBody({
  listId,
  notes,
  showPinned,
  activeDocumentId,
}: {
  listId: ListId;
  notes: readonly DocumentRecord[];
  showPinned: boolean;
  activeDocumentId?: string;
}) {
  const pinned = showPinned
    ? notes.filter((note) => note.pinned).slice().sort(comparePublishedDesc)
    : [];
  const pinnedIds = new Set(pinned.map((note) => note.id));
  const rest = notes
    .filter((note) => !pinnedIds.has(note.id))
    .slice()
    .sort(comparePublishedDesc);
  const pinnedHeadingId = `${listId}-pinned-heading`;

  if (notes.length === 0) {
    return null;
  }

  return (
    <>
      {pinned.length > 0 && (
        <section className="notes-pinned" aria-labelledby={pinnedHeadingId}>
          <h3 id={pinnedHeadingId} className="notes-list-section-heading">
            Start here
          </h3>
          <ul className="plain-list">
            {pinned.map((note) => (
              <NoteRow
                key={note.id}
                note={note}
                isOpen={note.id === activeDocumentId}
              />
            ))}
          </ul>
        </section>
      )}
      {rest.length > 0 && (
        <ul className="plain-list">
          {rest.map((note) => (
            <NoteRow
              key={note.id}
              note={note}
              isOpen={note.id === activeDocumentId}
            />
          ))}
        </ul>
      )}
    </>
  );
}

export function NotesBrowser({
  activeDocument,
}: {
  activeDocument?: DocumentRecord;
}) {
  const notes = getDocumentsByKind("note");
  const currentListId: ListId = activeDocument?.noteFolder ?? "all";

  return (
    <div
      className="notes-shell"
      data-level={activeDocument ? "document" : "index"}
    >
      <header className="notes-header">
        <div className="notes-toolbar">
          <nav className="notes-toolbar-nav" aria-label="Page navigation">
            <Link className="nav-link" href="/">
              Home
            </Link>
            {activeDocument && (
              <Link className="nav-link" href="/notes/">
                Back to Notes
              </Link>
            )}
            <SearchTriggerButton variant="toolbar" />
            <Link className="nav-link" href="/overview/">
              Text view
            </Link>
            <a className="nav-link notes-folders-toggle" href="#notes-folders">
              Folders
            </a>
            <a
              className="nav-link notes-folders-done"
              href={`#${currentListId}`}
            >
              Close folders
            </a>
          </nav>
        </div>
        {!activeDocument && (
          <div className="notes-title-block">
            <h1 className="notes-title">Notes</h1>
            <p className="muted">Engineering notes and architectural decisions.</p>
          </div>
        )}
      </header>

      <main className="notes-columns">
        <nav id="notes-folders" className="notes-folders" aria-label="Folders">
          <ul className="plain-list">
            {listDefinitions.map((list) => {
              const count = notesForList(notes, list.id).length;
              const isCurrent = list.id === currentListId;
              return (
                <li key={list.id}>
                  <a
                    className="nav-link notes-folder-link"
                    href={`#${list.id}`}
                    data-current={isCurrent ? "true" : undefined}
                    aria-current={isCurrent ? "true" : undefined}
                  >
                    <span className="notes-folder-label">{list.label}</span>
                    <span className="notes-folder-count tabular-nums">{count}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="notes-lists">
          <NotesScrollMemory />
          {listDefinitions.map((list) => {
            const listNotes = notesForList(notes, list.id);
            const isCurrent = list.id === currentListId;

            return (
              <section
                key={list.id}
                id={list.id}
                className="notes-list"
                aria-labelledby={`${list.id}-heading`}
                data-current={isCurrent ? "true" : undefined}
              >
                <Link className="nav-link notes-back-to-folders" href="/notes/">
                  Back to folders
                </Link>
                <h2 id={`${list.id}-heading`}>{list.label}</h2>
                {listNotes.length === 0 ? (
                  <p className="notes-empty">{list.emptyState}</p>
                ) : (
                  <NoteListBody
                    listId={list.id}
                    notes={listNotes}
                    showPinned={list.showPinned}
                    activeDocumentId={activeDocument?.id}
                  />
                )}
              </section>
            );
          })}
        </div>

        <div className="notes-reader">
          {activeDocument ? (
            <>
              <div className="notes-reader-meta">
                <p className="muted notes-reader-folder">
                  {folderLabel(activeDocument.noteFolder)}
                  {activeDocument.displayDate ? (
                    <>
                      {" · "}
                      <time
                        className="tabular-nums"
                        dateTime={activeDocument.publishedAt}
                      >
                        {activeDocument.displayDate}
                      </time>
                    </>
                  ) : null}
                </p>
                <CopyNoteLinkButton canonicalPath={activeDocument.canonicalPath} />
              </div>
              <DocumentBody document={activeDocument} />
            </>
          ) : (
            <p className="notes-placeholder">Select a note.</p>
          )}
        </div>
      </main>
    </div>
  );
}
