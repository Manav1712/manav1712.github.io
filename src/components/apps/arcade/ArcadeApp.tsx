"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useShellOptional } from "@/components/shell/ShellContext";
import {
  ARCADE_ENGINE_MARKER,
  createGame,
  pauseGame,
  playAgain,
  retryRoom,
  startGame,
  stepGame,
  type ArcadeInput,
  type ArcadeState,
} from "./engine";
import { ROOM_HEIGHT, ROOM_WIDTH } from "./levels";
import { drawArcade } from "./render";

type HoldState = {
  left: boolean;
  right: boolean;
  jump: boolean;
};

const EMPTY_HOLD: HoldState = { left: false, right: false, jump: false };

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  return Boolean(
    target.closest("input, textarea, select, [contenteditable], [role='dialog']"),
  );
}

function readKeyboard(keys: Set<string>): Pick<ArcadeInput, "left" | "right"> {
  return {
    left: keys.has("ArrowLeft") || keys.has("a") || keys.has("A"),
    right: keys.has("ArrowRight") || keys.has("d") || keys.has("D"),
  };
}

export function ArcadeApp() {
  const shell = useShellOptional();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<ArcadeState>(createGame());
  const keysRef = useRef<Set<string>>(new Set());
  const holdRef = useRef<HoldState>({ ...EMPTY_HOLD });
  const jumpHeldRef = useRef(false);
  const jumpQueuedRef = useRef(false);
  const frameRef = useRef(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const searchOpenRef = useRef(false);
  const pausedForSearchRef = useRef(false);
  const pauseAndReleaseRef = useRef<() => void>(() => undefined);
  const [state, setState] = useState<ArcadeState>(() => createGame());
  const [holdView, setHoldView] = useState<HoldState>({ ...EMPTY_HOLD });

  function commit(next: ArcadeState) {
    stateRef.current = next;
    setState(next);
    const canvas = canvasRef.current;
    if (canvas) {
      drawArcade(canvas, next);
    }
  }

  function releaseInputs() {
    keysRef.current.clear();
    holdRef.current = { ...EMPTY_HOLD };
    jumpHeldRef.current = false;
    jumpQueuedRef.current = false;
    setHoldView({ ...EMPTY_HOLD });
  }

  function focusStage() {
    canvasRef.current?.focus({ preventScroll: true });
  }

  function pauseAndRelease() {
    releaseInputs();
    commit(pauseGame(stateRef.current));
  }

  useEffect(() => {
    pauseAndReleaseRef.current = pauseAndRelease;
    searchOpenRef.current = Boolean(shell?.isSearchOpen);
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      drawArcade(canvas, stateRef.current);
    }
  }, []);

  useEffect(() => {
    const pauseIfNeeded = () => {
      if (document.hidden) {
        pauseAndRelease();
        return;
      }
      focusStage();
    };
    const onBlur = () => {
      pauseAndRelease();
    };
    const onFocus = () => {
      if (!document.hidden) {
        focusStage();
      }
    };
    document.addEventListener("visibilitychange", pauseIfNeeded);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    const root = rootRef.current;
    return () => {
      document.removeEventListener("visibilitychange", pauseIfNeeded);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = 0;
      }
      root?.setAttribute("data-loop", "stopped");
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (shell?.isSearchOpen || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      if (isTypingTarget(event.target)) {
        return;
      }

      const key = event.key;
      if (
        key === "ArrowLeft" ||
        key === "ArrowRight" ||
        key === "ArrowUp" ||
        key === " " ||
        key === "a" ||
        key === "A" ||
        key === "d" ||
        key === "D" ||
        key === "w" ||
        key === "W"
      ) {
        event.preventDefault();
      }

      if (key === "p" || key === "P" || key === "Escape") {
        event.preventDefault();
        const current = stateRef.current;
        if (current.status === "paused") {
          commit(startGame(current));
          focusStage();
        } else {
          pauseAndRelease();
        }
        return;
      }

      if (key === "r" || key === "R") {
        event.preventDefault();
        releaseInputs();
        commit(retryRoom(stateRef.current));
        focusStage();
        return;
      }

      if (key === "Enter" && stateRef.current.status === "won") {
        event.preventDefault();
        commit(playAgain(stateRef.current));
        focusStage();
        return;
      }

      if (
        (key === " " || key === "ArrowUp" || key === "w" || key === "W" || key === "Enter") &&
        (stateRef.current.status === "ready" || stateRef.current.status === "dead")
      ) {
        event.preventDefault();
        commit(
          stateRef.current.status === "dead"
            ? retryRoom(stateRef.current)
            : startGame(stateRef.current),
        );
        focusStage();
      }

      if (key === " " || key === "ArrowUp" || key === "w" || key === "W") {
        jumpQueuedRef.current = true;
      }
      keysRef.current.add(key);
    };

    const onKeyUp = (event: KeyboardEvent) => {
      keysRef.current.delete(event.key);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [shell?.isSearchOpen]);

  useEffect(() => {
    let cancelled = false;
    const tick = () => {
      if (cancelled) {
        return;
      }
      if (searchOpenRef.current) {
        if (!pausedForSearchRef.current) {
          pausedForSearchRef.current = true;
          pauseAndReleaseRef.current();
        }
      } else {
        pausedForSearchRef.current = false;
      }
      const current = stateRef.current;
      if (current.status === "playing") {
        const keyboard = readKeyboard(keysRef.current);
        const hold = holdRef.current;
        const jumpHeld =
          hold.jump ||
          keysRef.current.has(" ") ||
          keysRef.current.has("ArrowUp") ||
          keysRef.current.has("w") ||
          keysRef.current.has("W");
        const input: ArcadeInput = {
          left: keyboard.left || hold.left,
          right: keyboard.right || hold.right,
          jumpPressed: jumpQueuedRef.current || (jumpHeld && !jumpHeldRef.current),
          jumpReleased: !jumpHeld && jumpHeldRef.current,
        };
        jumpQueuedRef.current = false;
        jumpHeldRef.current = jumpHeld;
        commit(stepGame(current, input));
      } else {
        jumpHeldRef.current = false;
        const canvas = canvasRef.current;
        if (canvas) {
          drawArcade(canvas, current);
        }
      }
      frameRef.current = requestAnimationFrame(tick);
    };

    const root = rootRef.current;
    root?.setAttribute("data-loop", "running");
    frameRef.current = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = 0;
      }
      root?.setAttribute("data-loop", "stopped");
    };
  }, []);

  function setHold(partial: Partial<HoldState>) {
    holdRef.current = { ...holdRef.current, ...partial };
    setHoldView(holdRef.current);
  }

  function bindHold(
    key: keyof HoldState,
    pressed: boolean,
    event: PointerEvent<HTMLButtonElement>,
  ) {
    if (pressed) {
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Synthetic pointer events in tests may not support capture.
      }
    }
    if (key === "jump" && pressed) {
      jumpQueuedRef.current = true;
    }
    setHold({ [key]: pressed });
  }

  const roomLabel = `Room ${state.roomIndex + 1} of ${state.rooms.length}`;
  const statusLabel =
    state.status === "ready"
      ? "Ridge Run · three rooms"
      : state.status === "paused"
        ? "Paused"
        : state.status === "dead"
          ? "Missed the landing. Retry the room."
          : state.status === "won"
            ? "Ridge clear."
            : roomLabel;

  const showTitle = state.status === "ready";
  const showPause = state.status === "paused";
  const showDead = state.status === "dead";
  const showWon = state.status === "won";
  const showHud = state.status === "playing";

  return (
    <div
      ref={rootRef}
      className="arcade-app"
      data-arcade=""
      data-status={state.status}
      data-room={String(state.roomIndex)}
      data-player-x={state.player.x.toFixed(1)}
      data-player-y={state.player.y.toFixed(1)}
      data-on-ground={state.player.onGround ? "1" : "0"}
      data-engine={ARCADE_ENGINE_MARKER}
    >
      <div className="arcade-playfield">
        <div className="arcade-stage-frame">
          <canvas
            ref={canvasRef}
            className="arcade-canvas"
            data-testid="arcade-canvas"
            width={ROOM_WIDTH}
            height={ROOM_HEIGHT}
            tabIndex={0}
            aria-label="Ridge Run playfield"
          />

        {showHud ? (
          <div className="arcade-hud">
            <p className="arcade-hud-status" data-testid="arcade-status">
              {statusLabel}
            </p>
            <div className="arcade-hud-actions">
              <button
                type="button"
                onClick={() => {
                  pauseAndRelease();
                }}
              >
                Pause
              </button>
              <button
                type="button"
                onClick={() => {
                  releaseInputs();
                  commit(retryRoom(stateRef.current));
                  focusStage();
                }}
              >
                Retry
              </button>
            </div>
          </div>
        ) : null}

        {showTitle ? (
          <div className="arcade-overlay">
            <div className="arcade-overlay-card">
              <h2>Ridge Run</h2>
              <p className="arcade-status" data-testid="arcade-status">
                {statusLabel}
              </p>
              <button
                type="button"
                className="arcade-play"
                onClick={() => {
                  commit(startGame(stateRef.current));
                  focusStage();
                }}
              >
                Play
              </button>
            </div>
          </div>
        ) : null}

        {showPause ? (
          <div className="arcade-overlay">
            <div className="arcade-overlay-card">
              <h2>Paused</h2>
              <p className="arcade-status" data-testid="arcade-status">
                {statusLabel}
              </p>
              <button
                type="button"
                className="arcade-play"
                onClick={() => {
                  commit(startGame(stateRef.current));
                  focusStage();
                }}
              >
                Resume
              </button>
              <button
                type="button"
                onClick={() => {
                  releaseInputs();
                  commit(retryRoom(stateRef.current));
                  focusStage();
                }}
              >
                Retry
              </button>
            </div>
          </div>
        ) : null}

        {showDead ? (
          <div className="arcade-overlay">
            <div className="arcade-overlay-card">
              <h2>Missed the landing</h2>
              <p className="arcade-status" data-testid="arcade-status">
                {statusLabel}
              </p>
              <button
                type="button"
                className="arcade-play"
                onClick={() => {
                  releaseInputs();
                  commit(retryRoom(stateRef.current));
                  focusStage();
                }}
              >
                Retry
              </button>
            </div>
          </div>
        ) : null}

        {showWon ? (
          <div className="arcade-overlay">
            <div className="arcade-overlay-card">
              <h2>Ridge clear</h2>
              <p className="arcade-status" data-testid="arcade-status">
                {statusLabel}
              </p>
              <button
                type="button"
                className="arcade-play"
                onClick={() => {
                  commit(playAgain(stateRef.current));
                  focusStage();
                }}
              >
                Play Again
              </button>
            </div>
          </div>
        ) : null}
        </div>
      </div>

      <div className="arcade-touch" aria-label="Touch controls">
        <button
          type="button"
          aria-label="Move left"
          aria-pressed={holdView.left}
          onPointerDown={(event) => bindHold("left", true, event)}
          onPointerUp={(event) => bindHold("left", false, event)}
          onPointerCancel={(event) => bindHold("left", false, event)}
        >
          Left
        </button>
        <button
          type="button"
          aria-label="Move right"
          aria-pressed={holdView.right}
          onPointerDown={(event) => bindHold("right", true, event)}
          onPointerUp={(event) => bindHold("right", false, event)}
          onPointerCancel={(event) => bindHold("right", false, event)}
        >
          Right
        </button>
        <button
          type="button"
          aria-label="Jump"
          aria-pressed={holdView.jump}
          onPointerDown={(event) => bindHold("jump", true, event)}
          onPointerUp={(event) => bindHold("jump", false, event)}
          onPointerCancel={(event) => bindHold("jump", false, event)}
        >
          Jump
        </button>
      </div>
    </div>
  );
}
