import Link from "next/link";
import { BooksDetail } from "@/components/apps/BooksDetail";
import { BooksShelf } from "@/components/apps/BooksShelf";
import { CalculatorApp } from "@/components/apps/CalculatorApp";
import { ContactCard } from "@/components/apps/ContactCard";
import { FilesBrowser } from "@/components/apps/FilesBrowser";
import { NotesBrowser } from "@/components/apps/NotesBrowser";
import { AppToolbar } from "@/components/shell/AppToolbar";
import { profile } from "@/content/profile";
import { getDocumentById, getDocumentsByKind } from "@/content/routes";
import type { LegacyPageRecord, RouteRecord } from "@/content/types";

function LegacyPageView({ page }: { page: LegacyPageRecord }) {
  return (
    <article aria-labelledby="legacy-heading">
      <p className="muted">
        {page.eyebrow}
        {page.dateLabel ? ` · ${page.dateLabel}` : ""}
      </p>
      <h1 id="legacy-heading">{page.title}</h1>
      <p>{page.intro}</p>

      {page.canonicalTarget && (
        <p className="section-block">
          <Link className="nav-link" href={page.canonicalTarget}>
            {page.canonicalTargetLabel ?? "Open canonical entry"}
          </Link>
        </p>
      )}

      {page.sections.map((section, index) => {
        const headingId = section.id
          ? `${section.id}-heading`
          : `${page.id}-section-${index}`;
        return (
          <section
            key={section.heading}
            id={section.id}
            className="section-block surface-card"
            aria-labelledby={headingId}
          >
            <h2 id={headingId}>{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.internalLinks && section.internalLinks.length > 0 && (
              <ul className="plain-list">
                {section.internalLinks.map((link) => (
                  <li key={link.href}>
                    <Link className="nav-link" href={link.href}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}

      {page.externalLinks && page.externalLinks.length > 0 && (
        <section
          className="section-block"
          aria-labelledby="legacy-external-links-heading"
        >
          <h2 id="legacy-external-links-heading">Public links</h2>
          <ul className="plain-list">
            {page.externalLinks.map((link) => (
              <li key={link.href}>
                <a
                  className="nav-link"
                  href={link.href}
                  rel="noopener noreferrer"
                >
                  {link.label}
                </a>
                {link.description && (
                  <span className="muted"> — {link.description}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {page.relatedLinks && page.relatedLinks.length > 0 && (
        <nav className="section-block" aria-label="Related destinations">
          <h2>Related</h2>
          <ul className="plain-list">
            {page.relatedLinks.map((link) => (
              <li key={link.href}>
                <Link className="nav-link" href={link.href}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </article>
  );
}

function CvView() {
  const princeton = getDocumentById("princeton");

  return (
    <section aria-labelledby="cv-heading">
      <h1 id="cv-heading">Résumé</h1>
      <p>
        <strong>{profile.name}</strong> — {profile.role}
      </p>
      <p>
        <a className="nav-link" href={profile.resumePdfPath}>
          Download Résumé (PDF)
        </a>
      </p>
      <nav className="section-block" aria-label="Résumé destinations">
        <h2>Related links</h2>
        <ul className="plain-list">
          <li>
            <Link className="nav-link" href="/projects/">
              Browse Files
            </Link>
          </li>
          {princeton && (
            <li>
              <Link className="nav-link" href={princeton.canonicalPath}>
                {princeton.title}
              </Link>
            </li>
          )}
          <li>
            <Link className="nav-link" href="/notes/">
              Browse Notes
            </Link>
          </li>
          <li>
            <Link className="nav-link" href="/contact/">
              Contact {profile.name}
            </Link>
          </li>
        </ul>
      </nav>
    </section>
  );
}

function OverviewView() {
  const projects = getDocumentsByKind("project");
  const notes = getDocumentsByKind("note");

  return (
    <section aria-labelledby="overview-heading">
      <h1 id="overview-heading">Text view</h1>
      <p>
        <strong>{profile.name}</strong> — {profile.role}
      </p>

      <nav className="section-block" aria-label="All portfolio destinations">
        <h2>Files</h2>
        <ul className="plain-list">
          <li>
            <Link className="nav-link" href="/projects/">
              Files index
            </Link>
          </li>
          {projects.map((project) => (
            <li key={project.id}>
              <Link className="nav-link" href={project.canonicalPath}>
                {project.title}
              </Link>
              <span className="muted"> — {project.summary}</span>
            </li>
          ))}
        </ul>

        <h2>Notes</h2>
        <ul className="plain-list">
          <li>
            <Link className="nav-link" href="/notes/">
              Notes index
            </Link>
          </li>
          {notes.map((note) => (
            <li key={note.id}>
              <Link className="nav-link" href={note.canonicalPath}>
                {note.title}
              </Link>
              <span className="muted"> — {note.summary}</span>
            </li>
          ))}
        </ul>

        <h2>Apps</h2>
        <ul className="plain-list">
          <li>
            <Link className="nav-link" href="/calculator/">
              Calculator
            </Link>
            <span className="muted"> — Interactive calculator with keyboard and percentage support.</span>
          </li>
          <li>
            <Link className="nav-link" href="/photo-booth/">
              Photo Booth
            </Link>
            <span className="muted"> — Single photo or timed three-shot strip on this device.</span>
          </li>
          <li>
            <Link className="nav-link" href="/neural-lab/">
              Neural Lab
            </Link>
            <span className="muted"> — Train a linear model or a small hidden-layer network.</span>
          </li>
          <li>
            <Link className="nav-link" href="/arcade/">
              Arcade
            </Link>
            <span className="muted"> — Play Ridge Run, a short original platformer.</span>
          </li>
          <li>
            <Link className="nav-link" href="/books/">
              Books
            </Link>
            <span className="muted"> — Personal shelf of books, essays, and papers.</span>
          </li>
        </ul>

        <h2>Contact & Résumé</h2>
        <ul className="plain-list">
          <li>
            <Link className="nav-link" href="/contact/">
              Contact card
            </Link>
          </li>
          <li>
            <a className="nav-link" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
          </li>
          <li>
            <Link className="nav-link" href={profile.resumePagePath}>
              Résumé page
            </Link>
          </li>
          <li>
            <a className="nav-link" href={profile.resumePdfPath}>
              Download Résumé (PDF)
            </a>
          </li>
          <li>
            <a
              className="nav-link"
              href={profile.githubUrl}
              rel="noopener noreferrer"
            >
              GitHub
            </a>
          </li>
        </ul>
      </nav>
    </section>
  );
}

export function PortfolioPage({ record }: { record: RouteRecord }) {
  if (record.kind === "files-index") {
    return <FilesBrowser />;
  }

  if (record.kind === "document" && record.document.kind === "project") {
    return <FilesBrowser activeDocument={record.document} />;
  }

  if (record.kind === "notes-index") {
    return <NotesBrowser />;
  }

  if (record.kind === "document" && record.document.kind === "note") {
    return <NotesBrowser activeDocument={record.document} />;
  }

  return (
    <div className="app-screen">
      <AppToolbar record={record} />
      <main className="page-shell">
        {record.kind === "calculator" && <CalculatorApp />}
        {record.kind === "books-index" && <BooksShelf />}
        {record.kind === "book" && <BooksDetail book={record.book} />}
        {record.kind === "legacy" && <LegacyPageView page={record.legacy} />}
        {record.kind === "contact" && <ContactCard />}
        {record.kind === "cv" && <CvView />}
        {record.kind === "overview" && <OverviewView />}
      </main>
    </div>
  );
}
