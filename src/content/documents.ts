import type { DocumentRecord } from "./types";

export const documents: readonly DocumentRecord[] = [
  {
    id: "start-here",
    kind: "note",
    title: "Start here",
    summary:
      "I build AI infrastructure and tools for the engineers who run it. Background, featured work, and how to reach me.",
    canonicalPath: "/notes/start-here/",
    parentPath: "/notes/",
    parentLabel: "Notes",
    aliases: ["about", "bio", "intro", "manav", "start here"],
    relatedIds: ["agent-observability", "why-averages-hid-the-slow-turn"],
    sections: [
      {
        heading: "What I build",
        paragraphs: [
          "I build AI infrastructure and developer tools for the engineers who operate multi-step agent systems in production—focusing on observability, routing reliability, and fast debugging workflows.",
          "Before this, I studied computer science at UC San Diego and worked on convex optimization software at Princeton.",
        ],
      },
      {
        heading: "Where to look next",
        paragraphs: [
          "Open Inside an agent trace in Files for a concrete walkthrough of a latency debugging problem, or grab my résumé PDF and direct contact details from the Home Screen.",
        ],
      },
    ],
  },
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
    traceFixtureId: "agent-request",
    sections: [
      {
        heading: "Real-world observability work",
        paragraphs: [
          "The production question was where a single agent turn spent its time when an aggregate chart said the workflow had slowed down. I built a session-level trace so an engineer could inspect that turn's steps on one timeline instead of correlating raw logs.",
          "The chart above is an illustrative trace with synthetic timings. Those numbers are not internal telemetry, and they are not the production measurements.",
        ],
      },
      {
        heading: "Why a session-level trace mattered",
        paragraphs: [
          "The alternative was to stay with aggregate latency dashboards. Averages and percentiles can show that an endpoint got slower. They cannot show which step inside one request caused it.",
          "Putting retrieval, the model call, and response formatting on one wall-clock axis leaves the gaps between those steps visible. The person debugging can see which step grew, and which steps did not.",
        ],
      },
    ],
  },
  {
    id: "agent-gateway",
    kind: "project",
    title: "A shared agent gateway",
    summary:
      "A Terraform prototype for one shared agent route, set against a managed gateway.",
    canonicalPath: "/projects/agent-gateway/",
    parentPath: "/projects/",
    parentLabel: "Files",
    folder: "featured-work",
    aliases: ["terraform", "apigee", "gateway", "infra"],
    relatedIds: [],
    decisionLead: {
      role: "I built the Terraform prototype and the tests for a shared route in front of agent traffic.",
      constraint:
        "Each team had been wiring its own path to model providers. A managed gateway, Apigee, was the packaged alternative.",
      decision:
        "Prototype the shared gateway in Terraform, and keep that implementation and its tests separate from the security team's review and from each app team's migration.",
      outcome:
        "The prototype made the shared route concrete enough to evaluate. About ten agents was the adoption measure for this project at the time, and that count is a dated snapshot rather than a current inventory.",
    },
    sections: [
      {
        heading: "The shared routing problem",
        paragraphs: [
          "Agent calls were leaving through paths that each team owned. Authentication, timeouts, and the provider target then had to be repeated, and a fix in one path did not fix the others.",
        ],
      },
      {
        heading: "Apigee and the Terraform prototype",
        paragraphs: [
          "Apigee was the managed gateway under consideration. The Terraform prototype was a shared route we could plan and test alongside the rest of the infrastructure, which made the comparison about a specific path rather than a product brochure.",
          "I owned the prototype and its tests. The security team owned the review of the path. App teams owned their migrations onto it.",
        ],
      },
    ],
  },
  {
    id: "princeton",
    kind: "project",
    title: "Convex optimization under uncertainty",
    summary:
      "Public research software for optimization under uncertainty, from the Princeton lab package CVXRO.",
    canonicalPath: "/projects/princeton/",
    parentPath: "/projects/",
    parentLabel: "Files",
    folder: "research",
    aliases: ["princeton", "lropt", "optimization"],
    relatedIds: [],
    links: [
      {
        label: "stellatogrp/lropt",
        href: "https://github.com/stellatogrp/lropt",
      },
    ],
    sections: [
      {
        heading: "Public package",
        paragraphs: [
          "CVXRO, in the public stellatogrp/lropt repository, is a Python package built on CVXPY for convex optimization problems that have to hold under uncertainty.",
          "Manav Jairam is named on that repository's team list, with the other contributors to the package.",
          "The repository is where to inspect the code; this entry does not claim a particular commit.",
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
