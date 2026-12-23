import Link from "next/link";
import { getFeaturedBook } from "@/content/books";

export function BooksWidget() {
  const featured = getFeaturedBook();
  const href = featured?.canonicalPath ?? "/books/";

  return (
    <Link
      className="home-widget home-widget--books"
      href={href}
      data-launch-id="widget-desk-books"
      data-home-page="desk"
    >
      <span className="widget-notes-bar widget-notes-bar--books" aria-hidden="true" />
      <div className="widget-body">
        <span className="widget-eyebrow widget-eyebrow--books">Books</span>
        {featured ? (
          <>
            <h2 className="widget-play-title">{featured.title}</h2>
            <p className="widget-profile-headline">{featured.author}</p>
          </>
        ) : (
          <h2 className="widget-play-title">Open shelf</h2>
        )}
        <span className="widget-footer-hint widget-footer-hint--books">
          {featured ? "Open item" : "Open shelf"}
        </span>
      </div>
    </Link>
  );
}
