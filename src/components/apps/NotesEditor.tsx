"use client";

import { useEffect, useId, useRef } from "react";
import { draftDisplayTitle, formatDraftDate } from "@/content/noteStorage";

export type DraftSaveStatus = "idle" | "saved" | "memory-only";

type NotesEditorProps = {
  readonly draftId: string | null;
  readonly title: string;
  readonly body: string;
  readonly updatedAt: string | null;
  readonly saveStatus: DraftSaveStatus;
  readonly storageUnavailable: boolean;
  readonly focusTitleSignal: number;
  readonly onChange: (next: { title: string; body: string }) => void;
  readonly onSave: () => void;
};

export function NotesEditor({
  draftId,
  title,
  body,
  updatedAt,
  saveStatus,
  storageUnavailable,
  focusTitleSignal,
  onChange,
  onSave,
}: NotesEditorProps) {
  const titleId = useId();
  const bodyId = useId();
  const titleInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (focusTitleSignal > 0) {
      titleInputRef.current?.focus();
    }
  }, [focusTitleSignal]);

  const statusText =
    saveStatus === "saved"
      ? "Saved on this device"
      : saveStatus === "memory-only"
        ? "Kept in memory for this session"
        : "Start typing to save a local draft";

  return (
    <section
      className="notes-editor"
      aria-labelledby="notes-editor-heading"
      data-draft-id={draftId ?? "new"}
    >
      <div className="notes-reader-meta">
        <p className="muted notes-reader-folder">
          Local draft
          {updatedAt ? (
            <>
              {" · "}
              <time className="tabular-nums" dateTime={updatedAt}>
                {formatDraftDate(updatedAt)}
              </time>
            </>
          ) : null}
        </p>
        <button
          type="button"
          className="notes-save-button"
          onClick={onSave}
        >
          Save note
        </button>
      </div>

      {storageUnavailable ? (
        <p className="notes-storage-banner" role="status">
          Local storage is unavailable in this browser. Notes you write here stay
          in memory until you leave or refresh.
        </p>
      ) : null}

      <h1 id="notes-editor-heading" className="notes-editor-heading">
        {draftDisplayTitle(title)}
      </h1>

      <form
        className="notes-editor-form"
        onSubmit={(event) => {
          event.preventDefault();
          onSave();
        }}
      >
        <div className="notes-editor-field">
          <label htmlFor={titleId} className="notes-editor-label">
            Title
          </label>
          <input
            ref={titleInputRef}
            id={titleId}
            className="notes-editor-input"
            type="text"
            value={title}
            placeholder="Untitled note"
            onChange={(event) =>
              onChange({ title: event.target.value, body })
            }
          />
        </div>

        <div className="notes-editor-field">
          <label htmlFor={bodyId} className="notes-editor-label">
            Note
          </label>
          <textarea
            id={bodyId}
            className="notes-editor-textarea"
            rows={10}
            value={body}
            placeholder="Write a note…"
            onChange={(event) =>
              onChange({ title, body: event.target.value })
            }
          />
        </div>

        <p className="notes-editor-status" aria-live="polite">
          {statusText}
        </p>
      </form>
    </section>
  );
}
