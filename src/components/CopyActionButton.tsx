"use client";

import { useEffect, useId, useRef, useState } from "react";

type CopyActionButtonProps = {
  label: string;
  copiedLabel: string;
  fallbackLabel: string;
  value: string;
};

type CopyState = "idle" | "copied" | "fallback";

export function CopyActionButton({
  label,
  copiedLabel,
  fallbackLabel,
  value,
}: CopyActionButtonProps) {
  const [state, setState] = useState<CopyState>("idle");
  const [fallbackValue, setFallbackValue] = useState("");
  const statusId = useId();
  const inputId = useId();
  const fallbackRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (state === "fallback") {
      fallbackRef.current?.focus();
      fallbackRef.current?.select();
    }
  }, [state]);

  async function handleCopy() {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("clipboard unavailable");
      }
      await navigator.clipboard.writeText(value);
      setFallbackValue("");
      setState("copied");
    } catch {
      setFallbackValue(value);
      setState("fallback");
    }
  }

  return (
    <div className="copy-action">
      <button type="button" className="copy-action-button" onClick={handleCopy}>
        {label}
      </button>
      {state === "copied" && (
        <p id={statusId} className="copy-action-status" aria-live="polite">
          {copiedLabel}
        </p>
      )}
      {state === "fallback" && (
        <div className="copy-action-fallback">
          <label htmlFor={inputId} className="muted">
            {fallbackLabel}
          </label>
          <input
            ref={fallbackRef}
            id={inputId}
            className="copy-fallback-input"
            type="text"
            readOnly
            value={fallbackValue}
            aria-label={fallbackLabel}
            onFocus={(event) => event.currentTarget.select()}
          />
        </div>
      )}
    </div>
  );
}
