"use client";

import { useEffect, useReducer } from "react";
import { useShellOptional } from "@/components/shell/ShellContext";
import {
  calculatorReducer,
  initialCalculatorState,
  mapKeyToCalculatorAction,
  type CalculatorAction,
} from "@/content/calculator";

type KeyDef = {
  readonly label: string;
  readonly ariaLabel?: string;
  readonly action: CalculatorAction;
  readonly variant: "utility" | "digit" | "operator" | "equals";
  readonly wide?: boolean;
};

const KEYPAD: readonly KeyDef[] = [
  { label: "AC", ariaLabel: "All clear", action: { type: "clear" }, variant: "utility" },
  { label: "+/−", ariaLabel: "Toggle sign", action: { type: "toggle-sign" }, variant: "utility" },
  { label: "%", ariaLabel: "Percent", action: { type: "percent" }, variant: "utility" },
  { label: "÷", ariaLabel: "Divide", action: { type: "operator", operator: "/" }, variant: "operator" },

  { label: "7", action: { type: "digit", digit: "7" }, variant: "digit" },
  { label: "8", action: { type: "digit", digit: "8" }, variant: "digit" },
  { label: "9", action: { type: "digit", digit: "9" }, variant: "digit" },
  { label: "×", ariaLabel: "Multiply", action: { type: "operator", operator: "*" }, variant: "operator" },

  { label: "4", action: { type: "digit", digit: "4" }, variant: "digit" },
  { label: "5", action: { type: "digit", digit: "5" }, variant: "digit" },
  { label: "6", action: { type: "digit", digit: "6" }, variant: "digit" },
  { label: "−", ariaLabel: "Subtract", action: { type: "operator", operator: "-" }, variant: "operator" },

  { label: "1", action: { type: "digit", digit: "1" }, variant: "digit" },
  { label: "2", action: { type: "digit", digit: "2" }, variant: "digit" },
  { label: "3", action: { type: "digit", digit: "3" }, variant: "digit" },
  { label: "+", ariaLabel: "Add", action: { type: "operator", operator: "+" }, variant: "operator" },

  { label: "0", action: { type: "digit", digit: "0" }, variant: "digit" },
  { label: ".", ariaLabel: "Decimal point", action: { type: "decimal" }, variant: "digit" },
  { label: "⌫", ariaLabel: "Backspace", action: { type: "backspace" }, variant: "utility" },
  { label: "=", ariaLabel: "Equals", action: { type: "equals" }, variant: "equals" },
];

export function CalculatorApp() {
  const shell = useShellOptional();
  const [state, dispatch] = useReducer(
    calculatorReducer,
    initialCalculatorState,
  );

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (shell?.isSearchOpen) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.closest("input, textarea, select, [contenteditable], [role='dialog']")
      ) {
        return;
      }
      if (
        event.key === "Enter" &&
        target instanceof HTMLElement &&
        target.closest("button, a")
      ) {
        return;
      }

      const action = mapKeyToCalculatorAction(event.key);
      if (!action) {
        return;
      }
      event.preventDefault();
      dispatch(action);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [shell?.isSearchOpen]);

  return (
    <section
      className="calculator-app"
      aria-labelledby="calculator-heading"
    >
      <header className="calculator-header">
        <h1 id="calculator-heading">Calculator</h1>
        <p className="muted">
          Supports keypad taps and keyboard input (0–9, +, −, ×, ÷, %, Enter, Backspace, Escape).
        </p>
      </header>

      <div className="calculator-chassis">
        <div className="calculator-screen">
          <p className="calculator-expression tabular-nums" aria-hidden="true">
            {state.expression || "\u00A0"}
          </p>
          <output
            className={`calculator-display tabular-nums${state.error ? " calculator-display--error" : ""}`}
            aria-live="polite"
            aria-atomic="true"
            data-testid="calculator-display"
          >
            {state.display}
          </output>
        </div>

        <div className="calculator-keypad" role="group" aria-label="Calculator keypad">
          {KEYPAD.map((key) => {
            const isActiveOp =
              key.action.type === "operator" &&
              state.operator === key.action.operator &&
              state.waitingForOperand;
            return (
              <button
                key={key.label}
                type="button"
                className={`calc-key calc-key--${key.variant}${isActiveOp ? " calc-key--active" : ""}`}
                aria-label={key.ariaLabel ?? key.label}
                aria-pressed={key.action.type === "operator" ? isActiveOp : undefined}
                onClick={() => dispatch(key.action)}
              >
                {key.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
