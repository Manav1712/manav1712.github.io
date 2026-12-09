import Link from "next/link";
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

      {document.sections.map((section) => (
        <section key={section.heading} className="section-block">
          <h2>{section.heading}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
      ))}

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
