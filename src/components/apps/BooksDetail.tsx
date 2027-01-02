import { BooksLibrary } from "@/components/apps/BooksShelf";
import type { BookRecord } from "@/content/types";

export function BooksDetail({ book }: { book: BookRecord }) {
  return <BooksLibrary selected={book} />;
}
