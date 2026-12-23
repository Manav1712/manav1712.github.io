import { BOOK_KIND_LABEL } from "@/content/books";
import type { BookRecord } from "@/content/types";

export function BooksDetail({ book }: { book: BookRecord }) {
  return (
    <article className="books-detail" aria-labelledby="book-heading">
      <p className="muted">{BOOK_KIND_LABEL[book.kind]}</p>
      <h1 id="book-heading">{book.title}</h1>
      <p>{book.author}</p>
      <p className="section-block">
        <a className="nav-link" href={book.sourceUrl} rel="noopener noreferrer">
          {book.sourceLabel}
        </a>
      </p>
      {book.note ? <p className="section-block">{book.note}</p> : null}
    </article>
  );
}
