import type { DocumentRecord } from "./types";

export const documents: readonly DocumentRecord[] = [
  {
    id: "agent-observability",
    kind: "project",
    title: "Inside an agent trace",
    summary:
      "Where did this request spend 1.2 seconds? Session-level tracing for multi-step AI agent workflows.",
    canonicalPath: "/projects/agent-observability/",
    parentPath: "/projects/",
    parentLabel: "Files",
    folder: "featured-work",
    aliases: ["latency", "waterfall", "agent observability", "trace"],
    relatedIds: ["why-averages-hid-the-slow-turn"],
    decisionLead: {
      role: "I built a session-level trace view so engineers debugging slow or failing turns could inspect individual steps against the same request timeline.",
      constraint:
        "Aggregate latency dashboards could show that an agent workflow slowed down, but they could not tell an engineer which step inside a specific turn caused the delay.",
      decision:
        "Break each request into aligned child spans on a shared wall-clock axis.",
      outcome:
        "Retrieval overhead, model generation time, and post-processing become distinguishable. The timings on this page use synthetic data and do not expose internal telemetry.",
    },
    traceSummary: {
      disclaimer: "Illustrative trace · synthetic data",
      question: "Where did this request spend 1.2 seconds?",
      totalMs: 1200,
      rows: [
        {
          id: "retrieve",
          label: "Retrieve context",
          startMs: 40,
          endMs: 240,
          detail: "200 ms fetching context before the model call.",
        },
        {
          id: "model",
          label: "Model call",
          startMs: 260,
          endMs: 1060,
          detail: "800 ms, about two-thirds of the 1.2-second request.",
        },
        {
          id: "format",
          label: "Format response",
          startMs: 1080,
          endMs: 1180,
          detail: "100 ms preparing the result after generation.",
        },
      ],
    },
    sections: [
      {
        heading: "Why a session-level trace mattered",
        paragraphs: [
          "Aggregate latency dashboards could show that an agent workflow slowed down, but they could not tell an engineer which step inside a specific turn caused the delay.",
          "Breaking each request into aligned child spans on a shared wall-clock axis made it straightforward to distinguish retrieval overhead, model generation time, and post-processing.",
        ],
      },
      {
        heading: "Real-world observability work",
        paragraphs: [
          "In production agent observability work, I built a session-level trace view so engineers debugging slow or failing turns could inspect individual steps against the same request timeline instead of correlating raw logs by hand.",
          "The timings above use synthetic data to illustrate the layout without exposing internal telemetry.",
        ],
      },
    ],
  },
  {
    id: "why-averages-hid-the-slow-turn",
    kind: "note",
    title: "Why averages hid the slow turn",
    summary:
      "Why aggregate latency charts signaled a slowdown without showing engineers which step to fix.",
    canonicalPath: "/notes/why-averages-hid-the-slow-turn/",
    parentPath: "/notes/",
    parentLabel: "Notes",
    aliases: ["latency", "observability", "averages", "slow turn"],
    relatedIds: ["agent-observability"],
    sections: [
      {
        heading: "The debugging bottleneck",
        paragraphs: [
          "When teams monitored multi-step agent endpoints with top-level averages or percentiles alone, a regression showed up as a higher overall response time with no clear culprit.",
          "Engineers still had to guess whether retrieval slowed down, a model call stalled, or response formatting added overhead.",
        ],
      },
      {
        heading: "What changed with a session view",
        paragraphs: [
          "Placing every span from a single turn onto one wall-clock axis immediately surfaced which step accounted for the extra wall time and preserved uninstrumented gaps between steps.",
          "That single change turned latency triage from log-diving into direct visual comparison.",
        ],
      },
    ],
  },
];
