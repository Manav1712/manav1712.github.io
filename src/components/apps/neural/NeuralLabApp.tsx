"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import Link from "next/link";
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
  inspect,
  stepTrainer,
  type ModelKind,
  type TrainerState,
} from "@/components/apps/neural/engine";
import {
  canvasToData,
  drawDecisionField,
  nearestPointIndex,
  type FieldCache,
} from "@/components/apps/neural/drawField";

const STEPS_PER_FRAME = 6;
const LOSS_DOMAIN_MAX = 2;
const HIT_RADIUS_PX = 16;

type LabMode = "inspect" | "add";

function formatFigure(value: number, digits = 3): string {
  return value.toFixed(digits);
}

function clampCoord(value: number): number {
  return Math.min(NEURAL_BOUNDS.max, Math.max(NEURAL_BOUNDS.min, value));
}

function NetworkDiagram({
  trainer,
  inspection,
  selectedUnit,
  onSelectUnit,
}: {
  trainer: TrainerState;
  inspection: ReturnType<typeof inspect> | null;
  selectedUnit: number | null;
  onSelectUnit: (index: number | null) => void;
}) {
  const width = 260;
  const height = trainer.kind === "hidden" ? 168 : 120;
  const inputs = [
    { id: "x", x: 32, y: trainer.kind === "hidden" ? 52 : 36 },
    { id: "y", x: 32, y: trainer.kind === "hidden" ? 116 : 84 },
  ];
  const hidden =
    trainer.kind === "hidden"
      ? Array.from({ length: HIDDEN_UNITS }, (_, index) => ({
          id: `h${index}`,
          x: 130,
          y: 24 + index * 40,
        }))
      : [];
  const output = {
    id: "out",
    x: 228,
    y: trainer.kind === "hidden" ? 84 : 60,
  };

  const edges: Array<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    weight: number;
  }> = [];
  if (trainer.kind === "linear") {
    edges.push(
      {
        x1: inputs[0].x,
        y1: inputs[0].y,
        x2: output.x,
        y2: output.y,
        weight: trainer.linear.w1,
      },
      {
        x1: inputs[1].x,
        y1: inputs[1].y,
        x2: output.x,
        y2: output.y,
        weight: trainer.linear.w2,
      },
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
      aria-label="Network weights and activations for the selected sample"
    >
      {edges.map((edge, index) => (
        <line
          key={index}
          x1={edge.x1}
          y1={edge.y1}
          x2={edge.x2}
          y2={edge.y2}
          stroke={edge.weight >= 0 ? "#8aa890" : "#c48478"}
          strokeWidth={Math.min(4, 1 + Math.abs(edge.weight) * 1.6)}
          strokeOpacity={0.85}
        />
      ))}
      {inputs.map((node) => (
        <g key={node.id}>
          <circle cx={node.x} cy={node.y} r={11} fill="#1a1c22" stroke="#d9d3c7" />
          <text
            x={node.x}
            y={node.y + 4}
            textAnchor="middle"
            fill="#f3efe6"
            fontSize="10"
          >
            {node.id}
          </text>
        </g>
      ))}
      {hidden.map((node, index) => {
        const activation = inspection?.hidden?.units[index]?.activation ?? 0;
        const selected = selectedUnit === index;
        return (
          <g key={node.id}>
            <circle
              cx={node.x}
              cy={node.y}
              r={12}
              fill={`rgba(126, 182, 201, ${0.18 + Math.min(activation, 1) * 0.7})`}
              stroke={selected ? "#f3efe6" : "#d9d3c7"}
              strokeWidth={selected ? 2 : 1}
              role="button"
              tabIndex={0}
              aria-pressed={selected}
              aria-label={`Hidden unit ${index + 1}`}
              onClick={() => onSelectUnit(selected ? null : index)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelectUnit(selected ? null : index);
                }
              }}
            />
            <text
              x={node.x}
              y={node.y + 4}
              textAnchor="middle"
              fill="#f3efe6"
              fontSize="10"
              pointerEvents="none"
            >
              {node.id}
            </text>
          </g>
        );
      })}
      <g>
        <circle
          cx={output.x}
          cy={output.y}
          r={12}
          fill="#1a1c22"
          stroke="#d9d3c7"
        />
        <text
          x={output.x}
          y={output.y + 4}
          textAnchor="middle"
          fill="#f3efe6"
          fontSize="10"
        >
          {output.id}
        </text>
      </g>
    </svg>
  );
}

