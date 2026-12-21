"use client";

import { animate } from "motion";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { SearchModal } from "./SearchModal";
import {
  ShellContext,
  type HomePageId,
  type ShellContextValue,
} from "./ShellContext";
import "../../app/transitions.css";

const FOCUS_HEADING_KEY = "manavos:focus-heading";

const EDGE_INSET_PX = 32;
const PULL_DY_PX = 60;
const EASE = [0.2, 0.8, 0.2, 1] as const;
const LAUNCH_MS = 340;
const RETURN_MS = 260;
const COLD_FADE_MS = 180;
const PRESS_MS = 90;

type Phase = "idle" | "launching" | "returning" | "fading";

type OriginViewport = { w: number; h: number };

type PendingLaunch = {
  kind: "launch";
  seq: number;
  rect: DOMRect;
  vw: number;
  vh: number;
};

type PendingReturn = {
  kind: "return";
  seq: number;
  warm: boolean;
  launchId: string | null;
  originPage: HomePageId;
};

type PendingTransition = PendingLaunch | PendingReturn;

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isCancelGestureTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) {
    return true;
  }
  return Boolean(
    target.closest("a, button, input, textarea, [data-scrollable]"),
  );
}

function getInternalHref(anchor: HTMLAnchorElement): string | null {
  if (anchor.hasAttribute("download")) {
    return null;
  }
  const target = anchor.getAttribute("target");
  if (target && target !== "_self") {
    return null;
  }
  try {
    const url = new URL(anchor.href, window.location.href);
    if (url.origin !== window.location.origin) {
      return null;
    }
    return `${url.pathname}${url.search}`;
  } catch {
    return null;
  }
}

function isHomePath(pathname: string): boolean {
  return pathname === "/";
}

function readHomePage(value: string | null): HomePageId | null {
  return value === "desk" || value === "play" ? value : null;
}

function isHomeHref(href: string): boolean {
  const path = href.split("?")[0] || "/";
  return path === "/";
}

function viewportMatches(a: OriginViewport, b: OriginViewport): boolean {
  return Math.abs(a.w - b.w) <= 1 && Math.abs(a.h - b.h) <= 1;
}

function transformFromRect(rect: DOMRect, vw: number, vh: number): string {
  const scaleX = Math.max(rect.width / vw, 0.001);
  const scaleY = Math.max(rect.height / vh, 0.001);
  return `translate(${rect.left}px, ${rect.top}px) scale(${scaleX}, ${scaleY})`;
}

function waitForLaunchTile(
  launchId: string,
  timeoutMs: number,
): Promise<HTMLElement | null> {
  return new Promise((resolve) => {
    const started = performance.now();

    function tick() {
      const el = document.querySelector<HTMLElement>(
        `[data-launch-id="${CSS.escape(launchId)}"]`,
      );
      if (el) {
        resolve(el);
        return;
      }
      if (performance.now() - started >= timeoutMs) {
        resolve(null);
        return;
      }
      requestAnimationFrame(tick);
    }

    tick();
  });
}

