import Link from "next/link";
import { TraceTimeline } from "@/components/trace/TraceTimeline";
import { getRelatedDocuments } from "@/content/routes";
import type { DocumentRecord } from "@/content/types";

export function DocumentBody({ document }: { document: DocumentRecord }) {
  const relatedDocuments = getRelatedDocuments(document);

  return (
    <article className="document-body">
      <h1>{document.title}</h1>
      <p className="muted">{document.summary}</p>

      {document.decisionLead && (
        <section className="decision-lead" aria-label="Decision">
          <h2>Role</h2>
          <p>{document.decisionLead.role}</p>
          <h2>Constraint</h2>
          <p>{document.decisionLead.constraint}</p>
          <h2>Decision</h2>
          <p>{document.decisionLead.decision}</p>
          <h2>Outcome</h2>
          <p>{document.decisionLead.outcome}</p>
        </section>
      )}

      {document.traceFixtureId && <TraceTimeline />}

      {document.sections.map((section) => (
        <section key={section.heading} className="section-block">
          <h2>{section.heading}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      ))}

      {document.externalLinks && document.externalLinks.length > 0 && (
        <nav className="section-block" aria-label="External links">
          <h2>External links</h2>
          <ul className="plain-list">
            {document.externalLinks.map((link) => (
              <li key={link.href}>
                <a
                  className="nav-link"
                  href={link.href}
                  rel="noopener noreferrer"
                >
                  {link.label}
                </a>
                {link.description ? (
                  <span className="muted"> — {link.description}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </nav>
      )}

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
