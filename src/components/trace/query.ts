import {
  agentTrace,
  defaultTraceSelection,
  type TraceSampleId,
  type TraceSelection,
  type TraceSpanId,
} from "@/content/trace";

export const SAMPLE_IDS: ReadonlySet<TraceSampleId> = new Set(
  Object.keys(agentTrace.samples) as TraceSampleId[],
);

export const SPAN_IDS: ReadonlySet<TraceSpanId> = new Set(
  agentTrace.spans.map((span) => span.id),
);

function isSampleId(value: string | null): value is TraceSampleId {
  return value !== null && SAMPLE_IDS.has(value as TraceSampleId);
}

function isSpanId(value: string | null): value is TraceSpanId {
  return value !== null && SPAN_IDS.has(value as TraceSpanId);
}

export function parseTraceSelection(search: string): TraceSelection {
  const params = new URLSearchParams(
    search.startsWith("?") ? search.slice(1) : search,
  );
  const sampleParam = params.get("sample");
  const spanParam = params.get("span");

  return {
    sample: isSampleId(sampleParam) ? sampleParam : defaultTraceSelection.sample,
    span: isSpanId(spanParam) ? spanParam : defaultTraceSelection.span,
  };
}

export function serializeTraceSearch(selection: TraceSelection): string {
  const params = new URLSearchParams();
  if (selection.sample !== defaultTraceSelection.sample) {
    params.set("sample", selection.sample);
  }
  if (selection.span !== defaultTraceSelection.span) {
    params.set("span", selection.span);
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function buildTraceShareUrl(
  origin: string,
  pathname: string,
  selection: TraceSelection,
): string {
  const normalizedPath = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return `${origin}${normalizedPath}${serializeTraceSearch(selection)}`;
}
