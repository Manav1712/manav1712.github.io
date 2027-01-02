import { mulberry32, type NeuralPoint } from "@/content/neuralPresets";

export const NEURAL_ENGINE_MARKER = "neural-lab-engine";
export const HIDDEN_UNITS = 4;
export const DEFAULT_LEARNING_RATE = 0.45;
export const TRAINER_SEED = 20240317;

export type ModelKind = "linear" | "hidden";

export type LinearParams = {
  readonly w1: number;
  readonly w2: number;
  readonly b: number;
};

export type HiddenParams = {
  readonly wHidden: readonly (readonly [number, number])[];
  readonly bHidden: readonly number[];
  readonly wOut: readonly number[];
  readonly bOut: number;
};

export type TrainerState = {
  readonly kind: ModelKind;
  readonly seed: number;
  readonly step: number;
  readonly linear: LinearParams;
  readonly hidden: HiddenParams;
  readonly lossHistory: readonly number[];
};

function sigmoid(value: number): number {
  if (value >= 0) {
    const exp = Math.exp(-value);
    return 1 / (1 + exp);
  }
  const exp = Math.exp(value);
  return exp / (1 + exp);
}

function relu(value: number): number {
  return value > 0 ? value : 0;
}

function clipProb(value: number): number {
  return Math.min(1 - 1e-7, Math.max(1e-7, value));
}

function initLinear(rng: () => number): LinearParams {
  return {
    w1: rng() * 0.8 - 0.4,
    w2: rng() * 0.8 - 0.4,
    b: 0,
  };
}

function initHidden(rng: () => number): HiddenParams {
  const wHidden: Array<[number, number]> = [];
  const bHidden: number[] = [];
  const wOut: number[] = [];
  for (let i = 0; i < HIDDEN_UNITS; i += 1) {
    wHidden.push([rng() * 1.6 - 0.8, rng() * 1.6 - 0.8]);
    bHidden.push(0);
    wOut.push(rng() * 1.6 - 0.8);
  }
  return { wHidden, bHidden, wOut, bOut: 0 };
}

export function createTrainer(
  kind: ModelKind,
  seed: number = TRAINER_SEED,
): TrainerState {
  const rng = mulberry32(seed + (kind === "hidden" ? 17 : 0));
  return {
    kind,
    seed,
    step: 0,
    linear: initLinear(rng),
    hidden: initHidden(rng),
    lossHistory: [],
  };
}

function predictLinear(params: LinearParams, x: number, y: number): number {
  return sigmoid(params.w1 * x + params.w2 * y + params.b);
}

function predictHidden(params: HiddenParams, x: number, y: number): number {
  let logit = params.bOut;
  for (let i = 0; i < HIDDEN_UNITS; i += 1) {
    const weights = params.wHidden[i];
    const activation = relu(weights[0] * x + weights[1] * y + params.bHidden[i]);
    logit += params.wOut[i] * activation;
  }
  return sigmoid(logit);
}

export function predict(state: TrainerState, x: number, y: number): number {
  return state.kind === "linear"
    ? predictLinear(state.linear, x, y)
    : predictHidden(state.hidden, x, y);
}

export type LinearInspection = {
  readonly xContribution: number;
  readonly yContribution: number;
  readonly bias: number;
  readonly logit: number;
};

export type HiddenUnitInspection = {
  readonly index: number;
  readonly preActivation: number;
  readonly activation: number;
  readonly outputWeight: number;
  readonly contribution: number;
};

export type HiddenInspection = {
  readonly units: readonly HiddenUnitInspection[];
  readonly bias: number;
  readonly logit: number;
};

export type ModelInspection = {
  readonly probability: number;
  readonly predicted: 0 | 1;
  readonly logit: number;
  readonly linear: LinearInspection | null;
  readonly hidden: HiddenInspection | null;
};

/**
 * Read-only forward pass for the inspector. Training math is unchanged;
 * this exposes the same linear logit terms and hidden-unit activations
 * the predictor already uses.
 */
export function inspect(
  state: TrainerState,
  x: number,
  y: number,
): ModelInspection {
  if (state.kind === "linear") {
    const xContribution = state.linear.w1 * x;
    const yContribution = state.linear.w2 * y;
    const logit = xContribution + yContribution + state.linear.b;
    const probability = sigmoid(logit);
    return {
      probability,
      predicted: probability >= 0.5 ? 1 : 0,
      logit,
      linear: {
        xContribution,
        yContribution,
        bias: state.linear.b,
        logit,
      },
      hidden: null,
    };
  }

  const units: HiddenUnitInspection[] = [];
  let logit = state.hidden.bOut;
  for (let i = 0; i < HIDDEN_UNITS; i += 1) {
    const weights = state.hidden.wHidden[i];
    const preActivation =
      weights[0] * x + weights[1] * y + state.hidden.bHidden[i];
    const activation = relu(preActivation);
    const outputWeight = state.hidden.wOut[i];
    const contribution = outputWeight * activation;
    logit += contribution;
    units.push({
      index: i,
      preActivation,
      activation,
      outputWeight,
      contribution,
    });
  }
  const probability = sigmoid(logit);
  return {
    probability,
    predicted: probability >= 0.5 ? 1 : 0,
    logit,
    linear: null,
    hidden: {
      units,
      bias: state.hidden.bOut,
      logit,
    },
  };
}

