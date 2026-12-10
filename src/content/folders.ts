import type { FileFolderId } from "./types";

export type FileFolderRecord = {
  readonly id: FileFolderId;
  readonly label: string;
  readonly emptyState: string;
};

export const fileFolders: readonly FileFolderRecord[] = [
  {
    id: "featured-work",
    label: "Featured Work",
    emptyState: "Nothing in Featured Work yet.",
  },
  {
    id: "research",
    label: "Research",
    emptyState: "Nothing in Research yet.",
  },
  {
    id: "archive",
    label: "Archive",
    emptyState: "Nothing in Archive yet.",
  },
];

const folderIds = new Set<string>(fileFolders.map((folder) => folder.id));

export function isFileFolderId(value: string | undefined): value is FileFolderId {
  return value !== undefined && folderIds.has(value);
}
