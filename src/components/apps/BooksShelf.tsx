"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BOOK_KIND_LABEL, books } from "@/content/books";
import { normalizeSearchText } from "@/content/search";
import type { BookKind, BookRecord } from "@/content/types";

const KIND_FILTERS: ReadonlyArray<{ id: "all" | BookKind; label: string }> = [
  { id: "all", label: "All" },
  { id: "book", label: "Books" },
  { id: "essay", label: "Essays" },
  { id: "paper", label: "Papers" },
];

function matchesQuery(book: BookRecord, query: string): boolean {
  if (!query) {
    return true;
  }
  const haystack = normalizeSearchText(`${book.title} ${book.author}`);
  return query.split(" ").every((word) => haystack.includes(word));
}

export function BooksShelf() {
  const [kind, setKind] = useState<"all" | BookKind>("all");
  const [query, setQuery] = useState("");
  const normalizedQuery = normalizeSearchText(query);

  const visible = useMemo(
    () =>
      books.filter(
        (book) =>
          (kind === "all" || book.kind === kind) &&
          matchesQuery(book, normalizedQuery),
      ),
    [kind, normalizedQuery],
  );

  return (
    <section className="books-shelf" aria-labelledby="books-heading">
      <h1 id="books-heading">Books</h1>
      <p className="muted">Personal shelf of books, essays, and papers.</p>

      <div className="books-controls">
        <div className="books-filters" role="group" aria-label="Filter by kind">
          {KIND_FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              className="books-filter"
              aria-pressed={kind === filter.id}
              onClick={() => setKind(filter.id)}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <label className="books-search">
          <span className="books-search-label">Search by author or title</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
          />
        </label>
      </div>

      {books.length === 0 ? (
        <p className="books-empty">No shelf items are published yet.</p>
      ) : visible.length === 0 ? (
        <p className="books-empty">No matching shelf items.</p>
      ) : (
        <ul className="plain-list books-list">
          {visible.map((book) => (
            <li key={book.id} className="surface-card books-item">
              <p className="muted books-item-kind">{BOOK_KIND_LABEL[book.kind]}</p>
              <h2>
                <Link className="nav-link" href={book.canonicalPath}>
                  {book.title}
                </Link>
              </h2>
              <p>{book.author}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
