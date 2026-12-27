export type NeuralLabel = 0 | 1;

export type NeuralPoint = {
  readonly x: number;
  readonly y: number;
  readonly label: NeuralLabel;
};

export type NeuralPresetId = "blobs" | "circle" | "xor";

export type NeuralPreset = {
  readonly id: NeuralPresetId;
  readonly label: string;
  readonly description: string;
  readonly seed: number;
};

export const NEURAL_PRESETS: readonly NeuralPreset[] = [
  {
    id: "blobs",
    label: "Blobs",
    description: "Two linearly separable clusters.",
    seed: 20240301,
  },
  {
    id: "circle",
    label: "Circle",
    description: "Inner points versus an outer ring.",
    seed: 20240302,
  },
  {
    id: "xor",
    label: "XOR",
    description: "Opposite corners share a label.",
    seed: 20240303,
  },
];

export const NEURAL_BOUNDS = {
  min: -1.6,
  max: 1.6,
} as const;

export function getNeuralPreset(id: NeuralPresetId): NeuralPreset {
  const preset = NEURAL_PRESETS.find((item) => item.id === id);
  if (!preset) {
    throw new Error(`Unknown neural preset: ${id}`);
  }
  return preset;
}

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let next = Math.imul(state ^ (state >>> 15), 1 | state);
    next ^= next + Math.imul(next ^ (next >>> 7), 61 | next);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rng: () => number): number {
  const u = Math.max(rng(), 1e-12);
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function clampCoord(value: number): number {
  return Math.min(NEURAL_BOUNDS.max, Math.max(NEURAL_BOUNDS.min, value));
}

function makeBlobs(rng: () => number): NeuralPoint[] {
  const points: NeuralPoint[] = [];
  for (let i = 0; i < 24; i += 1) {
    points.push({
      x: clampCoord(-0.7 + gaussian(rng) * 0.18),
      y: clampCoord(-0.7 + gaussian(rng) * 0.18),
      label: 0,
    });
    points.push({
      x: clampCoord(0.7 + gaussian(rng) * 0.18),
      y: clampCoord(0.7 + gaussian(rng) * 0.18),
      label: 1,
    });
  }
  return points;
}

function makeCircle(rng: () => number): NeuralPoint[] {
  const points: NeuralPoint[] = [];
  for (let i = 0; i < 28; i += 1) {
    const innerAngle = rng() * Math.PI * 2;
    const innerRadius = rng() * 0.38;
    points.push({
      x: Math.cos(innerAngle) * innerRadius,
      y: Math.sin(innerAngle) * innerRadius,
      label: 1,
    });

    const outerAngle = rng() * Math.PI * 2;
    const outerRadius = 0.78 + rng() * 0.28;
    points.push({
      x: clampCoord(Math.cos(outerAngle) * outerRadius),
      y: clampCoord(Math.sin(outerAngle) * outerRadius),
      label: 0,
    });
  }
  return points;
}

function makeXor(rng: () => number): NeuralPoint[] {
  const centers: ReadonlyArray<readonly [number, number, NeuralLabel]> = [
    [-0.85, -0.85, 0],
    [-0.85, 0.85, 1],
    [0.85, -0.85, 1],
    [0.85, 0.85, 0],
  ];
  const points: NeuralPoint[] = [];
  for (const [cx, cy, label] of centers) {
    for (let i = 0; i < 10; i += 1) {
      points.push({
        x: clampCoord(cx + gaussian(rng) * 0.12),
        y: clampCoord(cy + gaussian(rng) * 0.12),
        label,
      });
    }
  }
  return points;
}

export function buildPresetPoints(id: NeuralPresetId): NeuralPoint[] {
  const preset = getNeuralPreset(id);
  const rng = mulberry32(preset.seed);
  if (id === "blobs") {
    return makeBlobs(rng);
  }
  if (id === "circle") {
    return makeCircle(rng);
  }
  return makeXor(rng);
}
