import Link from "next/link";
import { CopyActionButton } from "@/components/CopyActionButton";
import { profile } from "@/content/profile";

function displayUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

export function ContactCard() {
  return (
    <section className="contact-card" aria-labelledby="contact-heading">
      <header className="contact-identity surface-card">
        <span className="contact-monogram" aria-hidden="true">
          MJ
        </span>
        <div className="contact-identity-text">
          <h1 id="contact-heading">Contact</h1>
          <p className="contact-name">{profile.name}</p>
          <p className="contact-meta">
            {profile.role} · {profile.location}
          </p>
        </div>
      </header>

      <div className="contact-primary surface-card" aria-label="Email actions">
        <div className="contact-email-header">
          <span className="contact-row-label">Email</span>
          <a
            className="nav-link contact-email-link"
            href={`mailto:${profile.email}`}
          >
            {profile.email}
          </a>
        </div>
        <div className="contact-email-actions">
          <a
            className="contact-action-primary"
            href={`mailto:${profile.email}`}
          >
            Send email
          </a>
          <CopyActionButton
            label="Copy email"
            copiedLabel="Email copied"
            fallbackLabel="Email"
            value={profile.email}
          />
        </div>
      </div>

      <dl className="contact-rows surface-card">
        <div className="contact-row">
          <dt className="contact-row-label">GitHub</dt>
          <dd className="contact-row-value">
            <a
              className="nav-link"
              href={profile.githubUrl}
              rel="noopener noreferrer"
            >
              {displayUrl(profile.githubUrl)}
            </a>
          </dd>
        </div>

        <div className="contact-row">
          <dt className="contact-row-label">LinkedIn</dt>
          <dd className="contact-row-value">
            <a
              className="nav-link"
              href={profile.linkedinUrl}
              rel="noopener noreferrer"
            >
              {displayUrl(profile.linkedinUrl)}
            </a>
          </dd>
        </div>

        <div className="contact-row">
          <dt className="contact-row-label">Résumé</dt>
          <dd className="contact-row-value contact-row-links">
            <Link className="nav-link" href={profile.resumePagePath}>
              View résumé page
            </Link>
            <a className="nav-link" href={profile.resumePdfPath}>
              Download Résumé (PDF)
            </a>
          </dd>
        </div>
      </dl>

      <p className="contact-footer">
        <Link className="nav-link" href="/overview/">
          Directory
        </Link>
      </p>
    </section>
  );
}
