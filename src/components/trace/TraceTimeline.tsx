"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  agentTrace,
  defaultTraceSelection,
  type TraceSampleId,
  type TraceSelection,
  type TraceSpanId,
} from "@/content/trace";
import { barBox } from "./geometry";

const SELECTION_EVENT = "trace-selection-change";

const numberFormat = new Intl.NumberFormat("en-US");

function formatMs(ms: number): string {
  return numberFormat.format(ms);
}

function spanById(spanId: TraceSpanId) {
  const span = agentTrace.spans.find((item) => item.id === spanId);
  if (!span) {
    throw new Error(`Missing trace span "${spanId}"`);
  }
  return span;
}

function rowTiming(spanId: TraceSpanId, comparing: boolean): string {
  const span = spanById(spanId);
  const baseMs = span.base.endMs - span.base.startMs;
  if (!comparing) {
    return `${formatMs(baseMs)} ms`;
  }
  const slowMs = span.slow.endMs - span.slow.startMs;
  return `${formatMs(baseMs)} / ${formatMs(slowMs)} ms`;
}

function isSampleId(value: string | null): value is TraceSampleId {
  return value === "base" || value === "slow";
}

function isSpanId(value: string | null): value is TraceSpanId {
  return value === "retrieve" || value === "model" || value === "format";
}

function readSelection(search: string): TraceSelection {
  const params = new URLSearchParams(search);
  const sample = params.get("sample");
  const span = params.get("span");
  return {
    sample: isSampleId(sample) ? sample : defaultTraceSelection.sample,
    span: isSpanId(span) ? span : defaultTraceSelection.span,
  };
}

function isDefaultSelection(selection: TraceSelection): boolean {
  return (
    selection.sample === defaultTraceSelection.sample &&
    selection.span === defaultTraceSelection.span
  );
}

function syncSelectionToUrl(selection: TraceSelection) {
  const url = new URL(window.location.href);
  if (isDefaultSelection(selection)) {
    url.searchParams.delete("sample");
    url.searchParams.delete("span");
  } else {
    url.searchParams.set("sample", selection.sample);
    url.searchParams.set("span", selection.span);
  }
  const next = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next !== current) {
    window.history.replaceState(window.history.state, "", next);
  }
}

function shareUrl(selection: TraceSelection): string {
  const url = new URL(window.location.href);
  url.hash = "";
  url.searchParams.set("sample", selection.sample);
  url.searchParams.set("span", selection.span);
  return url.toString();
}

let snapshotSearch: string | null = null;
let snapshotSelection: TraceSelection = defaultTraceSelection;

function getSnapshot(): TraceSelection {
  const search = window.location.search;
  if (search !== snapshotSearch) {
    snapshotSearch = search;
    const parsed = readSelection(search);
    snapshotSelection = isDefaultSelection(parsed) ? defaultTraceSelection : parsed;
  }
  return snapshotSelection;
}

function getServerSnapshot(): TraceSelection {
  return defaultTraceSelection;
}

function subscribe(onStoreChange: () => void) {
  syncSelectionToUrl(readSelection(window.location.search));
  snapshotSearch = null;
  window.addEventListener("popstate", onStoreChange);
  window.addEventListener(SELECTION_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("popstate", onStoreChange);
    window.removeEventListener(SELECTION_EVENT, onStoreChange);
  };
}

function publishSelection(selection: TraceSelection) {
  syncSelectionToUrl(selection);
  snapshotSearch = window.location.search;
  snapshotSelection = isDefaultSelection(selection) ? defaultTraceSelection : selection;
  window.dispatchEvent(new Event(SELECTION_EVENT));
}

export function TraceTimeline() {
  const selection = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [failedUrl, setFailedUrl] = useState("");
  const fallbackRef = useRef<HTMLInputElement>(null);
  const comparing = selection.sample === "slow";
  const axisMs = comparing
    ? agentTrace.samples.slow.totalMs
    : agentTrace.samples.base.totalMs;
  const detail = comparing
    ? spanById(selection.span).copy.compare
    : spanById(selection.span).copy.base;

  useEffect(() => {
    if (copyState !== "failed") {
      return;
    }
    const field = fallbackRef.current;
    if (!field) {
      return;
    }
    field.focus();
    field.select();
  }, [copyState, failedUrl]);

  function clearCopyStatus() {
    setCopyState("idle");
    setFailedUrl("");
  }

  function selectSample(sample: TraceSampleId) {
    clearCopyStatus();
    publishSelection({ ...selection, sample });
  }

  function selectSpan(span: TraceSpanId) {
    clearCopyStatus();
    publishSelection({ ...selection, span });
  }

  async function copyLink() {
    const href = shareUrl(selection);
    try {
      await navigator.clipboard.writeText(href);
      setFailedUrl("");
      setCopyState("copied");
    } catch {
      setFailedUrl(href);
      setCopyState("failed");
    }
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
          <button type="button" className="trace-copy" onClick={() => void copyLink()}>
            Copy link
          </button>
          <p className="trace-copy-status" aria-live="polite">
            {copyState === "copied" ? "Link copied" : ""}
          </p>
          {copyState === "failed" && (
            <input
              ref={fallbackRef}
              className="trace-copy-fallback"
              readOnly
              value={failedUrl}
              aria-label="Shareable trace link"
            />
          )}
        </div>
      </div>
    </section>
  );
}
