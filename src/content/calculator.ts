export type CalculatorOperator = "+" | "-" | "*" | "/";

export type CalculatorState = {
  readonly display: string;
  readonly accumulator: number | null;
  readonly operator: CalculatorOperator | null;
  readonly waitingForOperand: boolean;
  readonly lastOperator: CalculatorOperator | null;
  readonly lastOperand: number | null;
  readonly error: string | null;
  readonly expression: string;
};

export type CalculatorAction =
  | { readonly type: "digit"; readonly digit: string }
  | { readonly type: "decimal" }
  | { readonly type: "operator"; readonly operator: CalculatorOperator }
  | { readonly type: "percent" }
  | { readonly type: "toggle-sign" }
  | { readonly type: "equals" }
  | { readonly type: "backspace" }
  | { readonly type: "clear" };

export const DIVIDE_BY_ZERO_MESSAGE = "Cannot divide by zero";

const MAX_INPUT_DIGITS = 12;

export const initialCalculatorState: CalculatorState = {
  display: "0",
  accumulator: null,
  operator: null,
  waitingForOperand: false,
  lastOperator: null,
  lastOperand: null,
  error: null,
  expression: "",
};

const OPERATOR_SYMBOL: Record<CalculatorOperator, string> = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
};

export function cleanNumber(value: number): number {
  if (!Number.isFinite(value)) {
    return value;
  }
  const rounded = Number(value.toPrecision(12));
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function formatDisplayValue(value: number): string {
  if (!Number.isFinite(value)) {
    return DIVIDE_BY_ZERO_MESSAGE;
  }
  const cleaned = cleanNumber(value);
  if (cleaned === 0) {
    return "0";
  }
  const abs = Math.abs(cleaned);
  if (abs >= 1e12 || abs < 1e-7) {
    return cleaned.toExponential(6).replace(/\.?0+e/, "e");
  }
  const formatted = String(cleaned);
  if (formatted.includes("e") || formatted.includes("E")) {
    return cleaned.toExponential(6).replace(/\.?0+e/, "e");
  }
  return formatted;
}

function evaluateBinary(
  left: number,
  operator: CalculatorOperator,
  right: number,
): { readonly ok: true; readonly value: number } | { readonly ok: false; readonly error: string } {
  switch (operator) {
    case "+":
      return { ok: true, value: cleanNumber(left + right) };
    case "-":
      return { ok: true, value: cleanNumber(left - right) };
    case "*":
      return { ok: true, value: cleanNumber(left * right) };
    case "/":
      if (right === 0) {
        return { ok: false, error: DIVIDE_BY_ZERO_MESSAGE };
      }
      return { ok: true, value: cleanNumber(left / right) };
  }
}

function errorState(message: string): CalculatorState {
  return {
    ...initialCalculatorState,
    display: message,
    error: message,
    waitingForOperand: true,
  };
}

function parseDisplayNumber(display: string): number {
  const parsed = Number(display);
  return Number.isFinite(parsed) ? parsed : 0;
}

function countDigits(display: string): number {
  return display.replace(/[^0-9]/g, "").length;
}

export function calculatorReducer(
  state: CalculatorState,
  action: CalculatorAction,
): CalculatorState {
  switch (action.type) {
    case "clear":
      return initialCalculatorState;

    case "digit": {
      if (!/^[0-9]$/.test(action.digit)) {
        return state;
      }
      if (state.error) {
        return {
          ...initialCalculatorState,
          display: action.digit,
        };
      }
      if (state.waitingForOperand) {
        return {
          ...state,
          display: action.digit,
          waitingForOperand: false,
          ...(state.operator === null
            ? { lastOperator: null, lastOperand: null, expression: "" }
            : {}),
        };
      }
      if (state.display === "0") {
        return {
          ...state,
          display: action.digit,
        };
      }
      if (state.display === "-0") {
        return {
          ...state,
          display: `-${action.digit}`,
        };
      }
      if (countDigits(state.display) >= MAX_INPUT_DIGITS) {
        return state;
      }
      return {
        ...state,
        display: `${state.display}${action.digit}`,
      };
    }

    case "decimal": {
      if (state.error) {
        return {
          ...initialCalculatorState,
          display: "0.",
        };
      }
      if (state.waitingForOperand) {
        return {
          ...state,
          display: "0.",
          waitingForOperand: false,
          ...(state.operator === null
            ? { lastOperator: null, lastOperand: null, expression: "" }
            : {}),
        };
      }
      if (state.display.includes(".")) {
        return state;
      }
      return {
        ...state,
        display: `${state.display}.`,
      };
    }

    case "operator": {
      if (state.error) {
        return state;
      }
      const currentValue = parseDisplayNumber(state.display);
      const symbol = OPERATOR_SYMBOL[action.operator];

      if (state.operator !== null && state.accumulator !== null) {
        if (state.waitingForOperand) {
          return {
            ...state,
            operator: action.operator,
            expression: `${formatDisplayValue(state.accumulator)} ${symbol}`,
          };
        }
        const computed = evaluateBinary(
          state.accumulator,
          state.operator,
          currentValue,
        );
        if (!computed.ok) {
          return errorState(computed.error);
        }
        const formatted = formatDisplayValue(computed.value);
        return {
          ...state,
          display: formatted,
          accumulator: computed.value,
          operator: action.operator,
          waitingForOperand: true,
          lastOperator: null,
          lastOperand: null,
          expression: `${formatted} ${symbol}`,
        };
      }

      const formatted = formatDisplayValue(currentValue);
      return {
        ...state,
        display: formatted,
        accumulator: currentValue,
        operator: action.operator,
        waitingForOperand: true,
        lastOperator: null,
        lastOperand: null,
        expression: `${formatted} ${symbol}`,
      };
    }

    case "percent": {
      if (state.error) {
        return state;
      }
      const currentValue = parseDisplayNumber(state.display);
      let nextValue: number;

      if (
        state.accumulator !== null &&
        (state.operator === "+" || state.operator === "-")
      ) {
        nextValue = cleanNumber(state.accumulator * (currentValue / 100));
      } else {
        nextValue = cleanNumber(currentValue / 100);
      }

      return {
        ...state,
        display: formatDisplayValue(nextValue),
        waitingForOperand: false,
      };
    }

    case "toggle-sign": {
      if (state.error) {
        return state;
      }
      if (state.display === "0" || state.display === "0.") {
        return state;
      }
      const negated = state.display.startsWith("-")
        ? state.display.slice(1)
        : `-${state.display}`;
      return {
        ...state,
        display: negated,
        waitingForOperand: false,
      };
    }

    case "backspace": {
      if (state.error) {
        return initialCalculatorState;
      }
      if (state.waitingForOperand && state.operator !== null) {
        return state;
      }
      if (state.display.includes("e") || state.display.includes("E")) {
        return {
          ...state,
          display: "0",
          waitingForOperand: false,
        };
      }
      const next = state.display.slice(0, -1);
      if (!next || next === "-") {
        return {
          ...state,
          display: "0",
          waitingForOperand: false,
        };
      }
      return {
        ...state,
        display: next,
        waitingForOperand: false,
      };
    }

    case "equals": {
      if (state.error) {
        return state;
      }
      const currentValue = parseDisplayNumber(state.display);

      if (state.operator !== null && state.accumulator !== null) {
        const right = currentValue;
        const computed = evaluateBinary(state.accumulator, state.operator, right);
        if (!computed.ok) {
          return errorState(computed.error);
        }
        const formatted = formatDisplayValue(computed.value);
        return {
          ...state,
          display: formatted,
          accumulator: null,
          operator: null,
          waitingForOperand: true,
          lastOperator: state.operator,
          lastOperand: right,
          expression: `${formatDisplayValue(state.accumulator)} ${OPERATOR_SYMBOL[state.operator]} ${formatDisplayValue(right)} =`,
        };
      }

      if (state.lastOperator !== null && state.lastOperand !== null) {
        const computed = evaluateBinary(
          currentValue,
          state.lastOperator,
          state.lastOperand,
        );
        if (!computed.ok) {
          return errorState(computed.error);
        }
        const formatted = formatDisplayValue(computed.value);
        return {
          ...state,
          display: formatted,
          waitingForOperand: true,
          expression: `${formatDisplayValue(currentValue)} ${OPERATOR_SYMBOL[state.lastOperator]} ${formatDisplayValue(state.lastOperand)} =`,
        };
      }

      return state;
    }
  }
}

export function runCalculatorSequence(
  actions: readonly CalculatorAction[],
  initial: CalculatorState = initialCalculatorState,
): CalculatorState {
  return actions.reduce(calculatorReducer, initial);
}

export function mapKeyToCalculatorAction(key: string): CalculatorAction | null {
  if (/^[0-9]$/.test(key)) {
    return { type: "digit", digit: key };
  }
  switch (key) {
    case ".":
      return { type: "decimal" };
    case "+":
    case "-":
    case "*":
    case "/":
      return { type: "operator", operator: key };
    case "%":
      return { type: "percent" };
    case "Enter":
    case "=":
      return { type: "equals" };
    case "Backspace":
      return { type: "backspace" };
    case "Escape":
    case "c":
    case "C":
      return { type: "clear" };
    default:
      return null;
  }
}
