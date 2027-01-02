import Link from "next/link";
import { fileFolderById } from "@/content/folders";
import { getRelatedDocuments } from "@/content/routes";
import type { DocumentRecord } from "@/content/types";

function researchAttribution(document: DocumentRecord): string | undefined {
  const source = document.sections
    .flatMap((section) => section.paragraphs)
    .join(" ");
  if (
    /Princeton Research Computing/i.test(source) &&
    /Professor Bartolomeo Stellato/i.test(source)
  ) {
    return "Princeton Research Computing · Professor Bartolomeo Stellato";
  }
  return undefined;
}

export function DocumentBody({
  document,
  presentation = "default",
}: {
  document: DocumentRecord;
  presentation?: "default" | "files";
}) {
  const relatedDocuments = getRelatedDocuments(document);
  const filesHeader = presentation === "files" && document.kind === "project";
  const folder = document.folder ? fileFolderById(document.folder) : undefined;
  const attribution = filesHeader ? researchAttribution(document) : undefined;

  return (
    <article className="document-body">
      {filesHeader ? (
        <header className="files-document-header">
          {folder ? (
            <p className="files-document-kicker">{folder.label}</p>
          ) : null}
          <h1>{document.title}</h1>
          <p className="muted">{document.summary}</p>
          {attribution ? (
            <p className="files-document-attribution">{attribution}</p>
          ) : null}
          {document.externalLinks && document.externalLinks.length > 0 ? (
            <nav
              className="files-document-links"
              aria-label="Document links"
            >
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
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </header>
      ) : (
        <>
          <h1>{document.title}</h1>
          <p className="muted">{document.summary}</p>
        </>
      )}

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

      {!filesHeader &&
        document.externalLinks &&
        document.externalLinks.length > 0 && (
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
