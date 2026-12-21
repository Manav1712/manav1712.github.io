"use client";

import type { MouseEvent } from "react";
import { useShellOptional } from "./ShellContext";
import "../../app/search.css";

type SearchTriggerButtonProps = {
  variant: "home-pill" | "toolbar";
};

export function SearchTriggerButton({ variant }: SearchTriggerButtonProps) {
  const shell = useShellOptional();
  const inactive = !shell;

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (!shell) {
      return;
    }
    shell.openSearch(event.currentTarget);
  }

  if (variant === "home-pill") {
    return (
      <button
        type="button"
        className={`home-pill search-trigger search-trigger--home${inactive ? " search-trigger--inactive" : ""}`}
        aria-label="Search"
        aria-disabled={inactive || undefined}
        onClick={handleClick}
      >
        Search
      </button>
    );
  }

  return (
    <button
      type="button"
      className={`toolbar-btn search-trigger search-trigger--toolbar${inactive ? " search-trigger--inactive" : ""}`}
      aria-label="Search"
      aria-disabled={inactive || undefined}
      onClick={handleClick}
    >
      <svg
        className="search-trigger-icon"
        width="20"
        height="20"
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
      <span className="search-trigger-label">Search</span>
    </button>
  );
}
