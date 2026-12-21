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
    noteFolder: "engineering",
    pinned: true,
    publishedAt: "2025-11-01",
    displayDate: "Nov 1, 2025",
    featuredOrder: 10,
    sections: [
      {
        heading: "What I build",
        paragraphs: [
          "I build AI infrastructure and developer tools for the engineers who operate multi-step agent systems in production—focusing on observability, routing reliability, and fast debugging workflows.",
          "Before this, I studied computer science at UC San Diego and contributed to convex optimization software at Princeton Research Computing.",
        ],
      },
      {
        heading: "A little outside work",
        paragraphs: [
          "When I am not staring at span timings, I am usually out on a long run or catching up on a favorite show with friends.",
        ],
      },
      {
        heading: "Where to look next",
        paragraphs: [
          "Open the Inside an agent trace walkthrough in Files for a concrete latency debugging problem, or jump to the Contact card for email, résumé, and public profiles.",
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
    aliases: ["latency", "waterfall", "agent observability", "trace", "trace demo"],
    relatedIds: ["why-averages-hid-the-slow-turn"],
    featuredOrder: 1,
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
          "In production agent observability work, I built a session-level trace view so engineers debugging slow or failing turns could inspect individual steps against the same request timeline instead of correlating raw logs by hand.",
          "The timings above use synthetic data to illustrate the layout without exposing internal telemetry.",
        ],
      },
      {
        heading: "Why a session-level trace mattered",
        paragraphs: [
          "Aggregate latency dashboards could show that an agent workflow slowed down, but they could not tell an engineer which step inside a specific turn caused the delay.",
          "Breaking each request into aligned child spans on a shared wall-clock axis made it straightforward to distinguish retrieval overhead, model generation time, and post-processing.",
        ],
      },
    ],
  },
  {
    id: "agent-gateway",
    kind: "project",
    title: "Agent Gateway",
    summary:
      "Shared routing for multi-agent traffic: Terraform prototype, managed gateway evaluation against Apigee, and how teams adopted it.",
    canonicalPath: "/projects/agent-gateway/",
    parentPath: "/projects/",
    parentLabel: "Files",
    folder: "featured-work",
    aliases: ["terraform", "gateway", "infra", "apigee", "routing", "agent gateway"],
    relatedIds: ["how-we-chose-an-agent-gateway"],
    featuredOrder: 2,
    decisionLead: {
      role: "I designed and implemented a shared agent gateway path so teams could route agent traffic through one reviewed control plane instead of bespoke proxies.",
      constraint:
        "Every team needed authenticated routing, quota controls, and consistent observability, but a fully custom gateway would have delayed every migration.",
      decision:
        "Prototype the control plane in Terraform, evaluate a managed gateway against Apigee, and keep Manav's implementation and tests distinct from the security team's review and app teams' migrations.",
      outcome:
        "About ten agents adopted the shared path under a dated rollout window. Teams gained one place to enforce policy without inventing per-service routing glue.",
    },
    sections: [
      {
        heading: "The shared routing problem",
        paragraphs: [
          "As more internal agents reached production, each team reinvented authentication, timeouts, and retry policy in front of model providers. Failures looked different in every service, and security review had no single surface to inspect.",
          "The goal was a shared gateway that could enforce policy once while remaining boring enough for app teams to adopt without a platform rewrite.",
        ],
      },
      {
        heading: "Terraform prototype and Apigee evaluation",
        paragraphs: [
          "I stood up a Terraform prototype that modeled routes, identity hooks, and environment promotion so we could compare configuration drift against a managed option.",
          "We evaluated that path against Apigee for policy expressiveness, operational ownership, and how quickly a new agent could land behind the control plane. The prototype made the trade-offs concrete: what Terraform owned, what a managed gateway would own, and which pieces still needed custom glue.",
        ],
      },
      {
        heading: "Adoption and ownership boundaries",
        paragraphs: [
          "Implementation and automated tests for the gateway path were mine. Security owned review of the policy surface. App teams owned migrating their agents behind the shared route once the path was stable.",
          "About ten agents moved onto the shared path during the dated rollout window. That count is a snapshot for this project and is distinct from the observability dashboard's team count elsewhere on this site.",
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
    noteFolder: "engineering",
    publishedAt: "2025-10-12",
    displayDate: "Oct 12, 2025",
    featuredOrder: 3,
    sections: [
      {
        heading: "The situation",
        paragraphs: [
          "When teams monitored multi-step agent endpoints with top-level averages or percentiles alone, a regression showed up as a higher overall response time with no clear culprit.",
          "Engineers still had to guess whether retrieval slowed down, a model call stalled, or response formatting added overhead. The chart said something was wrong; it never said which step to open first.",
        ],
      },
      {
        heading: "The two options",
        paragraphs: [
          "One option was to keep investing in richer aggregate dashboards: more percentiles, more service tags, more alerting thresholds. That path improved awareness of regressions but still collapsed each turn into a single number.",
          "The other option was to instrument every turn as a session-level waterfall so one request could be inspected as aligned child spans on a shared wall-clock axis. That required more careful span boundaries, but it answered the debugging question directly.",
        ],
      },
      {
        heading: "The observation that changed my mind",
        paragraphs: [
          "During an incident review, two turns with nearly identical top-line latency told completely different stories once the spans were laid out side by side. One burned time in retrieval; the other stalled almost entirely in the model call.",
          "Averages had been hiding that distinction. Seeing the same axis for both turns made it obvious that aggregate charts could never point an engineer at the right step with confidence.",
        ],
      },
      {
        heading: "The outcome",
        paragraphs: [
          "We shipped the session-level trace view and kept the synthetic specimen on this site so visitors can reproduce the comparison without internal telemetry.",
          "Latency triage shifted from log diving to direct visual comparison. The related Files walkthrough, Inside an agent trace, is the interactive version of that decision.",
        ],
      },
    ],
  },
  {
    id: "how-we-chose-an-agent-gateway",
    kind: "note",
    title: "How we chose an agent gateway",
    summary:
      "Why a Terraform-backed shared gateway won over per-team proxies and how Apigee entered the evaluation.",
    canonicalPath: "/notes/how-we-chose-an-agent-gateway/",
    parentPath: "/notes/",
    parentLabel: "Notes",
    aliases: ["gateway", "terraform", "infra", "apigee", "routing"],
    relatedIds: ["agent-gateway"],
    noteFolder: "engineering",
    publishedAt: "2025-09-20",
    displayDate: "Sep 20, 2025",
    featuredOrder: 4,
    sections: [
      {
        heading: "The situation",
        paragraphs: [
          "Multiple agent services needed authenticated egress, quotas, and consistent timeouts, but each team had started with a slightly different proxy and retry recipe.",
          "Security review could not keep pace with one-off configurations, and failures were hard to compare because every front door looked different.",
        ],
      },
      {
        heading: "The two options",
        paragraphs: [
          "We could standardize on a fully custom gateway owned end-to-end by the platform team, accepting longer delivery time in exchange for maximal control.",
          "Or we could prototype a shared path in Terraform, evaluate a managed gateway against Apigee for policy ownership, and keep migrations thin enough that app teams could adopt without rewriting their agents.",
        ],
      },
      {
        heading: "The observation that changed my mind",
        paragraphs: [
          "The Terraform prototype made the real cost visible: most of the pain was configuration drift and review surface, not exotic routing logic.",
          "Once routes, identity hooks, and environment promotion were modeled as code, comparing that path to Apigee became a concrete checklist instead of a slide-deck debate. The managed option won where policy expressiveness and operational ownership mattered; custom glue stayed only where the prototype proved it was still required.",
        ],
      },
      {
        heading: "The outcome",
        paragraphs: [
          "We shipped the shared gateway path with clear ownership boundaries: my implementation and tests, security's policy review, and app-team migrations.",
          "About ten agents landed behind the control plane in the dated rollout window. The Files case study Agent Gateway captures the publishable technical story without inventing client metrics.",
        ],
      },
    ],
  },
  {
    id: "custom-spotify-wrapped",
    kind: "note",
    title: "Custom Spotify Wrapped",
    summary:
      "A short March 2022 script that generates a personal Spotify Wrapped, with one surprising detail from building it.",
    canonicalPath: "/notes/custom-spotify-wrapped/",
    parentPath: "/notes/",
    parentLabel: "Notes",
    aliases: ["music", "spotify", "wrapped", "playlist"],
    relatedIds: [],
    noteFolder: "outside-work",
    publishedAt: "2022-03-15",
    displayDate: "Mar 15, 2022",
    featuredOrder: 20,
    externalLinks: [
      {
        label: "My Spotify Wrapped notebook on GitHub",
        href: "https://github.com/Manav1712/My-Spotify-Wrapped/blob/main/Spotify%20Wrapped.ipynb",
        description: "Publishable notebook that generates a custom Wrapped summary.",
      },
    ],
    sections: [
      {
        heading: "What shipped",
        paragraphs: [
          "In March 2022 I wrote a short script that pulls listening history and produces a custom Spotify Wrapped summary instead of waiting for the yearly drop.",
          "The publishable artifact is the notebook itself: open the GitHub link below to inspect the code path end to end. There is no playback engine, login flow, or third-party embed on this page.",
        ],
      },
      {
        heading: "One surprising detail",
        paragraphs: [
          "The surprise was how quickly a few categorical breakdowns beat a giant ranked list. Grouping by time-of-day and repeated deep cuts made the year feel recognizable long before any recommendation model existed.",
          "I still want to turn the same pipeline into a proper recommendation experiment someday; for now the notebook is the concrete output.",
        ],
      },
    ],
  },
  {
    id: "princeton",
    kind: "project",
    title: "Learning for Optimization under Uncertainty",
    summary:
      "Public research software for optimization under uncertainty, contributed during a summer internship at Princeton Research Computing.",
    canonicalPath: "/projects/princeton/",
    parentPath: "/projects/",
    parentLabel: "Files",
    folder: "research",
    aliases: ["princeton", "lropt", "optimization", "research", "stellato"],
    relatedIds: [],
    featuredOrder: 5,
    externalLinks: [
      {
        label: "stellatogrp/lropt on GitHub",
        href: "https://github.com/stellatogrp/lropt",
        description: "Open-source package for learning robust optimization.",
      },
    ],
    sections: [
      {
        heading: "Problem and contribution",
        paragraphs: [
          "Optimization under uncertainty needs solvers that can learn from data while remaining reliable for scientific workloads.",
          "During a summer internship at Princeton Research Computing under Professor Bartolomeo Stellato, I contributed to algorithmic solvers used in that research software.",
          "The public package lives at stellatogrp/lropt on GitHub, where readers can inspect the source directly.",
        ],
      },
    ],
  },
];
