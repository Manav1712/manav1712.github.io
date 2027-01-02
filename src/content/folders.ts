import type { FileFolderId, NoteFolderId, NoteFolderRecord } from "./types";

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

export const noteFolders: readonly NoteFolderRecord[] = [
  {
    id: "engineering",
    label: "Engineering",
    emptyState: "Nothing in Engineering yet.",
  },
  {
    id: "outside-work",
    label: "Outside Work",
    emptyState: "Nothing in Outside Work yet.",
  },
];

const fileFolderIds = new Set<string>(fileFolders.map((folder) => folder.id));
const noteFolderIds = new Set<string>(noteFolders.map((folder) => folder.id));

export function isFileFolderId(value: string | undefined): value is FileFolderId {
  return value !== undefined && fileFolderIds.has(value);
}

export function fileFolderById(id: FileFolderId): FileFolderRecord {
  return fileFolders.find((folder) => folder.id === id) ?? fileFolders[0];
}

export function fileFolderHashId(hash: string): FileFolderId | undefined {
  const value = hash.startsWith("#") ? hash.slice(1) : hash;
  return isFileFolderId(value) ? value : undefined;
}

export function defaultFileFolderId(
  itemCountByFolder: Readonly<Partial<Record<FileFolderId, number>>>,
): FileFolderId {
  const nonempty = fileFolders.find(
    (folder) => (itemCountByFolder[folder.id] ?? 0) > 0,
  );
  return nonempty?.id ?? fileFolders[0].id;
}

export function fileFolderIndexHref(folderId: FileFolderId): string {
  return `/projects/#${folderId}`;
}

export function fileFolderFromDocumentHref(folderId: FileFolderId): string {
  return `/projects/#${folderId}`;
}

export function isNoteFolderId(value: string | undefined): value is NoteFolderId {
  return value !== undefined && noteFolderIds.has(value);
}
