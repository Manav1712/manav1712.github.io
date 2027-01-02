"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  BOOK_KIND_LABEL,
  books,
  sortBooks,
  type BookSortId,
} from "@/content/books";
import { normalizeSearchText } from "@/content/search";
import type { BookKind, BookRecord } from "@/content/types";

const SHELF_STATE_KEY = "manavos.books.shelf";

const KIND_FILTERS: ReadonlyArray<{ id: "all" | BookKind; label: string }> = [
  { id: "all", label: "All" },
  { id: "book", label: "Books" },
  { id: "essay", label: "Essays" },
  { id: "paper", label: "Papers" },
];

const SORT_OPTIONS: ReadonlyArray<{ id: BookSortId; label: string }> = [
  { id: "curated", label: "Curated" },
  { id: "title", label: "Title" },
  { id: "author", label: "Author" },
];

type ShelfState = {
  query: string;
  kind: "all" | BookKind;
  sort: BookSortId;
  scrollY: number;
};

const DEFAULT_SHELF_STATE: ShelfState = {
  query: "",
  kind: "all",
  sort: "curated",
  scrollY: 0,
};

const shelfListeners = new Set<() => void>();
let shelfSnapshot: ShelfState = DEFAULT_SHELF_STATE;
let shelfHydrated = false;

function matchesQuery(book: BookRecord, query: string): boolean {
  if (!query) {
    return true;
  }
  const haystack = normalizeSearchText(
    [
      book.title,
      book.author,
      book.series ?? "",
      book.volume !== undefined ? String(book.volume) : "",
      book.slug.replaceAll("-", " "),
      ...book.aliases,
    ].join(" "),
  );
  return query.split(" ").every((word) => haystack.includes(word));
}

function parseShelfState(raw: string | null): ShelfState {
  if (!raw) {
    return DEFAULT_SHELF_STATE;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<ShelfState>;
    const kind =
      parsed.kind === "book" || parsed.kind === "essay" || parsed.kind === "paper"
        ? parsed.kind
        : "all";
    const sort =
      parsed.sort === "title" || parsed.sort === "author" ? parsed.sort : "curated";
    return {
      query: typeof parsed.query === "string" ? parsed.query : "",
      kind,
      sort,
      scrollY: typeof parsed.scrollY === "number" ? parsed.scrollY : 0,
    };
  } catch {
    return DEFAULT_SHELF_STATE;
  }
}

function emitShelfChange() {
  for (const listener of shelfListeners) {
    listener();
  }
}

function subscribeShelf(listener: () => void) {
  shelfListeners.add(listener);
  return () => {
    shelfListeners.delete(listener);
  };
}

function getShelfSnapshot(): ShelfState {
  if (!shelfHydrated && typeof window !== "undefined") {
    try {
      shelfSnapshot = parseShelfState(sessionStorage.getItem(SHELF_STATE_KEY));
    } catch {
      shelfSnapshot = DEFAULT_SHELF_STATE;
    }
    shelfHydrated = true;
  }
  return shelfSnapshot;
}

function getServerShelfSnapshot(): ShelfState {
  return DEFAULT_SHELF_STATE;
}

