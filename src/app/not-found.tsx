import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page-shell">
      <h1>Page not found</h1>
      <p className="muted">The page you requested does not exist.</p>
      <nav className="section-block" aria-label="Recovery links">
        <ul className="plain-list">
          <li>
            <Link className="nav-link" href="/">
              Return Home
            </Link>
          </li>
          <li>
            <Link className="nav-link" href="/projects/">
              Browse Files
            </Link>
          </li>
          <li>
            <Link className="nav-link" href="/contact/">
              Contact
            </Link>
          </li>
          <li>
            <Link className="nav-link" href="/overview/">
              Text view
            </Link>
          </li>
        </ul>
      </nav>
    </main>
  );
}
