import Link from "next/link";
import { SearchTriggerButton } from "@/components/shell/SearchTriggerButton";
import type { RouteRecord } from "@/content/types";

/**
 * Shared app frame contract (V1):
 * - App identity comes from RouteRecord / AppRecord: kind or app id, canonicalPath, title.
 * - Compact toolbar always exposes Home (`href="/"`) and global Search.
 * - Optional parent link is a Back action for nested routes, not a second Home.
 * - Optional leading sidebar belongs to the app (`.app-sidebar`); the shell only
 *   reserves the content area (`.app-content` / `main`).
 * - Launch/return uses existing ShellController memory: `[data-launch-id]` and
 *   `[data-home-page]` restore the originating icon and Home page.
 * - Search indexes apps, documents, and every book from `src/content/books.ts`.
 */
export function AppToolbar({ record }: { record: RouteRecord }) {
  const showParentLink = record.parentPath !== "/";

  return (
    <header className="app-toolbar" data-app-toolbar>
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

          <span className="app-toolbar-title">{record.title}</span>

          <div className="app-toolbar-group app-toolbar-group--end">
            <SearchTriggerButton variant="toolbar" />
          </div>
        </nav>
      </div>
    </header>
  );
}
