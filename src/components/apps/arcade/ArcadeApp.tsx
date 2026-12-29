"use client";

import { useEffect, useRef, useState } from "react";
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
  const holdRef = useRef<HoldState>({ left: false, right: false, jump: false });
  const jumpHeldRef = useRef(false);
  const jumpQueuedRef = useRef(false);
  const frameRef = useRef(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<ArcadeState>(() => createGame());

  function commit(next: ArcadeState) {
    stateRef.current = next;
    setState(next);
    const canvas = canvasRef.current;
    if (canvas) {
      drawArcade(canvas, next);
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      drawArcade(canvas, stateRef.current);
    }
  }, []);

  useEffect(() => {
    const pauseIfNeeded = () => {
      if (document.hidden) {
        commit(pauseGame(stateRef.current));
      }
    };
    const onBlur = () => {
      commit(pauseGame(stateRef.current));
    };
    document.addEventListener("visibilitychange", pauseIfNeeded);
    window.addEventListener("blur", onBlur);
    const root = rootRef.current;
    return () => {
      document.removeEventListener("visibilitychange", pauseIfNeeded);
      window.removeEventListener("blur", onBlur);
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
        commit(current.status === "paused" ? startGame(current) : pauseGame(current));
        return;
      }

      if (key === "r" || key === "R") {
        event.preventDefault();
        commit(retryRoom(stateRef.current));
        return;
      }

      if (key === "Enter" && stateRef.current.status === "won") {
        event.preventDefault();
        commit(playAgain(stateRef.current));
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
  }

  const statusLabel =
    state.status === "ready"
      ? "Press Start or Space to run the ridge."
      : state.status === "paused"
        ? "Paused"
        : state.status === "dead"
          ? "Missed the landing. Retry the room."
          : state.status === "won"
            ? "Ridge clear."
            : `Room ${state.roomIndex + 1} of ${state.rooms.length}`;

  return (
    <div
      ref={rootRef}
      className="arcade-app"
      data-arcade=""
      data-status={state.status}
      data-room={String(state.roomIndex)}
      data-player-x={state.player.x.toFixed(1)}
      data-player-y={state.player.y.toFixed(1)}
      data-engine={ARCADE_ENGINE_MARKER}
    >
      <p className="arcade-status" data-testid="arcade-status">
        {statusLabel}
      </p>
      <canvas
        ref={canvasRef}
        className="arcade-canvas"
        data-testid="arcade-canvas"
        width={ROOM_WIDTH}
        height={ROOM_HEIGHT}
        aria-label="Ridge Run playfield"
      />
      <div className="arcade-actions">
        {state.status === "ready" && (
          <button type="button" onClick={() => commit(startGame(stateRef.current))}>
            Start
          </button>
        )}
        {state.status === "playing" && (
          <button type="button" onClick={() => commit(pauseGame(stateRef.current))}>
            Pause
          </button>
        )}
        {state.status === "paused" && (
          <button type="button" onClick={() => commit(startGame(stateRef.current))}>
            Resume
          </button>
        )}
        {(state.status === "playing" || state.status === "paused" || state.status === "dead") && (
          <button type="button" onClick={() => commit(retryRoom(stateRef.current))}>
            Retry
          </button>
        )}
        {state.status === "won" && (
          <button type="button" onClick={() => commit(playAgain(stateRef.current))}>
            Play Again
          </button>
        )}
      </div>
      <div className="arcade-touch" aria-label="Touch controls">
        <button
          type="button"
          aria-label="Move left"
          onPointerDown={() => setHold({ left: true })}
          onPointerUp={() => setHold({ left: false })}
          onPointerCancel={() => setHold({ left: false })}
          onPointerLeave={() => setHold({ left: false })}
        >
          Left
        </button>
        <button
          type="button"
          aria-label="Move right"
          onPointerDown={() => setHold({ right: true })}
          onPointerUp={() => setHold({ right: false })}
          onPointerCancel={() => setHold({ right: false })}
          onPointerLeave={() => setHold({ right: false })}
        >
          Right
        </button>
        <button
          type="button"
          aria-label="Jump"
          onPointerDown={() => {
            jumpQueuedRef.current = true;
            setHold({ jump: true });
          }}
          onPointerUp={() => setHold({ jump: false })}
          onPointerCancel={() => setHold({ jump: false })}
          onPointerLeave={() => setHold({ jump: false })}
        >
          Jump
        </button>
      </div>
    </div>
  );
}
