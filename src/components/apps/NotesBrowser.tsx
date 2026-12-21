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

export function NotesBrowser({
  activeDocument,
}: {
  activeDocument?: DocumentRecord;
}) {
  const notes = getDocumentsByKind("note");

  const staticReader = activeDocument ? (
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
    <p className="notes-placeholder">Select a note or start a new draft.</p>
  );

  return (
    <NotesWorkspace
      publishedNotes={notes}
      activeDocument={activeDocument}
      staticReader={staticReader}
    />
  );
}
