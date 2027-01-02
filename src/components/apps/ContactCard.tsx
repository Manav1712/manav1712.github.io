import Link from "next/link";
import { CopyActionButton } from "@/components/CopyActionButton";
import { profile } from "@/content/profile";
import "@/app/contact.css";

export function ContactCard() {
  return (
    <section className="contact-sheet" aria-labelledby="contact-heading">
      <header className="contact-identity">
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

      <div className="contact-email-block">
        <p className="contact-row-label">Email</p>
        <p className="contact-email-address">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </p>
        <div className="contact-email-actions">
          <a className="contact-action-primary" href={`mailto:${profile.email}`}>
            Email
          </a>
          <CopyActionButton
            label="Copy"
            copiedLabel="Email copied"
            fallbackLabel="Email"
            value={profile.email}
          />
        </div>
      </div>

      <dl className="contact-rows">
        <div className="contact-row">
          <dt className="contact-row-label">GitHub</dt>
          <dd className="contact-row-value">
            <a
              className="nav-link"
              href={profile.githubUrl}
              rel="noopener noreferrer"
            >
              GitHub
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
              LinkedIn
            </a>
          </dd>
        </div>

        <div className="contact-row">
          <dt className="contact-row-label">Résumé</dt>
          <dd className="contact-row-value">
            <Link className="nav-link" href={profile.resumePagePath}>
              Résumé
            </Link>
          </dd>
        </div>
      </dl>
    </section>
  );
}
