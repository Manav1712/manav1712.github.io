export const agentTrace = {
  id: "agent-request",
  disclaimer: "Illustrative trace · synthetic data",
  question: "Where did this request spend 1.2 seconds?",
  legend:
    "Upper bar = original request. Lower bar = slower request. Both share a 2,000 ms axis.",
  deltaLine: "The slower request is +800 ms longer.",
  samples: {
    base: {
      id: "base",
      label: "1.2 s request",
      totalMs: 1200,
    },
    slow: {
      id: "slow",
      label: "Compare slower request",
      totalMs: 2000,
    },
  },
  spans: [
    {
      id: "retrieve",
      label: "Retrieve context",
      color: "#78cbbf",
      base: { startMs: 40, endMs: 240 },
      slow: { startMs: 40, endMs: 240 },
      copy: {
        base: "Retrieve context. 200 ms fetching context before the model call.",
        compare:
          "Retrieval stays at 200 ms in both requests. It adds none of the 800 ms difference.",
      },
    },
    {
      id: "model",
      label: "Model call",
      color: "#a19af4",
      base: { startMs: 260, endMs: 1060 },
      slow: { startMs: 260, endMs: 1860 },
      copy: {
        base: "Model call. 800 ms, about two-thirds of the 1.2-second request.",
        compare:
          "The model call grows from 800 to 1,600 ms. It accounts for all 800 ms of extra wall time in this example.",
      },
    },
    {
      id: "format",
      label: "Format response",
      color: "#f3b36b",
      base: { startMs: 1080, endMs: 1180 },
      slow: { startMs: 1880, endMs: 1980 },
      copy: {
        base: "Format response. 100 ms preparing the result after generation.",
        compare:
          "Formatting starts later but still takes 100 ms in each request. The delay came earlier.",
      },
    },
  ],
} as const;

export type TraceSpanId = (typeof agentTrace.spans)[number]["id"];
export type TraceSampleId = keyof typeof agentTrace.samples;

export type TraceSelection = {
  sample: TraceSampleId;
  span: TraceSpanId;
};

export const defaultTraceSelection: TraceSelection = {
  sample: "base",
  span: "model",
};