export function computeLoss(
  state: TrainerState,
  points: readonly NeuralPoint[],
): number {
  if (points.length === 0) {
    return 0;
  }
  let loss = 0;
  for (const point of points) {
    const probability = clipProb(predict(state, point.x, point.y));
    loss +=
      point.label === 1 ? -Math.log(probability) : -Math.log(1 - probability);
  }
  return loss / points.length;
}

export function computeAccuracy(
  state: TrainerState,
  points: readonly NeuralPoint[],
): number {
  if (points.length === 0) {
    return 0;
  }
  let correct = 0;
  for (const point of points) {
    const predicted = predict(state, point.x, point.y) >= 0.5 ? 1 : 0;
    if (predicted === point.label) {
      correct += 1;
    }
  }
  return correct / points.length;
}

function stepLinear(
  params: LinearParams,
  points: readonly NeuralPoint[],
  learningRate: number,
): LinearParams {
  if (points.length === 0) {
    return params;
  }
  let g1 = 0;
  let g2 = 0;
  let gb = 0;
  for (const point of points) {
    const error = predictLinear(params, point.x, point.y) - point.label;
    g1 += error * point.x;
    g2 += error * point.y;
    gb += error;
  }
  const scale = learningRate / points.length;
  return {
    w1: params.w1 - scale * g1,
    w2: params.w2 - scale * g2,
    b: params.b - scale * gb,
  };
}

function stepHidden(
  params: HiddenParams,
  points: readonly NeuralPoint[],
  learningRate: number,
): HiddenParams {
  if (points.length === 0) {
    return params;
  }

  const gHidden = params.wHidden.map(() => [0, 0] as [number, number]);
  const gBias = params.bHidden.map(() => 0);
  const gOut = params.wOut.map(() => 0);
  let gOutBias = 0;

  for (const point of points) {
    const activations: number[] = [];
    const preActs: number[] = [];
    let logit = params.bOut;
    for (let i = 0; i < HIDDEN_UNITS; i += 1) {
      const z =
        params.wHidden[i][0] * point.x +
        params.wHidden[i][1] * point.y +
        params.bHidden[i];
      preActs.push(z);
      const activation = relu(z);
      activations.push(activation);
      logit += params.wOut[i] * activation;
    }
    const error = sigmoid(logit) - point.label;
    gOutBias += error;
    for (let i = 0; i < HIDDEN_UNITS; i += 1) {
      gOut[i] += error * activations[i];
      const hiddenGrad = error * params.wOut[i] * (preActs[i] > 0 ? 1 : 0);
      gHidden[i][0] += hiddenGrad * point.x;
      gHidden[i][1] += hiddenGrad * point.y;
      gBias[i] += hiddenGrad;
    }
  }

  const scale = learningRate / points.length;
  return {
    wHidden: params.wHidden.map((weights, i) => [
      weights[0] - scale * gHidden[i][0],
      weights[1] - scale * gHidden[i][1],
    ]),
    bHidden: params.bHidden.map((bias, i) => bias - scale * gBias[i]),
    wOut: params.wOut.map((weight, i) => weight - scale * gOut[i]),
    bOut: params.bOut - scale * gOutBias,
  };
}

export function stepTrainer(
  state: TrainerState,
  points: readonly NeuralPoint[],
  learningRate: number = DEFAULT_LEARNING_RATE,
): TrainerState {
  const next: TrainerState =
    state.kind === "linear"
      ? {
          ...state,
          step: state.step + 1,
          linear: stepLinear(state.linear, points, learningRate),
        }
      : {
          ...state,
          step: state.step + 1,
          hidden: stepHidden(state.hidden, points, learningRate),
        };

  const loss = computeLoss(next, points);
  return { ...next, lossHistory: [...next.lossHistory, loss].slice(-48) };
}

export function trainSteps(
  state: TrainerState,
  points: readonly NeuralPoint[],
  steps: number,
  learningRate: number = DEFAULT_LEARNING_RATE,
): TrainerState {
  let next = state;
  for (let i = 0; i < steps; i += 1) {
    next = stepTrainer(next, points, learningRate);
  }
  return next;
}

export function decisionBoundaryScore(
  state: TrainerState,
  points: readonly NeuralPoint[],
): number {
  return computeAccuracy(state, points);
}