export function ShellController({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchOpener, setSearchOpener] = useState<HTMLElement | null>(null);
  const searchOpenerRef = useRef<HTMLElement | null>(null);

  const [phase, setPhase] = useState<Phase>("idle");
  const [showVeil, setShowVeil] = useState(false);
  const [transitionEpoch, setTransitionEpoch] = useState(0);
  const [activeHomePage, setActiveHomePageState] = useState<HomePageId>("desk");

  const launchIdRef = useRef<string | null>(null);
  const originPageRef = useRef<HomePageId | null>(null);
  const originRectRef = useRef<DOMRect | null>(null);
  const originViewportRef = useRef<OriginViewport | null>(null);
  const activeHomePageRef = useRef<HomePageId>("desk");
  const sequenceRef = useRef(0);
  const veilRef = useRef<HTMLDivElement | null>(null);
  const pendingRef = useRef<PendingTransition | null>(null);
  const activeAnimRef = useRef<{ stop: () => void } | null>(null);
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  const setActiveHomePage = useCallback((page: HomePageId) => {
    activeHomePageRef.current = page;
    setActiveHomePageState(page);
  }, []);

  const clearLaunchMemory = useCallback(() => {
    launchIdRef.current = null;
    originPageRef.current = null;
    originRectRef.current = null;
    originViewportRef.current = null;
  }, []);

  const stopActiveAnim = useCallback(() => {
    activeAnimRef.current?.stop();
    activeAnimRef.current = null;
  }, []);

  const removeVeil = useCallback(() => {
    stopActiveAnim();
    pendingRef.current = null;
    setShowVeil(false);
    setPhase("idle");
  }, [stopActiveAnim]);

  const openSearch = useCallback((opener?: HTMLElement | null) => {
    const next = opener ?? null;
    searchOpenerRef.current = next;
    setSearchOpener(next);
    setIsSearchOpen(true);
  }, []);

  const closeSearch = useCallback((options?: { restoreFocus?: boolean }) => {
    setIsSearchOpen(false);
    if (!options?.restoreFocus) {
      return;
    }
    const opener = searchOpenerRef.current;
    if (opener?.isConnected) {
      requestAnimationFrame(() => {
        if (opener.isConnected) {
          opener.focus();
        }
      });
    }
  }, []);

  const navigateFromSearch = useCallback((route: string) => {
    setIsSearchOpen(false);
    try {
      sessionStorage.setItem(FOCUS_HEADING_KEY, "1");
    } catch {
      // Ignore quota / private-mode failures.
    }
    // Full navigation keeps <link rel="canonical"> accurate under static export.
    window.location.assign(route);
  }, []);

  const contextValue = useMemo<ShellContextValue>(
    () => ({
      isSearchOpen,
      openSearch,
      closeSearch,
      navigateFromSearch,
      activeHomePage,
      setActiveHomePage,
    }),
    [
      isSearchOpen,
      openSearch,
      closeSearch,
      navigateFromSearch,
      activeHomePage,
      setActiveHomePage,
    ],
  );

  const beginLaunch = useCallback(
    (launchId: string, originEl: HTMLElement, originPage: HomePageId) => {
      const seq = ++sequenceRef.current;
      stopActiveAnim();

      const rect = originEl.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      launchIdRef.current = launchId;
      originPageRef.current = originPage;
      originRectRef.current = rect;
      originViewportRef.current = { w: vw, h: vh };

      originEl.classList.add("is-pressed");
      window.setTimeout(() => {
        originEl.classList.remove("is-pressed");
      }, PRESS_MS);

      const reduced = prefersReducedMotion();
      pendingRef.current = {
        kind: "launch",
        seq,
        rect,
        vw,
        vh,
      };
      setPhase(reduced ? "fading" : "launching");
      setShowVeil(true);
      setTransitionEpoch((n) => n + 1);
    },
    [stopActiveAnim],
  );

  const beginReturnHome = useCallback(() => {
    const seq = ++sequenceRef.current;
    stopActiveAnim();

    const launchId = launchIdRef.current;
    const originPage = originPageRef.current ?? "desk";
    const originViewport = originViewportRef.current;
    const current = { w: window.innerWidth, h: window.innerHeight };
    const warm =
      Boolean(launchId) &&
      Boolean(originViewport) &&
      viewportMatches(originViewport!, current) &&
      !prefersReducedMotion();

    setActiveHomePage(launchId ? originPage : "desk");

    pendingRef.current = {
      kind: "return",
      seq,
      warm,
      launchId,
      originPage: launchId ? originPage : "desk",
    };
    setPhase(warm ? "returning" : "fading");
    setShowVeil(true);
    setTransitionEpoch((n) => n + 1);
  }, [setActiveHomePage, stopActiveAnim]);

  // Global Cmd/Ctrl+K and Escape
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        (event.metaKey || event.ctrlKey) &&
        !event.altKey &&
        !event.shiftKey &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        const active = document.activeElement;
        openSearch(active instanceof HTMLElement ? active : null);
        return;
      }

      if (event.key === "Escape" && isSearchOpen) {
        event.preventDefault();
        closeSearch({ restoreFocus: true });
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSearchOpen, openSearch, closeSearch]);

  // Focus destination h1 after search navigation (survives full page load)
  useEffect(() => {
    let shouldFocus = false;
    try {
      shouldFocus = sessionStorage.getItem(FOCUS_HEADING_KEY) === "1";
      if (shouldFocus) {
        sessionStorage.removeItem(FOCUS_HEADING_KEY);
      }
    } catch {
      shouldFocus = false;
    }
    if (!shouldFocus) {
      return;
    }
    const heading = document.querySelector("h1");
    if (heading instanceof HTMLElement) {
      heading.tabIndex = -1;
      heading.focus();
    }
  }, [pathname]);

  // Clear launch memory on resize / orientation change
  useEffect(() => {
    function onViewportChange() {
      sequenceRef.current += 1;
      clearLaunchMemory();
      removeVeil();
    }

    window.addEventListener("resize", onViewportChange);
    window.addEventListener("orientationchange", onViewportChange);
    return () => {
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("orientationchange", onViewportChange);
    };
  }, [clearLaunchMemory, removeVeil]);

  // Home pull-down gesture on [data-home-canvas]
  useEffect(() => {
    if (!isHomePath(pathname)) {
      return;
    }

    let canvas: HTMLElement | null = null;
    let pointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let tracking = false;
    let cancelled = false;
    let rafId = 0;

    function onPointerDown(event: PointerEvent) {
      if (event.button !== 0) {
        return;
      }
      if (isCancelGestureTarget(event.target)) {
        return;
      }
      if (
        event.clientX < EDGE_INSET_PX ||
        event.clientX > window.innerWidth - EDGE_INSET_PX ||
        event.clientY < EDGE_INSET_PX
      ) {
        return;
      }

      tracking = true;
      pointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
    }

    function finish(event: PointerEvent, wasCancelled: boolean) {
      if (!tracking || event.pointerId !== pointerId) {
        return;
      }
      tracking = false;
      pointerId = null;

      if (wasCancelled) {
        return;
      }

      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (dy >= PULL_DY_PX && Math.abs(dx) < 0.5 * dy) {
        openSearch();
      }
    }

    function onPointerUp(event: PointerEvent) {
      finish(event, false);
    }

    function onPointerCancel(event: PointerEvent) {
      finish(event, true);
    }

    function attach(el: HTMLElement) {
      canvas = el;
      el.addEventListener("pointerdown", onPointerDown);
      el.addEventListener("pointerup", onPointerUp);
      el.addEventListener("pointercancel", onPointerCancel);
    }

    function detach() {
      if (!canvas) {
        return;
      }
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerCancel);
      canvas = null;
      tracking = false;
      pointerId = null;
    }

    function tryAttach(attemptsLeft: number) {
      if (cancelled) {
        return;
      }
      const el = document.querySelector<HTMLElement>("[data-home-canvas]");
      if (el) {
        attach(el);
        return;
      }
      if (attemptsLeft <= 0) {
        return;
      }
      rafId = window.requestAnimationFrame(() => tryAttach(attemptsLeft - 1));
    }

    tryAttach(60);

    return () => {
      cancelled = true;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      detach();
    };
  }, [pathname, openSearch]);

  // Click capture: visual enhancement only — never preventDefault so
  // Next.js <Link> owns history, metadata, and Cmd-click / new-tab behavior.
  useEffect(() => {
    function onClickCapture(event: MouseEvent) {
      if (event.defaultPrevented) {
        return;
      }
      if (event.button !== 0) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }

      const launchEl = target.closest<HTMLElement>("[data-launch-id]");
      if (launchEl) {
        const launchId = launchEl.getAttribute("data-launch-id");
        const link =
          launchEl instanceof HTMLAnchorElement
            ? launchEl
            : launchEl.closest("a[href]") ??
              launchEl.querySelector("a[href]");
        if (launchId && link instanceof HTMLAnchorElement) {
          const href = getInternalHref(link);
          if (href && !isHomeHref(href)) {
            const originPage =
              readHomePage(launchEl.getAttribute("data-home-page")) ??
              activeHomePageRef.current;
            beginLaunch(launchId, launchEl, originPage);
            return;
          }
        }
      }

      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) {
        return;
      }
      const href = getInternalHref(anchor);
      if (!href || !isHomeHref(href)) {
        return;
      }
      if (isHomePath(pathnameRef.current)) {
        return;
      }

      beginReturnHome();
    }

    document.addEventListener("click", onClickCapture, true);
    return () => document.removeEventListener("click", onClickCapture, true);
  }, [beginLaunch, beginReturnHome]);

  // Run veil animations when mounted
  useEffect(() => {
    if (!showVeil) {
      return;
    }

    const veil = veilRef.current;
    const pending = pendingRef.current;
    if (!veil || !pending) {
      return;
    }

    const seq = pending.seq;
    if (seq !== sequenceRef.current) {
      removeVeil();
      return;
    }

    let cancelled = false;

    function isStale() {
      return cancelled || seq !== sequenceRef.current;
    }

    function trackAnims(controls: Array<{ stop: () => void }>) {
      activeAnimRef.current = {
        stop: () => {
          for (const c of controls) {
            c.stop();
          }
        },
      };
      return Promise.all(
        controls.map(
          (control) =>
            new Promise<void>((resolve) => {
              void Promise.resolve(
                control as unknown as PromiseLike<unknown>,
              ).then(
                () => resolve(),
                () => resolve(),
              );
            }),
        ),
      );
    }

    async function runLaunch(job: PendingLaunch) {
      if (!veil) {
        return;
      }

      veil.style.transformOrigin = "0 0";

      if (phase === "fading" || prefersReducedMotion()) {
        veil.style.transform = "none";
        veil.style.opacity = "1";
        const fade = animate(
          veil,
          { opacity: 0 },
          { duration: COLD_FADE_MS / 1000, ease: EASE },
        );
        await trackAnims([fade]);
        if (isStale()) {
          return;
        }
        removeVeil();
        return;
      }

      const from = transformFromRect(job.rect, job.vw, job.vh);
      const to = "translate(0px, 0px) scale(1, 1)";
      veil.style.transform = from;
      veil.style.opacity = "1";

      const expand = animate(
        veil,
        { transform: [from, to] },
        { duration: LAUNCH_MS / 1000, ease: EASE },
      );
      const fade = animate(
        veil,
        { opacity: [1, 0] },
        {
          duration: (LAUNCH_MS * 0.35) / 1000,
          delay: (LAUNCH_MS * 0.65) / 1000,
          ease: EASE,
        },
      );

      await trackAnims([expand, fade]);
      if (isStale()) {
        return;
      }
      removeVeil();
    }

    async function runReturn(job: PendingReturn) {
      if (!veil) {
        return;
      }

      veil.style.transformOrigin = "0 0";
      veil.style.transform = "translate(0px, 0px) scale(1, 1)";
      veil.style.opacity = "1";

      if (!job.warm || !job.launchId) {
        const tile = job.launchId
          ? await waitForLaunchTile(job.launchId, 800)
          : null;
        if (isStale()) {
          return;
        }
        const fade = animate(
          veil,
          { opacity: 0 },
          { duration: COLD_FADE_MS / 1000, ease: EASE },
        );
        await trackAnims([fade]);
        if (isStale()) {
          return;
        }
        clearLaunchMemory();
        removeVeil();
        if (tile?.isConnected) {
          tile.focus();
        }
        return;
      }

      const tile = await waitForLaunchTile(job.launchId, 800);
      if (isStale()) {
        return;
      }

      if (!tile) {
        const fade = animate(
          veil,
          { opacity: 0 },
          { duration: COLD_FADE_MS / 1000, ease: EASE },
        );
        await trackAnims([fade]);
        if (isStale()) {
          return;
        }
        clearLaunchMemory();
        removeVeil();
        return;
      }

      const rect = tile.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const from = "translate(0px, 0px) scale(1, 1)";
      const to = transformFromRect(rect, vw, vh);

      const shrink = animate(
        veil,
        { transform: [from, to] },
        { duration: RETURN_MS / 1000, ease: EASE },
      );
      const fade = animate(
        veil,
        { opacity: [1, 0] },
        {
          duration: (RETURN_MS * 0.4) / 1000,
          delay: (RETURN_MS * 0.55) / 1000,
          ease: EASE,
        },
      );
      await trackAnims([shrink, fade]);
      if (isStale()) {
        return;
      }

      clearLaunchMemory();
      removeVeil();
      requestAnimationFrame(() => {
        if (tile.isConnected) {
          tile.focus();
        }
      });
    }

    void (async () => {
      try {
        if (pending.kind === "launch") {
          await runLaunch(pending);
        } else {
          await runReturn(pending);
        }
      } catch {
        if (!isStale()) {
          removeVeil();
        }
      }
    })();

    return () => {
      cancelled = true;
      stopActiveAnim();
    };
  }, [
    showVeil,
    phase,
    transitionEpoch,
    removeVeil,
    clearLaunchMemory,
    stopActiveAnim,
  ]);

  return (
    <ShellContext.Provider value={contextValue}>
      {children}
      {isSearchOpen ? (
        <SearchModal
          open={isSearchOpen}
          onClose={closeSearch}
          onSelect={navigateFromSearch}
          opener={searchOpener}
        />
      ) : null}
      {showVeil ? (
        <div
          ref={veilRef}
          className="shell-transition-veil"
          aria-hidden="true"
        />
      ) : null}
    </ShellContext.Provider>
  );
}
