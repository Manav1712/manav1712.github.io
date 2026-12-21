import Link from "next/link";
import { SearchTriggerButton } from "@/components/shell/SearchTriggerButton";
import type { RouteRecord } from "@/content/types";

export function AppToolbar({ record }: { record: RouteRecord }) {
  const showParentLink = record.parentPath !== "/";
  const showOverviewLink = record.kind !== "overview";

  return (
    <header className="app-toolbar">
      <div className="app-toolbar-inner">
        <nav className="app-toolbar-nav" aria-label="Page navigation">
          <div className="app-toolbar-group">
            <Link className="toolbar-btn toolbar-btn--home" href="/">
              Home
            </Link>
            {showParentLink && (
              <Link className="toolbar-btn" href={record.parentPath}>
                Back to {record.parentLabel}
              </Link>
            )}
          </div>

          <span className="app-toolbar-title" aria-hidden="true">
            {record.title}
          </span>

          <div className="app-toolbar-group app-toolbar-group--end">
            <SearchTriggerButton variant="toolbar" />
            {showOverviewLink && (
              <Link className="toolbar-btn toolbar-btn--muted" href="/overview/">
                Text view
              </Link>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
