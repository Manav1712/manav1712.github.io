"use client";

import Link from "next/link";
import { useReducer } from "react";
import {
  calculatorReducer,
  initialCalculatorState,
  type CalculatorAction,
} from "@/content/calculator";

const PRESET_PERCENT: readonly CalculatorAction[] = [
  { type: "clear" },
  { type: "digit", digit: "2" },
  { type: "digit", digit: "0" },
  { type: "digit", digit: "0" },
  { type: "operator", operator: "+" },
  { type: "digit", digit: "1" },
  { type: "digit", digit: "0" },
  { type: "percent" },
  { type: "equals" },
];

const PRESET_DECIMAL: readonly CalculatorAction[] = [
  { type: "clear" },
  { type: "digit", digit: "0" },
  { type: "decimal" },
  { type: "digit", digit: "1" },
  { type: "operator", operator: "+" },
  { type: "digit", digit: "0" },
  { type: "decimal" },
  { type: "digit", digit: "2" },
  { type: "equals" },
];

export function CalculatorWidget() {
  const [state, dispatch] = useReducer(
    calculatorReducer,
    initialCalculatorState,
  );

  function runPreset(actions: readonly CalculatorAction[]) {
    for (const action of actions) {
      dispatch(action);
    }
  }

  return (
    <div
      className="home-widget home-widget--calculator"
      aria-label="Calculator widget"
    >
      <div className="widget-body">
        <div className="calc-widget-top">
          <span className="widget-eyebrow widget-eyebrow--files">Calculator</span>
          <Link
            className="calc-widget-open"
            href="/calculator/"
            data-launch-id="widget-play-calculator"
            data-home-page="play"
          >
            Open
          </Link>
        </div>

        <div className="calc-widget-screen">
          <p className="calc-widget-expression tabular-nums" aria-hidden="true">
            {state.expression || "Quick math"}
          </p>
          <output
            className="calc-widget-value tabular-nums"
            aria-live="polite"
            data-testid="calc-widget-display"
          >
            {state.display}
          </output>
        </div>

        <div
          className="calc-widget-keys"
          role="group"
          aria-label="Calculator quick actions"
        >
          <button
            type="button"
            className="calc-widget-btn tabular-nums"
            aria-label="Calculate 200 plus 10 percent"
            onClick={() => runPreset(PRESET_PERCENT)}
          >
            200+10%
          </button>
          <button
            type="button"
            className="calc-widget-btn tabular-nums"
            aria-label="Calculate 0.1 plus 0.2"
            onClick={() => runPreset(PRESET_DECIMAL)}
          >
            0.1+0.2
          </button>
          <button
            type="button"
            className="calc-widget-btn calc-widget-btn--accent"
            aria-label="Repeat equals"
            onClick={() => dispatch({ type: "equals" })}
          >
            =
          </button>
          <button
            type="button"
            className="calc-widget-btn"
            aria-label="Clear calculator widget"
            onClick={() => dispatch({ type: "clear" })}
          >
            AC
          </button>
        </div>
      </div>
    </div>
  );
}
