"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import {
  NEURAL_BOUNDS,
  NEURAL_PRESETS,
  buildPresetPoints,
  type NeuralLabel,
  type NeuralPoint,
  type NeuralPresetId,
} from "@/content/neuralPresets";
import {
  HIDDEN_UNITS,
  NEURAL_ENGINE_MARKER,
  computeAccuracy,
  computeLoss,
  createTrainer,
  predict,
  stepTrainer,
  type ModelKind,
  type TrainerState,
} from "@/components/apps/neural/engine";

const STEPS_PER_FRAME = 6;
const CANVAS_SIZE = 320;

function dataToCanvas(value: number, size: number): number {
  const span = NEURAL_BOUNDS.max - NEURAL_BOUNDS.min;
  return ((value - NEURAL_BOUNDS.min) / span) * size;
}

function canvasToData(value: number, size: number): number {
  const span = NEURAL_BOUNDS.max - NEURAL_BOUNDS.min;
  return NEURAL_BOUNDS.min + (value / size) * span;
}

function drawLab(
  canvas: HTMLCanvasElement,
  trainer: TrainerState,
  points: readonly NeuralPoint[],
) {
  const context = canvas.getContext("2d");
  if (!context) {
    return;
  }
  const size = canvas.width;
  const image = context.createImageData(size, size);
  for (let py = 0; py < size; py += 1) {
    const y = canvasToData(size - py, size);
    for (let px = 0; px < size; px += 1) {
      const x = canvasToData(px, size);
      const probability = predict(trainer, x, y);
      const index = (py * size + px) * 4;
      image.data[index] = Math.round(220 * (1 - probability) + 70 * probability);
      image.data[index + 1] = Math.round(90 * (1 - probability) + 150 * probability);
      image.data[index + 2] = Math.round(110 * (1 - probability) + 230 * probability);
      image.data[index + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);

  for (const point of points) {
    const cx = dataToCanvas(point.x, size);
    const cy = size - dataToCanvas(point.y, size);
    context.beginPath();
    context.arc(cx, cy, 5, 0, Math.PI * 2);
    context.fillStyle = point.label === 1 ? "#7ec8ff" : "#ff8d8d";
    context.fill();
    context.lineWidth = 1.5;
    context.strokeStyle = "#101018";
    context.stroke();
  }
}

function NetworkDiagram({ trainer }: { trainer: TrainerState }) {
  const width = 280;
  const height = 180;
  const inputs = [
    { id: "x", x: 36, y: 58 },
    { id: "y", x: 36, y: 122 },
  ];
  const hidden =
    trainer.kind === "hidden"
      ? Array.from({ length: HIDDEN_UNITS }, (_, index) => ({
          id: `h${index}`,
          x: 140,
          y: 28 + index * 40,
        }))
      : [];
  const output = { id: "out", x: trainer.kind === "hidden" ? 244 : 244, y: 90 };

  const edges: Array<{ x1: number; y1: number; x2: number; y2: number; weight: number }> =
    [];
  if (trainer.kind === "linear") {
    edges.push(
      { x1: inputs[0].x, y1: inputs[0].y, x2: output.x, y2: output.y, weight: trainer.linear.w1 },
      { x1: inputs[1].x, y1: inputs[1].y, x2: output.x, y2: output.y, weight: trainer.linear.w2 },
    );
  } else {
    for (let i = 0; i < HIDDEN_UNITS; i += 1) {
      edges.push(
        {
          x1: inputs[0].x,
          y1: inputs[0].y,
          x2: hidden[i].x,
          y2: hidden[i].y,
          weight: trainer.hidden.wHidden[i][0],
        },
        {
          x1: inputs[1].x,
          y1: inputs[1].y,
          x2: hidden[i].x,
          y2: hidden[i].y,
          weight: trainer.hidden.wHidden[i][1],
        },
        {
          x1: hidden[i].x,
          y1: hidden[i].y,
          x2: output.x,
          y2: output.y,
          weight: trainer.hidden.wOut[i],
        },
      );
    }
  }

  return (
    <svg
      className="neural-network"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Network weights from the current training state"
    >
      {edges.map((edge, index) => (
        <line
          key={index}
          x1={edge.x1}
          y1={edge.y1}
          x2={edge.x2}
          y2={edge.y2}
          stroke={edge.weight >= 0 ? "#7dcea0" : "#ff8d8d"}
          strokeWidth={Math.min(6, 1 + Math.abs(edge.weight) * 2)}
          strokeOpacity={0.9}
        />
      ))}
      {[...inputs, ...hidden, output].map((node) => (
        <g key={node.id}>
          <circle cx={node.x} cy={node.y} r={12} fill="#1c1c20" stroke="#f5f5f7" />
          <text
            x={node.x}
            y={node.y + 4}
            textAnchor="middle"
            fill="#f5f5f7"
            fontSize="10"
          >
            {node.id}
          </text>
        </g>
      ))}
    </svg>
  );
}

function LossChart({ history }: { history: readonly number[] }) {
  const width = 280;
  const height = 72;
  if (history.length === 0) {
    return <p className="muted">Step or train to record loss.</p>;
  }
  const max = Math.max(...history, 0.01);
  const points = history
    .map((loss, index) => {
      const x = history.length === 1 ? 0 : (index / (history.length - 1)) * width;
      const y = height - (loss / max) * (height - 8) - 4;
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg
      className="neural-loss-chart"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Recent training loss"
    >
      <polyline fill="none" stroke="#64adff" strokeWidth="2" points={points} />
    </svg>
  );
}

export function NeuralLabApp() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointsRef = useRef<NeuralPoint[]>(buildPresetPoints("xor"));
  const trainerRef = useRef<TrainerState>(createTrainer("hidden"));
  const frameRef = useRef<number>(0);

  const [presetId, setPresetId] = useState<NeuralPresetId>("xor");
  const [modelKind, setModelKind] = useState<ModelKind>("hidden");
  const [addLabel, setAddLabel] = useState<NeuralLabel>(1);
  const [points, setPoints] = useState<NeuralPoint[]>(() => buildPresetPoints("xor"));
  const [trainer, setTrainer] = useState<TrainerState>(() => createTrainer("hidden"));
  const [running, setRunning] = useState(false);

  useEffect(() => {
    pointsRef.current = points;
    trainerRef.current = trainer;
    const canvas = canvasRef.current;
    if (canvas) {
      drawLab(canvas, trainer, points);
    }
  }, [trainer, points]);

  useEffect(() => {
    const stopIfHidden = () => {
      if (document.hidden) {
        setRunning(false);
      }
    };
    document.addEventListener("visibilitychange", stopIfHidden);
    return () => {
      document.removeEventListener("visibilitychange", stopIfHidden);
      setRunning(false);
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = 0;
      }
    };
  }, []);

  useEffect(() => {
    if (!running) {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = 0;
      }
      return;
    }

    let cancelled = false;
    const tick = () => {
      if (cancelled) {
        return;
      }
      let next = trainerRef.current;
      for (let i = 0; i < STEPS_PER_FRAME; i += 1) {
        next = stepTrainer(next, pointsRef.current);
      }
      trainerRef.current = next;
      setTrainer(next);
      frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = 0;
      }
    };
  }, [running]);

  function resetLab(nextPreset: NeuralPresetId, nextKind: ModelKind) {
    const nextPoints = buildPresetPoints(nextPreset);
    const nextTrainer = createTrainer(nextKind);
    setRunning(false);
    setPresetId(nextPreset);
    setModelKind(nextKind);
    setPoints(nextPoints);
    setTrainer(nextTrainer);
  }

  function handleCanvasClick(event: MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const py = ((event.clientY - rect.top) / rect.height) * canvas.height;
    const x = canvasToData(px, canvas.width);
    const y = canvasToData(canvas.height - py, canvas.height);
    setPoints((current) => [...current, { x, y, label: addLabel }]);
  }

  const loss = computeLoss(trainer, points);
  const accuracy = computeAccuracy(trainer, points);

  return (
    <section
      className="neural-lab"
      data-neural-lab=""
      data-engine={NEURAL_ENGINE_MARKER}
      data-model={modelKind}
      data-preset={presetId}
      data-training={running ? "running" : "paused"}
      data-step={trainer.step}
    >
      <div className="neural-controls">
        <label className="neural-field">
          Preset
          <select
            value={presetId}
            onChange={(event) =>
              resetLab(event.target.value as NeuralPresetId, modelKind)
            }
          >
            {NEURAL_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
        </label>

        <div className="neural-toggle" role="group" aria-label="Model">
          <button
            type="button"
            aria-pressed={modelKind === "linear"}
            onClick={() => resetLab(presetId, "linear")}
          >
            Linear
          </button>
          <button
            type="button"
            aria-pressed={modelKind === "hidden"}
            onClick={() => resetLab(presetId, "hidden")}
          >
            Hidden layer
          </button>
        </div>

        <div className="neural-toggle" role="group" aria-label="Point class">
          <button
            type="button"
            aria-pressed={addLabel === 0}
            onClick={() => setAddLabel(0)}
          >
            Add class 0
          </button>
          <button
            type="button"
            aria-pressed={addLabel === 1}
            onClick={() => setAddLabel(1)}
          >
            Add class 1
          </button>
        </div>

        <div className="neural-actions">
          <button type="button" onClick={() => setRunning(true)} disabled={running}>
            Train
          </button>
          <button type="button" onClick={() => setRunning(false)} disabled={!running}>
            Pause
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setTrainer((current) => stepTrainer(current, points));
            }}
          >
            Step
          </button>
          <button type="button" onClick={() => resetLab(presetId, modelKind)}>
            Reset
          </button>
        </div>
      </div>

      <div className="neural-stage">
        <canvas
          ref={canvasRef}
          className="neural-canvas"
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          data-testid="neural-canvas"
          onClick={handleCanvasClick}
        />
        <p className="muted">
          Click the plot to add a class {addLabel} point. Red is class 0, blue is class 1.
        </p>
      </div>

      <div className="neural-readouts">
        <p>
          Step <span data-testid="neural-step">{trainer.step}</span>
        </p>
        <p>
          Loss{" "}
          <span data-testid="neural-loss" className="tabular-nums">
            {loss.toFixed(3)}
          </span>
        </p>
        <p>
          Accuracy{" "}
          <span data-testid="neural-accuracy" className="tabular-nums">
            {(accuracy * 100).toFixed(0)}%
          </span>
        </p>
        <LossChart history={trainer.lossHistory} />
        <NetworkDiagram trainer={trainer} />
      </div>
    </section>
  );
}
