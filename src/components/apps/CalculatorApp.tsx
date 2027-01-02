"use client";

import { useEffect, useReducer, useState } from "react";
import { useShellOptional } from "@/components/shell/ShellContext";
import {
  calculatorReducer,
  initialCalculatorState,
  mapKeyToCalculatorAction,
  type CalculatorAction,
  type CalculatorOperator,
} from "@/content/calculator";

type KeyDef = {
  readonly label: string;
  readonly ariaLabel?: string;
  readonly action: CalculatorAction;
  readonly variant: "utility" | "digit" | "operator" | "equals";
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

const KEYBOARD_TO_LABEL: Record<string, string> = {
  "0": "0",
  "1": "1",
  "2": "2",
  "3": "3",
  "4": "4",
  "5": "5",
  "6": "6",
  "7": "7",
  "8": "8",
  "9": "9",
  ".": ".",
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
  "%": "%",
  Enter: "=",
  "=": "=",
  Backspace: "⌫",
  Escape: "AC",
  c: "AC",
  C: "AC",
};

function displaySize(value: string): "normal" | "long" | "xlong" {
  if (value.length > 16) {
    return "xlong";
  }
  if (value.length > 10) {
    return "long";
  }
  return "normal";
}

function operatorFromAction(action: CalculatorAction): CalculatorOperator | null {
  return action.type === "operator" ? action.operator : null;
}

export function CalculatorApp() {
  const shell = useShellOptional();
  const [state, dispatch] = useReducer(
    calculatorReducer,
    initialCalculatorState,
  );
  const [helpOpen, setHelpOpen] = useState(false);
  const [pressedLabel, setPressedLabel] = useState<string | null>(null);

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
      if (event.key === "Escape" && helpOpen) {
        event.preventDefault();
        setHelpOpen(false);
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
      const label = KEYBOARD_TO_LABEL[event.key];
      if (label) {
        setPressedLabel(label);
      }
      dispatch(action);
    }

    function onKeyUp(event: KeyboardEvent) {
      const label = KEYBOARD_TO_LABEL[event.key];
      if (label) {
        setPressedLabel((current) => (current === label ? null : current));
      }
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [helpOpen, shell?.isSearchOpen]);

  return (
    <section
      className="calculator-app"
      aria-labelledby="calculator-heading"
    >
      <div className="calculator-instrument">
        <header className="calculator-header">
          <h1 id="calculator-heading">Calculator</h1>
          <button
            type="button"
            className="calculator-help-toggle"
            aria-expanded={helpOpen}
            aria-controls="calculator-shortcuts"
            aria-label="Keyboard shortcuts"
            onClick={() => setHelpOpen((open) => !open)}
          >
            ⌨
          </button>
        </header>

        {helpOpen ? (
          <p id="calculator-shortcuts" className="calculator-help">
            Keyboard: 0–9, +, −, ×, ÷, %, Enter, Backspace, Escape.
          </p>
        ) : null}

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
              data-size={state.error ? "error" : displaySize(state.display)}
            >
              {state.display}
            </output>
          </div>

          <div className="calculator-keypad" role="group" aria-label="Calculator keypad">
            {KEYPAD.map((key) => {
              const operator = operatorFromAction(key.action);
              const isActiveOp =
                operator !== null &&
                state.operator === operator &&
                state.waitingForOperand;
              const isPressed = pressedLabel === key.label;
              return (
                <button
                  key={key.label}
                  type="button"
                  className={`calc-key calc-key--${key.variant}${isActiveOp ? " calc-key--active" : ""}${isPressed ? " calc-key--pressed" : ""}`}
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
      </div>
    </section>
  );
}
