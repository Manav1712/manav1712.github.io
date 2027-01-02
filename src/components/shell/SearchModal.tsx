"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import {
  defaultSearchSuggestions,
  groupSearchItems,
  rankSearchItems,
} from "@/content/search";
import type { SearchItem } from "@/content/types";
import "../../app/search.css";

export type SearchModalProps = {
  open: boolean;
  onClose: (options?: { restoreFocus?: boolean }) => void;
  onSelect: (route: string) => void;
  opener: HTMLElement | null;
};

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const nodes = container.querySelectorAll<HTMLElement>(
    'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
  );
  return Array.from(nodes).filter(
    (el) => !el.hasAttribute("disabled") && el.getAttribute("aria-hidden") !== "true",
  );
}

function resultCountLabel(count: number): string {
  if (count === 0) {
    return "No matches";
  }
  if (count === 1) {
    return "1 result";
  }
  return `${count} results`;
}

function SearchResultLink({
  item,
  active,
  onActivate,
  onHover,
}: {
  item: SearchItem;
  active: boolean;
  onActivate: (event: ReactMouseEvent<HTMLAnchorElement>, route: string) => void;
  onHover: () => void;
}) {
  return (
    <Link
      href={item.route}
      className={`search-result-link${active ? " search-result-link--active" : ""}`}
      aria-current={active ? "true" : undefined}
      onClick={(event) => onActivate(event, item.route)}
      onMouseEnter={onHover}
    >
      {item.iconSrc ? (
        <span className="search-result-icon">
          <Image src={item.iconSrc} alt="" width={32} height={32} />
        </span>
      ) : null}
      <span className="search-result-copy">
        <span className="search-result-title">{item.title}</span>
        {item.detail ? (
          <span className="search-result-detail">{item.detail}</span>
        ) : null}
      </span>
    </Link>
  );
}

