import type { DocumentRecord } from "./types";

export const documents: readonly DocumentRecord[] = [
  {
    id: "start-here",
    kind: "note",
    title: "Start here",
    summary:
      "Background, public work, and how to explore notes, files, calculator, and contact details.",
    canonicalPath: "/notes/start-here/",
    parentPath: "/notes/",
    parentLabel: "Notes",
    aliases: ["about", "bio", "intro", "manav", "start here"],
    relatedIds: ["princeton", "custom-spotify-wrapped"],
    noteFolder: "engineering",
    pinned: true,
    publishedAt: "2025-11-01",
    displayDate: "Nov 1, 2025",
    featuredOrder: 10,
    sections: [
      {
        heading: "Background",
        paragraphs: [
          "I studied computer science at UC San Diego and contributed to convex optimization software during a summer internship at Princeton Research Computing.",
          "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
        ],
      },
      {
        heading: "Around this workspace",
        paragraphs: [
          "Use Notes to read published entries or compose local drafts saved on your device, open Calculator from Play for quick math, browse public research in Files, or open Contact for email, GitHub, LinkedIn, and the résumé.",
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
