import {
  NEURAL_BOUNDS,
  type NeuralPoint,
} from "@/content/neuralPresets";
import { predict, type TrainerState } from "@/components/apps/neural/engine";

export const FIELD_GRID = 160;
export const PROBABILITY_TOLERANCE = 0.0005;

const CLASS0 = { r: 168, g: 86, b: 72 };
const CLASS1 = { r: 62, g: 118, b: 142 };

export type FieldCache = {
  key: string;
  grid: Float32Array;
  size: number;
};

export function dataToCanvas(value: number, size: number): number {
  const span = NEURAL_BOUNDS.max - NEURAL_BOUNDS.min;
  return ((value - NEURAL_BOUNDS.min) / span) * size;
}

export function canvasToData(value: number, size: number): number {
  const span = NEURAL_BOUNDS.max - NEURAL_BOUNDS.min;
  return NEURAL_BOUNDS.min + (value / size) * span;
}

export function fieldCacheKey(
  trainer: TrainerState,
  points: readonly NeuralPoint[],
  cssSize: number,
  dpr: number,
): string {
  const weightKey =
    trainer.kind === "linear"
      ? `${trainer.linear.w1}:${trainer.linear.w2}:${trainer.linear.b}`
      : `${trainer.hidden.bOut}:${trainer.hidden.wOut.join(",")}:${trainer.hidden.bHidden.join(",")}`;
  return `${trainer.kind}:${trainer.step}:${weightKey}:${points.length}:${cssSize}:${dpr}`;
}

export function sampleField(trainer: TrainerState, gridSize: number): Float32Array {
  const grid = new Float32Array(gridSize * gridSize);
  for (let py = 0; py < gridSize; py += 1) {
    const y = canvasToData(gridSize - py - 0.5, gridSize);
    for (let px = 0; px < gridSize; px += 1) {
      const x = canvasToData(px + 0.5, gridSize);
      grid[py * gridSize + px] = predict(trainer, x, y);
    }
  }
  return grid;
}

function mixChannel(probability: number, low: number, high: number): number {
  return Math.round(low * (1 - probability) + high * probability);
}

function drawMarkers(
  context: CanvasRenderingContext2D,
  points: readonly NeuralPoint[],
  size: number,
  selectedIndex: number | null,
) {
  for (let index = 0; index < points.length; index += 1) {
    const point = points[index];
    const cx = dataToCanvas(point.x, size);
    const cy = size - dataToCanvas(point.y, size);
    context.beginPath();
    if (point.label === 0) {
      context.arc(cx, cy, 5.5, 0, Math.PI * 2);
    } else {
      context.moveTo(cx, cy - 6.5);
      context.lineTo(cx + 6, cy + 5);
      context.lineTo(cx - 6, cy + 5);
      context.closePath();
    }
    context.fillStyle = point.label === 1 ? "#7eb6c9" : "#d08974";
    context.fill();
    context.lineWidth = 1.25;
    context.strokeStyle = "#14161c";
    context.stroke();

    if (selectedIndex === index) {
      context.beginPath();
      context.arc(cx, cy, 10, 0, Math.PI * 2);
      context.strokeStyle = "#f3efe6";
      context.lineWidth = 2;
      context.stroke();
    }
  }
}

function drawTicks(context: CanvasRenderingContext2D, size: number) {
  context.save();
  context.strokeStyle = "rgba(232, 226, 214, 0.28)";
  context.fillStyle = "rgba(232, 226, 214, 0.72)";
  context.lineWidth = 1;
  context.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
  context.textAlign = "center";
  context.textBaseline = "top";

  for (const tick of [-1, 0, 1]) {
    const x = dataToCanvas(tick, size);
    const y = size - dataToCanvas(tick, size);
    context.beginPath();
    context.moveTo(x, size - 6);
    context.lineTo(x, size);
    context.stroke();
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(6, y);
    context.stroke();
    if (tick !== 0) {
      context.fillText(String(tick), x, size - 18);
    }
  }
  context.restore();
}

