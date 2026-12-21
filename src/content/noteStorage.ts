export const NOTES_STORAGE_KEY = "manavos:notes:drafts:v1";

export type LocalNoteDraft = {
  readonly id: string;
  readonly title: string;
  readonly body: string;
  readonly updatedAt: string;
};

export type DraftStorageResult<T> = {
  readonly ok: boolean;
  readonly value: T;
};

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function isValidDraft(entry: unknown): entry is LocalNoteDraft {
  if (!entry || typeof entry !== "object") {
    return false;
  }
  const candidate = entry as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    candidate.id.length > 0 &&
    typeof candidate.title === "string" &&
    typeof candidate.body === "string" &&
    typeof candidate.updatedAt === "string" &&
    candidate.updatedAt.length > 0
  );
}

export function sortDraftsDesc(
  drafts: readonly LocalNoteDraft[],
): LocalNoteDraft[] {
  return drafts
    .slice()
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function readDrafts(): DraftStorageResult<LocalNoteDraft[]> {
  try {
    const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) {
      return { ok: true, value: [] };
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { ok: true, value: [] };
    }
    return {
      ok: true,
      value: sortDraftsDesc(parsed.filter(isValidDraft)),
    };
  } catch {
    return { ok: false, value: [] };
  }
}

export function writeDrafts(drafts: readonly LocalNoteDraft[]): boolean {
  try {
    window.localStorage.setItem(
      NOTES_STORAGE_KEY,
      JSON.stringify(sortDraftsDesc(drafts)),
    );
    return true;
  } catch {
    return false;
  }
}

export function upsertDraft(
  drafts: readonly LocalNoteDraft[],
  next: LocalNoteDraft,
): LocalNoteDraft[] {
  const filtered = drafts.filter((draft) => draft.id !== next.id);
  return sortDraftsDesc([next, ...filtered]);
}

export function createDraftId(): string {
  const suffix = Math.random().toString(36).slice(2, 8);
  return `draft-${Date.now()}-${suffix}`;
}

export function draftDisplayTitle(title: string): string {
  const trimmed = title.trim();
  return trimmed || "Untitled note";
}

export function summarizeDraftBody(body: string): string {
  const firstLine = body
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line.length > 0);
  if (!firstLine) {
    return "Local draft saved on this device.";
  }
  return firstLine.length > 140 ? `${firstLine.slice(0, 137)}…` : firstLine;
}

export function formatDraftDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return DATE_FORMATTER.format(new Date());
  }
  return DATE_FORMATTER.format(parsed);
}
