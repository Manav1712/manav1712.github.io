"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import {
  NotesEditor,
  type DraftSaveStatus,
} from "@/components/apps/NotesEditor";
import { NotesScrollMemory } from "@/components/apps/NotesScrollMemory";
import { SearchTriggerButton } from "@/components/shell/SearchTriggerButton";
import { noteFolders } from "@/content/folders";
import {
  createDraftId,
  draftDisplayTitle,
  formatDraftDate,
  readDrafts,
  summarizeDraftBody,
  upsertDraft,
  writeDrafts,
  type LocalNoteDraft,
} from "@/content/noteStorage";
import type { DocumentRecord, NoteFolderId } from "@/content/types";

type ListId = "all" | "drafts" | NoteFolderId;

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
  {
    id: "drafts",
    label: "Local drafts",
    emptyState: "No local drafts yet. Select New note to write one.",
    showPinned: false,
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

function publishedNotesForList(
  notes: readonly DocumentRecord[],
  listId: ListId,
): readonly DocumentRecord[] {
  if (listId === "drafts") {
    return [];
  }
  if (listId === "all") {
    return notes;
  }
  return notes.filter((note) => note.noteFolder === listId);
}

function NoteRow({
  note,
  isOpen,
  onSelectPublished,
}: {
  note: DocumentRecord;
  isOpen: boolean;
  onSelectPublished: () => void;
}) {
  return (
    <li className="notes-item">
      <Link
        className="nav-link notes-item-link"
        href={note.canonicalPath}
        aria-current={isOpen ? "page" : undefined}
        onClick={onSelectPublished}
      >
        <span className="notes-item-title">{note.title}</span>
        <span className="muted notes-item-summary">{note.summary}</span>
        {note.displayDate ? (
          <time
            className="muted notes-item-date tabular-nums"
            dateTime={note.publishedAt}
          >
            {note.displayDate}
          </time>
        ) : null}
      </Link>
    </li>
  );
}

function DraftRow({
  draft,
  isOpen,
  onSelect,
}: {
  draft: LocalNoteDraft;
  isOpen: boolean;
  onSelect: (draft: LocalNoteDraft) => void;
}) {
  return (
    <li className="notes-item">
      <button
        type="button"
        className="nav-link notes-item-link notes-draft-button"
        aria-current={isOpen ? "page" : undefined}
        onClick={() => onSelect(draft)}
      >
        <span className="notes-item-title">{draftDisplayTitle(draft.title)}</span>
        <span className="muted notes-item-summary">
          {summarizeDraftBody(draft.body)}
        </span>
        <time
          className="muted notes-item-date tabular-nums"
          dateTime={draft.updatedAt}
        >
          {formatDraftDate(draft.updatedAt)}
        </time>
      </button>
    </li>
  );
}

function NoteListBody({
  listId,
  notes,
  drafts,
  showPinned,
  activeDocumentId,
  activeDraftId,
  editorOpen,
  onSelectDraft,
  onSelectPublished,
}: {
  listId: ListId;
  notes: readonly DocumentRecord[];
  drafts: readonly LocalNoteDraft[];
  showPinned: boolean;
  activeDocumentId?: string;
  activeDraftId: string | null;
  editorOpen: boolean;
  onSelectDraft: (draft: LocalNoteDraft) => void;
  onSelectPublished: () => void;
}) {
  const showDraftsHere = (listId === "all" || listId === "drafts") && drafts.length > 0;
  const pinned = showPinned
    ? notes.filter((note) => note.pinned).slice().sort(comparePublishedDesc)
    : [];
  const pinnedIds = new Set(pinned.map((note) => note.id));
  const rest = notes
    .filter((note) => !pinnedIds.has(note.id))
    .slice()
    .sort(comparePublishedDesc);
  const pinnedHeadingId = `${listId}-pinned-heading`;
  const draftsHeadingId = `${listId}-drafts-heading`;

  if (notes.length === 0 && !showDraftsHere) {
    return null;
  }

  return (
    <>
      {showDraftsHere && (
        <section
          className="notes-drafts-section"
          aria-labelledby={listId === "all" ? draftsHeadingId : undefined}
        >
          {listId === "all" ? (
            <h3 id={draftsHeadingId} className="notes-list-section-heading">
              On this device
            </h3>
          ) : null}
          <ul className="plain-list">
            {drafts.map((draft) => (
              <DraftRow
                key={draft.id}
                draft={draft}
                isOpen={editorOpen && draft.id === activeDraftId}
                onSelect={onSelectDraft}
              />
            ))}
          </ul>
        </section>
      )}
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
                isOpen={!editorOpen && note.id === activeDocumentId}
                onSelectPublished={onSelectPublished}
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
              isOpen={!editorOpen && note.id === activeDocumentId}
              onSelectPublished={onSelectPublished}
            />
          ))}
        </ul>
      )}
    </>
  );
}

