"use client";

import { useEffect, useRef, useState } from "react";
import { CopyActionButton } from "@/components/CopyActionButton";
import {
  agentTrace,
  defaultTraceSelection,
  type TraceSampleId,
  type TraceSelection,
  type TraceSpanId,
} from "@/content/trace";
import { barBox } from "./geometry";
import { buildTraceShareUrl, parseTraceSelection, serializeTraceSearch } from "./query";

const numberFormat = new Intl.NumberFormat("en-US");

const spanById = new Map(
  agentTrace.spans.map((span) => [span.id, span] as const),
);

function formatMs(ms: number): string {
  return numberFormat.format(ms);
}

function getSpan(spanId: TraceSpanId) {
  const span = spanById.get(spanId);
  if (!span) {
    throw new Error(`Missing trace span "${spanId}"`);
  }
  return span;
}

function rowTiming(spanId: TraceSpanId, comparing: boolean): string {
  const span = getSpan(spanId);
  const baseMs = span.base.endMs - span.base.startMs;
  if (!comparing) {
    return `${formatMs(baseMs)} ms`;
  }
  const slowMs = span.slow.endMs - span.slow.startMs;
  return `${formatMs(baseMs)} / ${formatMs(slowMs)} ms`;
}

function writeSelectionToUrl(selection: TraceSelection) {
  const next = `${window.location.pathname}${serializeTraceSearch(selection)}${window.location.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next !== current) {
    window.history.replaceState(window.history.state, "", next);
  }
}

export function TraceTimeline() {
  const [selection, setSelection] = useState<TraceSelection>(defaultTraceSelection);
  const skipUrlWrite = useRef(true);
  const comparing = selection.sample === "slow";
  const axisMs = comparing
    ? agentTrace.samples.slow.totalMs
    : agentTrace.samples.base.totalMs;
  const detail = comparing
    ? getSpan(selection.span).copy.compare
    : getSpan(selection.span).copy.base;

  useEffect(() => {
    function syncFromLocation() {
      skipUrlWrite.current = true;
      setSelection(parseTraceSelection(window.location.search));
    }

    syncFromLocation();
    window.addEventListener("popstate", syncFromLocation);
    return () => window.removeEventListener("popstate", syncFromLocation);
  }, []);

  useEffect(() => {
    if (skipUrlWrite.current) {
      skipUrlWrite.current = false;
      return;
    }
    writeSelectionToUrl(selection);
  }, [selection]);

  function selectSample(sample: TraceSampleId) {
    setSelection((current) => ({ ...current, sample }));
  }

  function selectSpan(span: TraceSpanId) {
    setSelection((current) => ({ ...current, span }));
  }

  return (
    <section
      className="section-block surface-card trace-specimen"
      aria-labelledby="trace-summary-heading"
    >
      <p className="muted">{agentTrace.disclaimer}</p>
      <h2 id="trace-summary-heading">{agentTrace.question}</h2>
      <p className="tabular-nums">
        Total wall-clock request time: {agentTrace.samples.base.totalMs} ms
      </p>

      <div className="trace-toggle" role="group" aria-label="Request sample">
        <button
          type="button"
          aria-pressed={selection.sample === "base"}
          onClick={() => selectSample("base")}
        >
          {agentTrace.samples.base.label}
        </button>
        <button
          type="button"
          aria-pressed={selection.sample === "slow"}
          onClick={() => selectSample("slow")}
        >
          {agentTrace.samples.slow.label}
        </button>
      </div>

      <div className="trace-body">
        <div className="trace-chart">
          {comparing && <p className="trace-legend">{agentTrace.legend}</p>}
          <div className="trace-axis tabular-nums">
            <span className="trace-axis-scale">
              <span>0 ms</span>
              <span>{formatMs(axisMs)} ms</span>
            </span>
          </div>
          <div className="trace-rows">
            {agentTrace.spans.map((span) => (
              <button
                key={span.id}
                type="button"
                className="trace-row"
                aria-pressed={selection.span === span.id}
                onClick={() => selectSpan(span.id)}
              >
                <span className="trace-row-label">{span.label}</span>
                <span className={`trace-track${comparing ? " trace-track--compare" : ""}`}>
                  {comparing ? (
                    <>
                      <span
                        className="trace-span-bar"
                        data-span={span.id}
                        data-layer="upper"
                        style={{
                          ...barBox(span.base.startMs, span.base.endMs, axisMs),
                          backgroundColor: span.color,
                        }}
                      />
                      <span
                        className="trace-span-bar"
                        data-span={span.id}
                        data-layer="lower"
                        style={{
                          ...barBox(span.slow.startMs, span.slow.endMs, axisMs),
                          backgroundColor: span.color,
                        }}
                      />
                    </>
                  ) : (
                    <span
                      className="trace-span-bar"
                      data-span={span.id}
                      data-layer="single"
                      style={{
                        ...barBox(span.base.startMs, span.base.endMs, axisMs),
                        backgroundColor: span.color,
                      }}
                    />
                  )}
                </span>
                <span className="trace-row-ms tabular-nums">{rowTiming(span.id, comparing)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="trace-readout">
          <p className="trace-detail" aria-live="polite">
            {detail}
          </p>
          {comparing && <p className="trace-delta tabular-nums">{agentTrace.deltaLine}</p>}
          <div className="trace-actions">
            <CopyActionButton
              key={`${selection.sample}:${selection.span}`}
              label="Copy link"
              copiedLabel="Link copied"
              fallbackLabel="Shareable link"
              value={
                typeof window === "undefined"
                  ? ""
                  : buildTraceShareUrl(
                      window.location.origin,
                      window.location.pathname,
                      selection,
                    )
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
}
