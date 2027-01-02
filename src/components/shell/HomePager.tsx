"use client";

import { usePathname } from "next/navigation";
import {
  useEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { useShellOptional, type HomePageId } from "./ShellContext";

const SWIPE_DX_PX = 48;
const EDGE_INSET_PX = 32;
const MOVE_SLOP_PX = 10;

function pageLabel(page: HomePageId): string {
  return page === "1" ? "Page 1 of 2" : "Page 2 of 2";
}

function nextPage(page: HomePageId, direction: "left" | "right"): HomePageId | null {
  if (direction === "right") {
    return page === "1" ? "2" : null;
  }
  return page === "2" ? "1" : null;
}

export function HomePager({
  pageOne,
  pageTwo,
}: {
  pageOne: ReactNode;
  pageTwo: ReactNode;
}) {
  const shell = useShellOptional();
  const pathname = usePathname();
  const page: HomePageId = shell?.activeHomePage ?? "1";
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const swipedRef = useRef(false);
  const finishGestureRef = useRef<
    (event: ReactPointerEvent<HTMLDivElement> | PointerEvent | MouseEvent, cancelled: boolean) => void
  >(() => undefined);
  const gesture = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    captured: boolean;
  } | null>(null);

  useEffect(() => {
    if (!shell || pathname !== "/") {
      return;
    }

    const current = shell;

    function onKeyDown(event: KeyboardEvent) {
      if (current.isSearchOpen) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
        return;
      }
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.closest("input, textarea, [role='dialog']")
      ) {
        return;
      }

      const next = nextPage(page, event.key === "ArrowRight" ? "right" : "left");
      if (!next) {
        return;
      }
      event.preventDefault();
      current.setActiveHomePage(next);
      requestAnimationFrame(() => {
        document
          .querySelector<HTMLButtonElement>(`[data-home-indicator="${next}"]`)
          ?.focus();
      });
    }

    function finishFromWindow(event: PointerEvent | MouseEvent) {
      finishGestureRef.current(event, false);
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerup", finishFromWindow);
    window.addEventListener("mouseup", finishFromWindow);
    const viewport = viewportRef.current;
    viewport?.setAttribute("data-pager-ready", "true");
    const pageOne = viewport?.querySelector('[data-home-page="1"]');
    const pageTwo = viewport?.querySelector('[data-home-page="2"]');
    if (pageOne instanceof HTMLElement) {
      pageOne.inert = page !== "1";
    }
    if (pageTwo instanceof HTMLElement) {
      pageTwo.inert = page !== "2";
    }
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerup", finishFromWindow);
      window.removeEventListener("mouseup", finishFromWindow);
    };
  }, [page, pathname, shell]);

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!shell || event.button !== 0) {
      return;
    }
    if (
      event.target instanceof Element &&
      event.target.closest("input, textarea, [data-scrollable]")
    ) {
      return;
    }
    if (
      event.clientX < EDGE_INSET_PX ||
      event.clientX > window.innerWidth - EDGE_INSET_PX
    ) {
      return;
    }
    swipedRef.current = false;
    gesture.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      captured: false,
    };
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId) {
      return;
    }
    const dx = event.clientX - active.startX;
    const dy = event.clientY - active.startY;
    if (!active.captured && Math.abs(dx) >= MOVE_SLOP_PX && Math.abs(dx) > Math.abs(dy)) {
      active.captured = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (
      active.captured &&
      Math.abs(dx) >= SWIPE_DX_PX &&
      Math.abs(dx) > Math.abs(dy) * 1.2
    ) {
      const next = nextPage(page, dx < 0 ? "right" : "left");
      gesture.current = null;
      if (next) {
        swipedRef.current = true;
        shell?.setActiveHomePage(next);
      }
    }
  }

  function finishGesture(
    event: ReactPointerEvent<HTMLDivElement> | PointerEvent | MouseEvent,
    cancelled: boolean,
  ) {
    const active = gesture.current;
    const pointerId = "pointerId" in event ? event.pointerId : active?.pointerId;
    if (!active || pointerId !== active.pointerId) {
      return;
    }
    gesture.current = null;
    if (cancelled || !shell) {
      return;
    }
    const dx = event.clientX - active.startX;
    const dy = event.clientY - active.startY;
    if (Math.abs(dx) < SWIPE_DX_PX || Math.abs(dx) <= Math.abs(dy) * 1.2) {
      return;
    }
    const next = nextPage(page, dx < 0 ? "right" : "left");
    if (!next) {
      return;
    }
    swipedRef.current = true;
    shell.setActiveHomePage(next);
  }

  useEffect(() => {
    finishGestureRef.current = finishGesture;
  });

  return (
    <div
      ref={viewportRef}
      className="home-pager-viewport"
      data-home-pager
      data-active-page={page}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(event) => finishGesture(event, false)}
      onPointerCancel={(event) => finishGesture(event, true)}
      onDragStart={(event) => event.preventDefault()}
      onClickCapture={(event) => {
        if (!swipedRef.current) {
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        swipedRef.current = false;
      }}
    >
      <div className="home-pager-track">
        <section
          className="home-page"
          aria-label="Page 1 of 2"
          data-home-page="1"
        >
          {pageOne}
        </section>
        <section
          className="home-page"
          aria-label="Page 2 of 2"
          data-home-page="2"
        >
          {pageTwo}
        </section>
      </div>
    </div>
  );
}

export function HomePageControls() {
  const shell = useShellOptional();
  const page: HomePageId = shell?.activeHomePage ?? "1";

  return (
    <div className="home-page-controls">
      <div className="home-page-indicators" role="group" aria-label="Home pages">
        <button
          type="button"
          className="home-page-indicator"
          data-home-indicator="1"
          aria-label={pageLabel("1")}
          aria-current={page === "1" ? "page" : undefined}
          onClick={() => shell?.setActiveHomePage("1")}
        >
          <span className="home-page-dot" aria-hidden="true" />
        </button>
        <button
          type="button"
          className="home-page-indicator"
          data-home-indicator="2"
          aria-label={pageLabel("2")}
          aria-current={page === "2" ? "page" : undefined}
          onClick={() => shell?.setActiveHomePage("2")}
        >
          <span className="home-page-dot" aria-hidden="true" />
        </button>
      </div>
      <p className="home-page-live" aria-live="polite">
        {pageLabel(page)}
      </p>
    </div>
  );
}
