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

function isGestureTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) {
    return true;
  }
  return Boolean(target.closest("a, button, input, textarea, [data-scrollable]"));
}

export function HomePager({
  desk,
  play,
}: {
  desk: ReactNode;
  play: ReactNode;
}) {
  const shell = useShellOptional();
  const pathname = usePathname();
  const page: HomePageId = shell?.activeHomePage ?? "desk";
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const gesture = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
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

      const next =
        event.key === "ArrowRight"
          ? page === "desk"
            ? "play"
            : null
          : page === "play"
            ? "desk"
            : null;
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

    window.addEventListener("keydown", onKeyDown);
    viewportRef.current?.setAttribute("data-pager-ready", "true");
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [page, pathname, shell]);

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!shell || event.button !== 0) {
      return;
    }
    if (isGestureTarget(event.target)) {
      return;
    }
    if (
      event.clientX < EDGE_INSET_PX ||
      event.clientX > window.innerWidth - EDGE_INSET_PX
    ) {
      return;
    }
    gesture.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function finishGesture(event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId) {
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
    if (dx < 0 && page === "desk") {
      shell.setActiveHomePage("play");
    } else if (dx > 0 && page === "play") {
      shell.setActiveHomePage("desk");
    }
  }

  const playHidden = page !== "play";
  const deskHidden = page !== "desk";

  return (
    <div
      ref={viewportRef}
      className="home-pager-viewport"
      data-home-pager
      data-active-page={page}
      onPointerDown={onPointerDown}
      onPointerUp={(event) => finishGesture(event, false)}
      onPointerCancel={(event) => finishGesture(event, true)}
    >
      <div
        className="home-pager-track"
        style={{
          transform: page === "play" ? "translate3d(-50%, 0, 0)" : "translate3d(0, 0, 0)",
        }}
      >
        <section
          className="home-page"
          aria-label="Desk"
          data-home-page="desk"
          inert={deskHidden ? true : undefined}
        >
          {desk}
        </section>
        <section
          className="home-page"
          aria-label="Play"
          data-home-page="play"
          inert={playHidden ? true : undefined}
        >
          {play}
        </section>
      </div>
    </div>
  );
}

export function HomePageControls() {
  const shell = useShellOptional();
  const page: HomePageId = shell?.activeHomePage ?? "desk";

  return (
    <div className="home-page-controls">
      <div className="home-page-indicators" role="group" aria-label="Home pages">
        <button
          type="button"
          className="home-page-indicator"
          data-home-indicator="desk"
          aria-current={page === "desk" ? "page" : undefined}
          onClick={() => shell?.setActiveHomePage("desk")}
        >
          Desk
        </button>
        <button
          type="button"
          className="home-page-indicator"
          data-home-indicator="play"
          aria-current={page === "play" ? "page" : undefined}
          onClick={() => shell?.setActiveHomePage("play")}
        >
          Play
        </button>
      </div>
      <p className="home-page-live" aria-live="polite">
        {page === "desk" ? "Desk" : "Play"}
      </p>
    </div>
  );
}