function LossChart({ history }: { history: readonly number[] }) {
  const width = 240;
  const height = 64;
  if (history.length === 0) {
    return <p className="neural-muted">Run or step to record training loss.</p>;
  }
  const points = history
    .map((loss, index) => {
      const x = history.length === 1 ? 0 : (index / (history.length - 1)) * width;
      const y =
        height - (Math.min(loss, LOSS_DOMAIN_MAX) / LOSS_DOMAIN_MAX) * (height - 8) - 4;
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg
      className="neural-loss-chart"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Training loss history for the current model"
    >
      <polyline fill="none" stroke="#c9c1b2" strokeWidth="1.5" points={points} />
    </svg>
  );
}

export function NeuralLabApp() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fieldWrapRef = useRef<HTMLDivElement>(null);
  const cacheRef = useRef<FieldCache | null>(null);
  const pointsRef = useRef<NeuralPoint[]>(buildPresetPoints("xor"));
  const linearRef = useRef<TrainerState>(createTrainer("linear"));
  const hiddenRef = useRef<TrainerState>(createTrainer("hidden"));
  const modelRef = useRef<ModelKind>("linear");
  const frameRef = useRef<number>(0);
  const headingId = useId();

  const [presetId, setPresetId] = useState<NeuralPresetId>("xor");
  const [modelKind, setModelKind] = useState<ModelKind>("linear");
  const [mode, setMode] = useState<LabMode>("inspect");
  const [addLabel, setAddLabel] = useState<NeuralLabel>(1);
  const [points, setPoints] = useState<NeuralPoint[]>(() => buildPresetPoints("xor"));
  const [linearTrainer, setLinearTrainer] = useState<TrainerState>(() =>
    createTrainer("linear"),
  );
  const [hiddenTrainer, setHiddenTrainer] = useState<TrainerState>(() =>
    createTrainer("hidden"),
  );
  const [running, setRunning] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [entryX, setEntryX] = useState("0");
  const [entryY, setEntryY] = useState("0");
  const [sizeTick, setSizeTick] = useState(0);

  const trainer = modelKind === "linear" ? linearTrainer : hiddenTrainer;
  const selectedPoint =
    selectedIndex !== null ? (points[selectedIndex] ?? null) : null;
  const inspection = selectedPoint
    ? inspect(trainer, selectedPoint.x, selectedPoint.y)
    : null;
  const loss = computeLoss(trainer, points);
  const accuracy = computeAccuracy(trainer, points);

  function commitTrainers(nextLinear: TrainerState, nextHidden: TrainerState) {
    linearRef.current = nextLinear;
    hiddenRef.current = nextHidden;
    setLinearTrainer(nextLinear);
    setHiddenTrainer(nextHidden);
  }

  function replacePoints(nextPoints: NeuralPoint[]) {
    pointsRef.current = nextPoints;
    setPoints(nextPoints);
    setSelectedIndex(null);
    setSelectedUnit(null);
  }

  function resetExperiment(nextPreset: NeuralPresetId, nextKind: ModelKind) {
    const nextPoints = buildPresetPoints(nextPreset);
    setRunning(false);
    setPresetId(nextPreset);
    setModelKind(nextKind);
    modelRef.current = nextKind;
    replacePoints(nextPoints);
    commitTrainers(createTrainer("linear"), createTrainer("hidden"));
    cacheRef.current = null;
  }

  useEffect(() => {
    pointsRef.current = points;
    linearRef.current = linearTrainer;
    hiddenRef.current = hiddenTrainer;
    modelRef.current = modelKind;
  }, [points, linearTrainer, hiddenTrainer, modelKind]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    cacheRef.current = drawDecisionField(
      canvas,
      trainer,
      points,
      selectedIndex,
      cacheRef.current,
    );
  }, [trainer, points, selectedIndex, sizeTick]);

  useEffect(() => {
    const wrap = fieldWrapRef.current;
    if (!wrap) {
      return;
    }
    const observer = new ResizeObserver(() => {
      cacheRef.current = null;
      setSizeTick((value) => value + 1);
    });
    observer.observe(wrap);
    const onResize = () => {
      cacheRef.current = null;
      setSizeTick((value) => value + 1);
    };
    window.addEventListener("resize", onResize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    const stopIfHidden = () => {
      if (document.hidden) {
        setRunning(false);
      }
    };
    document.addEventListener("visibilitychange", stopIfHidden);
    window.addEventListener("pagehide", stopIfHidden);
    return () => {
      document.removeEventListener("visibilitychange", stopIfHidden);
      window.removeEventListener("pagehide", stopIfHidden);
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
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const steps = reduceMotion ? 1 : STEPS_PER_FRAME;
    const tick = () => {
      if (cancelled) {
        return;
      }
      const current =
        modelRef.current === "linear" ? linearRef.current : hiddenRef.current;
      let next = current;
      for (let i = 0; i < steps; i += 1) {
        next = stepTrainer(next, pointsRef.current);
      }
      if (modelRef.current === "linear") {
        linearRef.current = next;
        setLinearTrainer(next);
      } else {
        hiddenRef.current = next;
        setHiddenTrainer(next);
      }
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

  function eventToData(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) {
      return null;
    }
    const rect = canvas.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    return {
      x: canvasToData(px, rect.width),
      y: canvasToData(rect.height - py, rect.height),
      maxDistance:
        ((NEURAL_BOUNDS.max - NEURAL_BOUNDS.min) / rect.width) * HIT_RADIUS_PX,
    };
  }

  function handlePointer(event: PointerEvent<HTMLCanvasElement>) {
    const mapped = eventToData(event);
    if (!mapped) {
      return;
    }
    if (mode === "add") {
      setRunning(false);
      replacePoints([
        ...points,
        { x: clampCoord(mapped.x), y: clampCoord(mapped.y), label: addLabel },
      ]);
      return;
    }
    const index = nearestPointIndex(points, mapped.x, mapped.y, mapped.maxDistance);
    setSelectedIndex(index);
    setSelectedUnit(null);
  }

  function handleCanvasKey(event: KeyboardEvent<HTMLCanvasElement>) {
    if (points.length === 0) {
      return;
    }
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      setSelectedIndex((current) =>
        current === null ? 0 : (current + 1) % points.length,
      );
      setSelectedUnit(null);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      setSelectedIndex((current) =>
        current === null
          ? points.length - 1
          : (current - 1 + points.length) % points.length,
      );
      setSelectedUnit(null);
    } else if (event.key === "Escape") {
      setSelectedIndex(null);
      setSelectedUnit(null);
    }
  }

  function handleAddEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const x = Number(entryX);
    const y = Number(entryY);
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      return;
    }
    setRunning(false);
    replacePoints([...points, { x: clampCoord(x), y: clampCoord(y), label: addLabel }]);
  }

  function stepOnce() {
    setRunning(false);
    if (modelKind === "linear") {
      const next = stepTrainer(linearTrainer, points);
      linearRef.current = next;
      setLinearTrainer(next);
    } else {
      const next = stepTrainer(hiddenTrainer, points);
      hiddenRef.current = next;
      setHiddenTrainer(next);
    }
  }

  const selectedUnitInspection =
    inspection?.hidden && selectedUnit !== null
      ? inspection.hidden.units[selectedUnit]
      : null;

  return (
    <section
      className="neural-lab"
      data-neural-lab=""
      data-engine={NEURAL_ENGINE_MARKER}
      data-model={modelKind}
      data-preset={presetId}
      data-training={running ? "running" : "paused"}
      data-step={trainer.step}
      data-mode={mode}
      data-selected-index={selectedIndex ?? ""}
      data-point-count={points.length}
      aria-labelledby={headingId}
    >
      <h2 id={headingId} className="neural-sr-only">
        XOR decision field
      </h2>

      <div className="neural-bar">
        <label className="neural-field neural-field--bar">
          <span className="neural-sr-only">Preset</span>
          <select
            value={presetId}
            aria-label="Preset"
            onChange={(event) =>
              resetExperiment(event.target.value as NeuralPresetId, modelKind)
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
            onClick={() => {
              setRunning(false);
              setModelKind("linear");
              modelRef.current = "linear";
              setSelectedUnit(null);
            }}
          >
            Linear
          </button>
          <button
            type="button"
            aria-pressed={modelKind === "hidden"}
            onClick={() => {
              setRunning(false);
              setModelKind("hidden");
              modelRef.current = "hidden";
              setSelectedUnit(null);
            }}
          >
            Hidden layer
          </button>
        </div>

        <div className="neural-actions">
          <button
            type="button"
            onClick={() => setRunning(true)}
            disabled={running}
          >
            Run
          </button>
          <button
            type="button"
            onClick={() => setRunning(false)}
            disabled={!running}
            aria-label="Pause"
          >
            Pause
          </button>
          <button type="button" onClick={stepOnce}>
            Step
          </button>
          <button
            type="button"
            onClick={() => resetExperiment(presetId, modelKind)}
            aria-describedby="neural-reset-help"
          >
            Reset
          </button>
        </div>

        <button
          type="button"
          className="neural-info-btn"
          aria-expanded={infoOpen}
          aria-controls="neural-info-panel"
          onClick={() => setInfoOpen((open) => !open)}
        >
          Info
        </button>
      </div>

      <p id="neural-reset-help" className="neural-sr-only">
        Reset restores the current preset samples, initial weights for both
        models, and clears the selection. One step is one full-batch training
        update.
      </p>

      {infoOpen ? (
        <div id="neural-info-panel" className="neural-info" role="region" aria-label="About Neural Lab">
          <p>
            Daniel Gitelman, Vishwak Pabba, and Manav Jairam, UC San Diego, March
            2024.
          </p>
          <p>
            <Link className="nav-link" href="/projects/1_project/">
              Read the archive entry
            </Link>
            {" · "}
            <a
              className="nav-link"
              href="https://github.com/Manav1712/Neural-Network-Viz"
              rel="noopener noreferrer"
            >
              Group project repository
            </a>
            {" · "}
            <a
              className="nav-link"
              href="https://dgitelman1.github.io/Neural-Network-Visualization/"
              rel="noopener noreferrer"
            >
              Open the original demo
            </a>
          </p>
        </div>
      ) : null}

      <div className="neural-workspace">
        <div className="neural-stage">
          <div className="neural-field-wrap" ref={fieldWrapRef}>
            <canvas
              ref={canvasRef}
              className="neural-canvas"
              data-testid="neural-canvas"
              tabIndex={0}
              aria-label="Decision field. Arrow keys move the selected sample. Use Add point to change the dataset."
              onPointerDown={handlePointer}
              onKeyDown={handleCanvasKey}
            />
          </div>
          <div className="neural-legend" aria-hidden="false">
            <span className="neural-legend-item">
              <span className="neural-mark neural-mark--0" /> Class 0 circle
            </span>
            <span className="neural-legend-item">
              <span className="neural-mark neural-mark--1" /> Class 1 triangle
            </span>
            <span className="neural-legend-scale">
              P(class 1) 0 · 0.5 boundary · 1
            </span>
          </div>
          <div className="neural-stage-tools">
            <div className="neural-toggle" role="group" aria-label="Pointer mode">
              <button
                type="button"
                aria-pressed={mode === "inspect"}
                onClick={() => setMode("inspect")}
              >
                Inspect
              </button>
              <button
                type="button"
                aria-pressed={mode === "add"}
                onClick={() => setMode("add")}
              >
                Add point
              </button>
            </div>
            <div className="neural-toggle" role="group" aria-label="Point class">
              <button
                type="button"
                aria-pressed={addLabel === 0}
                onClick={() => {
                  setAddLabel(0);
                  setMode("add");
                }}
              >
                Add class 0
              </button>
              <button
                type="button"
                aria-pressed={addLabel === 1}
                onClick={() => {
                  setAddLabel(1);
                  setMode("add");
                }}
              >
                Add class 1
              </button>
            </div>
          </div>
        </div>

        <aside
          className={`neural-inspector${sheetOpen ? " is-open" : ""}`}
          aria-label="Inspector"
        >
          <button
            type="button"
            className="neural-sheet-toggle"
            aria-expanded={sheetOpen}
            onClick={() => setSheetOpen((open) => !open)}
          >
            {sheetOpen ? "Hide inspector" : "Inspector"}
          </button>

          <div className="neural-inspector-body">
            <p className="neural-metric">
              Step{" "}
              <span data-testid="neural-step" className="neural-figure">
                {trainer.step}
              </span>
            </p>
            <p className="neural-metric">
              Training loss{" "}
              <span data-testid="neural-loss" className="neural-figure">
                {formatFigure(loss)}
              </span>
            </p>
            <p className="neural-metric">
              Training accuracy{" "}
              <span data-testid="neural-accuracy" className="neural-figure">
                {(accuracy * 100).toFixed(0)}%
              </span>
            </p>
            <p className="neural-muted">
              Metrics are measured on the current training points.
            </p>
            <LossChart history={trainer.lossHistory} />

            <label className="neural-field">
              Sample
              <select
                data-testid="neural-sample-picker"
                value={selectedIndex ?? ""}
                onChange={(event) => {
                  const value = event.target.value;
                  setSelectedIndex(value === "" ? null : Number(value));
                  setSelectedUnit(null);
                }}
              >
                <option value="">None</option>
                {points.map((point, index) => (
                  <option key={`${point.x}:${point.y}:${index}`} value={index}>
                    {index + 1} · class {point.label} · ({formatFigure(point.x, 2)},{" "}
                    {formatFigure(point.y, 2)})
                  </option>
                ))}
              </select>
            </label>

            {selectedPoint && inspection ? (
              <div className="neural-selection" data-testid="neural-selection">
                <p>
                  Actual class{" "}
                  <span data-testid="neural-actual-class" className="neural-figure">
                    {selectedPoint.label}
                  </span>
                </p>
                <p>
                  Predicted class{" "}
                  <span data-testid="neural-predicted-class" className="neural-figure">
                    {inspection.predicted}
                  </span>
                </p>
                <p>
                  Class-1 probability{" "}
                  <span data-testid="neural-probability" className="neural-figure">
                    {formatFigure(inspection.probability)}
                  </span>
                </p>
              </div>
            ) : (
              <p className="neural-muted">Select a sample to inspect it.</p>
            )}

            <NetworkDiagram
              trainer={trainer}
              inspection={inspection}
              selectedUnit={selectedUnit}
              onSelectUnit={setSelectedUnit}
            />

            {inspection?.linear ? (
              <div className="neural-contrib" data-testid="neural-linear-contrib">
                <p>
                  x contribution{" "}
                  <span className="neural-figure">
                    {formatFigure(inspection.linear.xContribution)}
                  </span>
                </p>
                <p>
                  y contribution{" "}
                  <span className="neural-figure">
                    {formatFigure(inspection.linear.yContribution)}
                  </span>
                </p>
                <p>
                  Bias{" "}
                  <span className="neural-figure">
                    {formatFigure(inspection.linear.bias)}
                  </span>
                </p>
              </div>
            ) : null}

            {selectedUnitInspection ? (
              <div className="neural-contrib" data-testid="neural-unit-contrib">
                <p>
                  Unit {selectedUnitInspection.index + 1} activation{" "}
                  <span className="neural-figure">
                    {formatFigure(selectedUnitInspection.activation)}
                  </span>
                </p>
                <p>
                  Signed contribution{" "}
                  <span className="neural-figure">
                    {formatFigure(selectedUnitInspection.contribution)}
                  </span>
                </p>
              </div>
            ) : trainer.kind === "hidden" ? (
              <p className="neural-muted">Select a hidden unit to inspect it.</p>
            ) : null}

            <form className="neural-entry" onSubmit={handleAddEntry}>
              <p className="neural-muted">Add a point by coordinates</p>
              <label>
                x
                <input
                  data-testid="neural-entry-x"
                  inputMode="decimal"
                  value={entryX}
                  onChange={(event) => setEntryX(event.target.value)}
                />
              </label>
              <label>
                y
                <input
                  data-testid="neural-entry-y"
                  inputMode="decimal"
                  value={entryY}
                  onChange={(event) => setEntryY(event.target.value)}
                />
              </label>
              <button type="submit">Add entered point</button>
            </form>
          </div>
        </aside>
      </div>
    </section>
  );
}
