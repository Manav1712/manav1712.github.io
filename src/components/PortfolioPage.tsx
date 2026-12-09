import Link from "next/link";
import { AppToolbar } from "@/components/shell/AppToolbar";
import { profile } from "@/content/profile";
import { getDocumentsByKind, getRelatedDocuments } from "@/content/routes";
import type { DocumentRecord, RouteRecord } from "@/content/types";

function FilesIndexView() {
  const projects = getDocumentsByKind("project");

  return (
    <section id="work" aria-labelledby="files-heading">
      <h1 id="files-heading">Files</h1>
      <p className="muted">
        Featured engineering work, case studies, and downloadable résumé.
      </p>

      <section className="section-block" aria-labelledby="featured-work-heading">
        <h2 id="featured-work-heading">Featured Work</h2>
        <ul className="plain-list">
          {projects.map((project) => (
            <li key={project.id} className="surface-card">
              <h3>
                <Link className="nav-link" href={project.canonicalPath}>
                  {project.title}
                </Link>
              </h3>
              <p className="muted">{project.summary}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="section-block" aria-labelledby="files-resume-heading">
        <h2 id="files-resume-heading">Documents</h2>
        <ul className="plain-list">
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
        </ul>
      </section>
    </section>
  );
}

function NotesIndexView() {
  const notes = getDocumentsByKind("note");

  return (
    <section aria-labelledby="notes-heading">
      <h1 id="notes-heading">Notes</h1>
      <p className="muted">Short engineering notes and architectural decisions.</p>
      <ul className="plain-list">
        {notes.map((note) => (
          <li key={note.id} className="surface-card">
            <h2>
              <Link className="nav-link" href={note.canonicalPath}>
                {note.title}
              </Link>
            </h2>
            <p className="muted">{note.summary}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function DocumentView({ document }: { document: DocumentRecord }) {
  const relatedDocuments = getRelatedDocuments(document);

  return (
    <article>
      <h1>{document.title}</h1>
      <p className="muted">{document.summary}</p>

      {document.traceSummary && (
        <section className="section-block surface-card" aria-labelledby="trace-summary-heading">
          <p className="muted">{document.traceSummary.disclaimer}</p>
          <h2 id="trace-summary-heading">{document.traceSummary.question}</h2>
          <p className="tabular-nums">
            Total wall-clock request time: {document.traceSummary.totalMs} ms
          </p>
          <ul className="plain-list">
            {document.traceSummary.rows.map((row) => (
              <li key={row.id} className="tabular-nums">
                <strong>{row.label}</strong> ({row.startMs}–{row.endMs} ms,{" "}
                {row.endMs - row.startMs} ms): {row.detail}
              </li>
            ))}
          </ul>
        </section>
      )}

      {document.sections.map((section) => (
        <section key={section.heading} className="section-block">
          <h2>{section.heading}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      ))}

      {relatedDocuments.length > 0 && (
        <nav className="section-block" aria-label="Related reading">
          <h2>Related</h2>
          <ul className="plain-list">
            {relatedDocuments.map((related) => (
              <li key={related.id}>
                <Link className="nav-link" href={related.canonicalPath}>
                  {related.title}
                </Link>
                <span className="muted"> — {related.summary}</span>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </article>
  );
}

function PhotosView() {
  return (
    <section aria-labelledby="photos-heading">
      <h1 id="photos-heading">Photos</h1>
      <p className="muted">
        Outside work — curated personal photography and captions are scheduled for Milestone 5.
      </p>
      <div className="surface-card section-block">
        <h2>Album preview</h2>
        <p className="muted">
          6–9 personal photographs with captions and a full-screen contain-fit viewer will live here.
        </p>
      </div>
    </section>
  );
}

function ContactView() {
  return (
    <section aria-labelledby="contact-heading">
      <h1 id="contact-heading">Contact</h1>
      <p>
        <strong>{profile.name}</strong> — {profile.role}
      </p>
      <p className="muted">{profile.location}</p>
      <ul className="plain-list">
        <li>
          Email:{" "}
          <a className="nav-link" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
        </li>
        <li>
          GitHub:{" "}
          <a
            className="nav-link"
            href={profile.githubUrl}
            rel="noopener noreferrer"
          >
            {profile.githubUrl}
          </a>
        </li>
        <li>
          LinkedIn:{" "}
          <a
            className="nav-link"
            href={profile.linkedinUrl}
            rel="noopener noreferrer"
          >
            {profile.linkedinUrl}
          </a>
        </li>
        <li>
          Résumé:{" "}
          <Link className="nav-link" href={profile.resumePagePath}>
            View résumé page
          </Link>{" "}
          /{" "}
          <a className="nav-link" href={profile.resumePdfPath}>
            Download Résumé (PDF)
          </a>
        </li>
      </ul>
    </section>
  );
}

function CvView() {
  return (
    <section aria-labelledby="cv-heading">
      <h1 id="cv-heading">Résumé</h1>
      <p>
        <strong>{profile.name}</strong> — {profile.headline}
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
        <strong>{profile.name}</strong> — {profile.headline}
      </p>

      <nav className="section-block" aria-label="All portfolio destinations">
        <h2>Featured Work</h2>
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

        <h2>Photos</h2>
        <ul className="plain-list">
          <li>
            <Link className="nav-link" href="/photos/">
              Photos album
            </Link>
            <span className="muted"> — Outside work photography.</span>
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
  return (
    <div className="app-screen">
      <AppToolbar record={record} />
      <main className="page-shell">
        {record.kind === "files-index" && <FilesIndexView />}
        {record.kind === "notes-index" && <NotesIndexView />}
        {record.kind === "photos" && <PhotosView />}
        {record.kind === "document" && <DocumentView document={record.document} />}
        {record.kind === "contact" && <ContactView />}
        {record.kind === "cv" && <CvView />}
        {record.kind === "overview" && <OverviewView />}
      </main>
    </div>
  );
}