function writeShelfState(next: ShelfState) {
  const shouldEmit =
    next.query !== shelfSnapshot.query ||
    next.kind !== shelfSnapshot.kind ||
    next.sort !== shelfSnapshot.sort;
  shelfSnapshot = next;
  shelfHydrated = true;
  try {
    sessionStorage.setItem(SHELF_STATE_KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable; skip persistence.
  }
  if (shouldEmit) {
    emitShelfChange();
  }
}

function BookCover({
  book,
  priority = false,
}: {
  book: BookRecord;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <span className="books-cover">
      {book.coverSrc && !failed ? (
        <Image
          src={book.coverSrc}
          alt=""
          width={300}
          height={450}
          unoptimized
          loading={priority ? "eager" : "lazy"}
          onError={() => setFailed(true)}
        />
      ) : null}
      <span className="books-cover-fallback" aria-hidden="true">
        <span className="books-cover-fallback-title">{book.title}</span>
        <span className="books-cover-fallback-author">{book.author}</span>
      </span>
    </span>
  );
}

export function BookInspector({ book }: { book: BookRecord }) {
  return (
    <article className="books-detail" aria-labelledby="book-heading">
      <BookCover book={book} priority />
      <p className="muted">{BOOK_KIND_LABEL[book.kind]}</p>
      <h1 id="book-heading">{book.title}</h1>
      <p className="books-detail-author">{book.author}</p>
      {book.series && book.volume !== undefined ? (
        <p className="books-detail-volume">
          {book.series}, volume {book.volume}
        </p>
      ) : null}
      {book.sourceUrl && book.sourceLabel ? (
        <p className="section-block">
          <a className="nav-link" href={book.sourceUrl} rel="noopener noreferrer">
            {book.sourceLabel}
          </a>
        </p>
      ) : null}
      {book.note ? <p className="section-block">{book.note}</p> : null}
    </article>
  );
}

export function BooksLibrary({ selected }: { selected?: BookRecord }) {
  const shelf = useSyncExternalStore(
    subscribeShelf,
    getShelfSnapshot,
    getServerShelfSnapshot,
  );
  const normalizedQuery = normalizeSearchText(shelf.query);

  const availableKinds = useMemo(() => {
    const present = new Set(books.map((book) => book.kind));
    return KIND_FILTERS.filter(
      (filter) => filter.id === "all" || present.has(filter.id),
    );
  }, []);

  const visible = useMemo(() => {
    const filtered = books.filter(
      (book) =>
        (shelf.kind === "all" || book.kind === shelf.kind) &&
        matchesQuery(book, normalizedQuery),
    );
    return sortBooks(filtered, shelf.sort);
  }, [normalizedQuery, shelf.kind, shelf.sort]);

  useEffect(() => {
    if (selected) {
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      window.scrollTo(0, getShelfSnapshot().scrollY);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [selected, visible.length]);

  useEffect(() => {
    if (selected) {
      return;
    }
    function onScroll() {
      const current = getShelfSnapshot();
      writeShelfState({
        ...current,
        scrollY: window.scrollY,
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [selected]);

  function updateShelf(patch: Partial<ShelfState>) {
    writeShelfState({
      ...getShelfSnapshot(),
      ...patch,
    });
  }

  function persistBeforeOpen() {
    writeShelfState({
      ...getShelfSnapshot(),
      scrollY: window.scrollY,
    });
  }

  return (
    <div
      className="books-app"
      data-books-view={selected ? "detail" : "library"}
    >
      <section className="books-shelf books-library" aria-labelledby="books-heading">
        {selected ? (
          <h2 id="books-heading" className="books-library-heading">
            Library
          </h2>
        ) : (
          <h1 id="books-heading">Books</h1>
        )}

        <div className="books-toolbar">
          <div className="books-filters" role="group" aria-label="Collections">
            {availableKinds.map((filter) => (
              <button
                key={filter.id}
                type="button"
                className="books-filter"
                aria-pressed={shelf.kind === filter.id}
                onClick={() => updateShelf({ kind: filter.id })}
              >
                {filter.label}
              </button>
            ))}
          </div>
          <label className="books-sort">
            <span className="books-search-label">Sort</span>
            <select
              value={shelf.sort}
              onChange={(event) =>
                updateShelf({ sort: event.target.value as BookSortId })
              }
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="books-search">
            <span className="books-search-label">Search by author or title</span>
            <input
              type="search"
              value={shelf.query}
              onChange={(event) => updateShelf({ query: event.target.value })}
              autoComplete="off"
              placeholder="Search by author or title"
            />
          </label>
        </div>

        {books.length === 0 ? (
          <p className="books-empty">No shelf items are published yet.</p>
        ) : visible.length === 0 ? (
          <p className="books-empty">No matching shelf items.</p>
        ) : (
          <ul className="plain-list books-grid">
            {visible.map((book) => {
              const current = selected?.id === book.id;
              return (
                <li key={book.id} className="books-item">
                  <Link
                    className="books-cover-link"
                    href={book.canonicalPath}
                    aria-current={current ? "page" : undefined}
                    onClick={persistBeforeOpen}
                  >
                    <BookCover book={book} />
                    <span className="books-item-title">{book.title}</span>
                    <span className="books-item-author">{book.author}</span>
                    {book.volume !== undefined ? (
                      <span className="books-item-volume">Vol. {book.volume}</span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {selected ? (
        <aside className="books-inspector" aria-label="Selected book">
          <BookInspector book={selected} />
        </aside>
      ) : null}
    </div>
  );
}

export function BooksShelf() {
  return <BooksLibrary />;
}
