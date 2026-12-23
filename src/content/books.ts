import type { BookRecord } from "./types";

/**
 * Personal shelf entries. Add only items Manav supplies:
 * title, author, kind, HTTPS source URL, optional Manav-authored note,
 * and exactly one `featuredOnHome` item when the shelf is non-empty.
 * Do not invent reading history or opinions.
 */
export const books: readonly BookRecord[] = [];

const bookById = new Map<string, BookRecord>(books.map((book) => [book.id, book]));
const bookByPath = new Map<string, BookRecord>(
  books.map((book) => [book.canonicalPath, book]),
);

export const BOOK_KIND_LABEL: Record<BookRecord["kind"], string> = {
  book: "Book",
  essay: "Essay",
  paper: "Paper",
};

export function getBookById(id: string): BookRecord | undefined {
  return bookById.get(id);
}

export function getBookByPath(pathname: string): BookRecord | undefined {
  return bookByPath.get(pathname);
}

export function getFeaturedBook(): BookRecord | undefined {
  return books.find((book) => book.featuredOnHome);
}