function drawBoundary(
  context: CanvasRenderingContext2D,
  grid: Float32Array,
  gridSize: number,
  size: number,
) {
  const cell = size / gridSize;
  context.save();
  context.strokeStyle = "rgba(243, 239, 230, 0.88)";
  context.lineWidth = 1.25;
  context.beginPath();
  for (let py = 0; py < gridSize; py += 1) {
    for (let px = 0; px < gridSize; px += 1) {
      const probability = grid[py * gridSize + px];
      if (px + 1 < gridSize) {
        const right = grid[py * gridSize + px + 1];
        if ((probability - 0.5) * (right - 0.5) < 0) {
          const t = (0.5 - probability) / (right - probability);
          const x = (px + 0.5 + t) * cell;
          const y = (py + 0.5) * cell;
          context.moveTo(x, y - cell * 0.45);
          context.lineTo(x, y + cell * 0.45);
        }
      }
      if (py + 1 < gridSize) {
        const down = grid[(py + 1) * gridSize + px];
        if ((probability - 0.5) * (down - 0.5) < 0) {
          const t = (0.5 - probability) / (down - probability);
          const x = (px + 0.5) * cell;
          const y = (py + 0.5 + t) * cell;
          context.moveTo(x - cell * 0.45, y);
          context.lineTo(x + cell * 0.45, y);
        }
      }
    }
  }
  context.stroke();
  context.restore();
}

export function drawDecisionField(
  canvas: HTMLCanvasElement,
  trainer: TrainerState,
  points: readonly NeuralPoint[],
  selectedIndex: number | null,
  cache: FieldCache | null,
): FieldCache {
  const context = canvas.getContext("2d");
  const cssSize = canvas.clientWidth || canvas.width;
  const dpr = window.devicePixelRatio || 1;
  const pixelSize = Math.max(1, Math.round(cssSize * dpr));
  if (canvas.width !== pixelSize || canvas.height !== pixelSize) {
    canvas.width = pixelSize;
    canvas.height = pixelSize;
  }
  if (!context) {
    return cache ?? { key: "", grid: new Float32Array(), size: FIELD_GRID };
  }

  const key = fieldCacheKey(trainer, points, cssSize, dpr);
  const nextCache =
    cache && cache.key === key
      ? cache
      : { key, grid: sampleField(trainer, FIELD_GRID), size: FIELD_GRID };

  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  context.clearRect(0, 0, cssSize, cssSize);

  const image = context.createImageData(nextCache.size, nextCache.size);
  for (let i = 0; i < nextCache.grid.length; i += 1) {
    const probability = nextCache.grid[i];
    const offset = i * 4;
    image.data[offset] = mixChannel(probability, CLASS0.r, CLASS1.r);
    image.data[offset + 1] = mixChannel(probability, CLASS0.g, CLASS1.g);
    image.data[offset + 2] = mixChannel(probability, CLASS0.b, CLASS1.b);
    image.data[offset + 3] = 255;
  }

  const buffer = document.createElement("canvas");
  buffer.width = nextCache.size;
  buffer.height = nextCache.size;
  const bufferContext = buffer.getContext("2d");
  if (bufferContext) {
    bufferContext.putImageData(image, 0, 0);
    context.imageSmoothingEnabled = true;
    context.drawImage(buffer, 0, 0, cssSize, cssSize);
  }

  drawBoundary(context, nextCache.grid, nextCache.size, cssSize);
  drawTicks(context, cssSize);
  drawMarkers(context, points, cssSize, selectedIndex);
  return nextCache;
}

export function nearestPointIndex(
  points: readonly NeuralPoint[],
  x: number,
  y: number,
  maxDistance: number,
): number | null {
  let bestIndex: number | null = null;
  let bestDistance = maxDistance;
  for (let index = 0; index < points.length; index += 1) {
    const point = points[index];
    const distance = Math.hypot(point.x - x, point.y - y);
    if (distance <= bestDistance) {
      bestDistance = distance;
      bestIndex = index;
    }
  }
  return bestIndex;
}