export function SearchModal({ open, onClose, onSelect, opener }: SearchModalProps) {
  const titleId = useId();
  const liveId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [sessionOpen, setSessionOpen] = useState(open);
  const [indexedQuery, setIndexedQuery] = useState(query);

  // Reset local UI state when the controlled `open` flag flips (render-time sync).
  if (open !== sessionOpen) {
    setSessionOpen(open);
    setQuery("");
    setActiveIndex(0);
    setIndexedQuery("");
  } else if (query !== indexedQuery) {
    setIndexedQuery(query);
    setActiveIndex(0);
  }

  const trimmed = query.trim();
  const isEmptyQuery = trimmed.length === 0;
  const rankedResults: readonly SearchItem[] = isEmptyQuery
    ? defaultSearchSuggestions
    : rankSearchItems(trimmed);
  const groupedResults = useMemo(
    () => (isEmptyQuery ? [] : groupSearchItems(rankedResults)),
    [isEmptyQuery, rankedResults],
  );
  const results: readonly SearchItem[] = isEmptyQuery
    ? rankedResults
    : groupedResults.flatMap((group) => group.items);
  const hasResults = results.length > 0;
  const safeActiveIndex =
    hasResults && activeIndex >= results.length ? 0 : activeIndex;
  const showGroups = !isEmptyQuery && groupedResults.length > 1;

  useEffect(() => {
    if (!open) {
      return;
    }
    const frame = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (typeof window === "undefined" || !window.visualViewport) {
      return;
    }

    const viewport = window.visualViewport;

    function syncViewportHeight() {
      if (!panelRef.current || !viewport) {
        return;
      }
      panelRef.current.style.setProperty(
        "--search-viewport-height",
        `${viewport.height}px`,
      );
      panelRef.current.dataset.compact = viewport.height <= 420 ? "true" : "false";
    }

    syncViewportHeight();
    viewport.addEventListener("resize", syncViewportHeight);
    viewport.addEventListener("scroll", syncViewportHeight);
    return () => {
      viewport.removeEventListener("resize", syncViewportHeight);
      viewport.removeEventListener("scroll", syncViewportHeight);
    };
  }, [open]);

  if (!open) {
    return null;
  }

  function closeWithFocusRestore() {
    onClose({ restoreFocus: true });
    if (opener && document.contains(opener)) {
      requestAnimationFrame(() => {
        if (document.contains(opener)) {
          opener.focus();
        }
      });
    }
  }

  function activateResult(route: string) {
    onSelect(route);
  }

  function handleResultClick(
    event: ReactMouseEvent<HTMLAnchorElement>,
    route: string,
  ) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    activateResult(route);
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeWithFocusRestore();
      return;
    }

    if (event.key === "Tab") {
      const container = panelRef.current;
      if (!container) {
        return;
      }
      const focusable = getFocusableElements(container);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (active === first || !container.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !container.contains(active)) {
        event.preventDefault();
        first.focus();
      }
      return;
    }

    if (!hasResults) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => {
        const current = index >= results.length ? 0 : index;
        return (current + 1) % results.length;
      });
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => {
        const current = index >= results.length ? 0 : index;
        return (current - 1 + results.length) % results.length;
      });
      return;
    }

    if (event.key === "Enter") {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "A" || target.tagName === "BUTTON")) {
        return;
      }
      event.preventDefault();
      const item = results[safeActiveIndex] ?? results[0];
      if (item) {
        activateResult(item.route);
      }
    }
  }

  const liveMessage = isEmptyQuery
    ? "Four apps"
    : resultCountLabel(results.length);

  return (
    <div className="search-overlay" onKeyDown={handleKeyDown}>
      <div
        className="search-backdrop"
        aria-hidden="true"
        onClick={closeWithFocusRestore}
      />
      <div
        ref={panelRef}
        className="search-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-global-search="true"
      >
        <div className="search-panel-header">
          <h2 id={titleId} className="search-panel-title">
            Search
          </h2>
          <button
            type="button"
            className="search-cancel"
            onClick={closeWithFocusRestore}
          >
            Cancel
          </button>
        </div>

        <div className="search-input-row">
          <label className="search-input-label" htmlFor="manavos-search-input">
            Search ManavOS
          </label>
          <div className="search-input-shell">
            <svg
              className="search-input-icon"
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.75" />
              <path
                d="M12.75 12.75L16.5 16.5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
            <input
              ref={inputRef}
              id="manavos-search-input"
              className="search-input"
              type="search"
              value={query}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder="Search apps, documents, books…"
              aria-controls="manavos-search-results"
              aria-describedby={liveId}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query.length > 0 ? (
              <button
                type="button"
                className="search-clear"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
              >
                Clear
              </button>
            ) : null}
          </div>
        </div>

        <div
          id={liveId}
          className="search-live"
          aria-live="polite"
          aria-atomic="true"
        >
          {liveMessage}
        </div>

        <div className="search-results-scroll">
          {isEmptyQuery ? (
            <ul
              id="manavos-search-results"
              className="search-empty-apps"
              role="list"
            >
              {results.map((item, index) => (
                <li key={item.id} className="search-empty-app">
                  <Link
                    href={item.route}
                    className={`search-empty-app-link search-result-link${index === safeActiveIndex ? " search-result-link--active" : ""}`}
                    aria-current={index === safeActiveIndex ? "true" : undefined}
                    onClick={(event) => handleResultClick(event, item.route)}
                    onMouseEnter={() => setActiveIndex(index)}
                  >
                    {item.iconSrc ? (
                      <span className="search-empty-app-icon">
                        <Image src={item.iconSrc} alt="" width={56} height={56} />
                      </span>
                    ) : null}
                    <span className="search-result-title">{item.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : hasResults ? (
            <div id="manavos-search-results" className="search-results-groups">
              {(showGroups ? groupedResults : [{ group: "apps" as const, label: "", items: results }]).map(
                (group) => (
                  <section key={group.group} className="search-result-group">
                    {showGroups ? (
                      <p className="search-results-label">{group.label}</p>
                    ) : null}
                    <ul className="search-results" role="list">
                      {group.items.map((item) => {
                        const index = results.findIndex((entry) => entry.id === item.id);
                        return (
                          <li key={item.id} className="search-result-item">
                            <SearchResultLink
                              item={item}
                              active={index === safeActiveIndex}
                              onActivate={handleResultClick}
                              onHover={() => setActiveIndex(index)}
                            />
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ),
              )}
            </div>
          ) : (
            <div className="search-empty" id="manavos-search-results">
              <p className="search-empty-title">No matches</p>
              <p className="search-empty-copy">Try a different app, document, or book.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
