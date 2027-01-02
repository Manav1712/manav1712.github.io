"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const DEBOUNCE_MS = 100;

export function NotesScrollMemory() {
  const pathname = usePathname();
  const sentinelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const found =
      sentinelRef.current?.closest(".notes-lists") ??
      document.querySelector(".notes-lists");
    if (!(found instanceof HTMLElement)) {
      return;
    }
    const lists = found;

    const key = `notes-scroll:${pathname}`;
    try {
      const saved = sessionStorage.getItem(key);
      if (saved !== null) {
        const top = Number(saved);
        if (!Number.isNaN(top)) {
          lists.scrollTop = top;
        }
      }
    } catch {
      // Storage unavailable (private mode / blocked storage); skip scroll restore.
    }

    const selected = lists.querySelector(
      '.notes-item-link[aria-current="page"], .notes-item-link[data-selected="true"]',
    );
    if (selected instanceof HTMLElement) {
      selected.scrollIntoView({ block: "nearest" });
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    function onScroll() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          sessionStorage.setItem(key, String(lists.scrollTop));
        } catch {
          // Storage unavailable; skip scroll persistence.
        }
      }, DEBOUNCE_MS);
    }

    lists.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      lists.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  return <span ref={sentinelRef} hidden aria-hidden="true" />;
}
