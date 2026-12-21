import Link from "next/link";
import { FilesBrowser } from "@/components/apps/FilesBrowser";
import { NotesBrowser } from "@/components/apps/NotesBrowser";
import { CopyActionButton } from "@/components/CopyActionButton";
import { AppToolbar } from "@/components/shell/AppToolbar";
import { profile } from "@/content/profile";
import { getDocumentById, getDocumentsByKind } from "@/content/routes";
import type { RouteRecord } from "@/content/types";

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
          <CopyActionButton
            label="Copy email"
            copiedLabel="Email copied"
            fallbackLabel="Email"
            value={profile.email}
          />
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
        <li>
          <Link className="nav-link" href="/overview/">
            Directory
          </Link>
        </li>
      </ul>
    </section>
  );
}

function CvView() {
  const featuredWork = getDocumentById("agent-observability");
  const princeton = getDocumentById("princeton");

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
          {featuredWork && (
            <li>
              <Link className="nav-link" href={featuredWork.canonicalPath}>
                {featuredWork.title}
              </Link>
            </li>
          )}
          {princeton && (
            <li>
              <Link className="nav-link" href={princeton.canonicalPath}>
                {princeton.title}
              </Link>
            </li>
          )}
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
        {record.kind === "photos" && <PhotosView />}
        {record.kind === "contact" && <ContactView />}
        {record.kind === "cv" && <CvView />}
        {record.kind === "overview" && <OverviewView />}
      </main>
    </div>
  );
}
