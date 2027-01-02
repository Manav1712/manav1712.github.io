import { CopyNoteLinkButton } from "@/components/apps/CopyNoteLinkButton";
import { NotesWorkspace } from "@/components/apps/NotesWorkspace";
import { DocumentBody } from "@/components/DocumentBody";
import { noteFolders } from "@/content/folders";
import { getDocumentsByKind } from "@/content/routes";
import type { DocumentRecord, NoteFolderId } from "@/content/types";

function folderLabel(folderId: NoteFolderId | undefined): string {
  if (!folderId) {
    return "Notes";
  }
  return noteFolders.find((folder) => folder.id === folderId)?.label ?? "Notes";
}

function defaultPublishedNote(
  notes: readonly DocumentRecord[],
): DocumentRecord | undefined {
  return notes.find((note) => note.pinned) ?? notes[0];
}

function NoteReader({ document }: { document: DocumentRecord }) {
  return (
    <>
      <div className="notes-reader-meta">
        <p className="muted notes-reader-folder">
          {folderLabel(document.noteFolder)}
          {document.displayDate ? (
            <>
              {" · "}
              <time
                className="tabular-nums"
                dateTime={document.publishedAt}
              >
                {document.displayDate}
              </time>
            </>
          ) : null}
        </p>
        <CopyNoteLinkButton canonicalPath={document.canonicalPath} />
      </div>
      <DocumentBody document={document} />
    </>
  );
}

export function NotesBrowser({
  activeDocument,
}: {
  activeDocument?: DocumentRecord;
}) {
  const notes = getDocumentsByKind("note");
  const previewDocument = activeDocument ?? defaultPublishedNote(notes);

  const staticReader = previewDocument ? (
    <NoteReader document={previewDocument} />
  ) : (
    <p className="notes-placeholder">No published notes yet.</p>
  );

  return (
    <NotesWorkspace
      publishedNotes={notes}
      activeDocument={activeDocument}
      previewDocument={previewDocument}
      staticReader={staticReader}
    />
  );
}