type NotesWorkspaceProps = {
  readonly publishedNotes: readonly DocumentRecord[];
  readonly activeDocument?: DocumentRecord;
  readonly staticReader: ReactNode;
};

export function NotesWorkspace({
  publishedNotes,
  activeDocument,
  staticReader,
}: NotesWorkspaceProps) {
  const [drafts, setDrafts] = useState<LocalNoteDraft[]>([]);
  const [storageUnavailable, setStorageUnavailable] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftBody, setDraftBody] = useState("");
  const [draftUpdatedAt, setDraftUpdatedAt] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<DraftSaveStatus>("idle");
  const [focusTitleSignal, setFocusTitleSignal] = useState(0);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) {
        return;
      }
      const loaded = readDrafts();
      setDrafts(loaded.value);
      if (!loaded.ok) {
        setStorageUnavailable(true);
      }

      const params = new URLSearchParams(window.location.search);
      if (params.get("compose") === "1") {
        setEditorOpen(true);
        setActiveDraftId(null);
        setDraftTitle("");
        setDraftBody("");
        setDraftUpdatedAt(null);
        setSaveStatus("idle");
        setFocusTitleSignal((count) => count + 1);

        params.delete("compose");
        const remaining = params.toString();
        const nextUrl = `${window.location.pathname}${remaining ? `?${remaining}` : ""}${window.location.hash}`;
        window.history.replaceState(null, "", nextUrl);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const currentListId: ListId = editorOpen
    ? "all"
    : (activeDocument?.noteFolder ?? "all");

  const isDocumentLevel = Boolean(activeDocument || editorOpen);

  function persistDraft(nextTitle: string, nextBody: string, forceSave: boolean) {
    if (!forceSave && !nextTitle.trim() && !nextBody.trim() && !activeDraftId) {
      setSaveStatus("idle");
      return;
    }

    const id = activeDraftId ?? createDraftId();
    const updatedAt = new Date().toISOString();
    const record: LocalNoteDraft = {
      id,
      title: nextTitle,
      body: nextBody,
      updatedAt,
    };

    const nextDrafts = upsertDraft(drafts, record);
    setActiveDraftId(id);
    setDraftUpdatedAt(updatedAt);
    setDrafts(nextDrafts);

    const wrote = writeDrafts(nextDrafts);
    if (wrote) {
      setStorageUnavailable(false);
      setSaveStatus("saved");
    } else {
      setStorageUnavailable(true);
      setSaveStatus("memory-only");
    }
  }

  function handleStartCompose() {
    setEditorOpen(true);
    setActiveDraftId(null);
    setDraftTitle("");
    setDraftBody("");
    setDraftUpdatedAt(null);
    setSaveStatus("idle");
    setFocusTitleSignal((count) => count + 1);
  }

  function handleSelectDraft(draft: LocalNoteDraft) {
    setEditorOpen(true);
    setActiveDraftId(draft.id);
    setDraftTitle(draft.title);
    setDraftBody(draft.body);
    setDraftUpdatedAt(draft.updatedAt);
    setSaveStatus(storageUnavailable ? "memory-only" : "saved");
  }

  function handleEditorChange(next: { title: string; body: string }) {
    setDraftTitle(next.title);
    setDraftBody(next.body);
    persistDraft(next.title, next.body, false);
  }

  function handleExplicitSave() {
    persistDraft(draftTitle, draftBody, true);
  }

  function handleCloseDraft() {
    setEditorOpen(false);
    setActiveDraftId(null);
  }

  return (
    <div
      className="notes-shell"
      data-level={isDocumentLevel ? "document" : "index"}
    >
      <header className="notes-header">
        <div className="notes-toolbar">
          <nav className="notes-toolbar-nav" aria-label="Page navigation">
            <Link className="nav-link" href="/">
              Home
            </Link>
            {editorOpen && !activeDocument ? (
              <button
                type="button"
                className="nav-link notes-toolbar-button"
                onClick={handleCloseDraft}
              >
                Back to Notes
              </button>
            ) : activeDocument ? (
              <Link
                className="nav-link"
                href="/notes/"
                onClick={handleCloseDraft}
              >
                Back to Notes
              </Link>
            ) : null}
            <button
              type="button"
              className="nav-link notes-toolbar-button notes-compose-button"
              onClick={handleStartCompose}
            >
              New note
            </button>
            <SearchTriggerButton variant="toolbar" />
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
        {!isDocumentLevel && (
          <div className="notes-title-block">
            <h1 className="notes-title">Notes</h1>
            <p className="muted">
              Published notes and local drafts saved on this device.
            </p>
            {storageUnavailable ? (
              <p className="notes-storage-banner" role="status">
                Local storage is unavailable in this browser. Notes you write
                here stay in memory until you leave or refresh.
              </p>
            ) : null}
          </div>
        )}
      </header>

      <main className="notes-columns">
        <nav id="notes-folders" className="notes-folders" aria-label="Folders">
          <ul className="plain-list">
            {listDefinitions.map((list) => {
              const publishedCount = publishedNotesForList(
                publishedNotes,
                list.id,
              ).length;
              const count =
                list.id === "all"
                  ? publishedCount + drafts.length
                  : list.id === "drafts"
                    ? drafts.length
                    : publishedCount;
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
                    <span className="notes-folder-count tabular-nums">
                      {count}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="notes-lists">
          <NotesScrollMemory />
          {listDefinitions.map((list) => {
            const listNotes = publishedNotesForList(publishedNotes, list.id);
            const listDrafts =
              list.id === "all" || list.id === "drafts" ? drafts : [];
            const isEmpty = listNotes.length === 0 && listDrafts.length === 0;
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
                {isEmpty ? (
                  <p className="notes-empty">{list.emptyState}</p>
                ) : (
                  <NoteListBody
                    listId={list.id}
                    notes={listNotes}
                    drafts={listDrafts}
                    showPinned={list.showPinned}
                    activeDocumentId={activeDocument?.id}
                    activeDraftId={activeDraftId}
                    editorOpen={editorOpen}
                    onSelectDraft={handleSelectDraft}
                    onSelectPublished={handleCloseDraft}
                  />
                )}
              </section>
            );
          })}
        </div>

        <div className="notes-reader">
          {editorOpen ? (
            <NotesEditor
              draftId={activeDraftId}
              title={draftTitle}
              body={draftBody}
              updatedAt={draftUpdatedAt}
              saveStatus={saveStatus}
              storageUnavailable={storageUnavailable}
              focusTitleSignal={focusTitleSignal}
              onChange={handleEditorChange}
              onSave={handleExplicitSave}
            />
          ) : (
            staticReader
          )}
        </div>
      </main>
    </div>
  );
}
