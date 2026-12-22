export const PHOTO_BOOTH_STORAGE_KEY = "manavos:photo-booth:saves:v1";

const MAX_SAVES = 6;

export type PhotoBoothSave = {
  readonly id: string;
  readonly kind: "single" | "strip";
  readonly createdAt: string;
  readonly image: string;
};

function isSave(entry: unknown): entry is PhotoBoothSave {
  if (!entry || typeof entry !== "object") {
    return false;
  }
  const candidate = entry as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    candidate.id.length > 0 &&
    (candidate.kind === "single" || candidate.kind === "strip") &&
    typeof candidate.createdAt === "string" &&
    typeof candidate.image === "string" &&
    candidate.image.startsWith("data:image/")
  );
}

function readSaves(): PhotoBoothSave[] {
  try {
    const raw = window.localStorage.getItem(PHOTO_BOOTH_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isSave);
  } catch {
    return [];
  }
}

export function rememberStrip(save: PhotoBoothSave): boolean {
  try {
    const next = [save, ...readSaves().filter((item) => item.id !== save.id)].slice(
      0,
      MAX_SAVES,
    );
    window.localStorage.setItem(PHOTO_BOOTH_STORAGE_KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}
