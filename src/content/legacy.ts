import type { LegacyPageRecord } from "./types";

export const legacyPages: readonly LegacyPageRecord[] = [
  {
    id: "experience",
    canonicalPath: "/experience/",
    title: "Experience",
    description:
      "Engineering, machine learning, and research roles across MathGPT.ai, Rose Lab at UCSD, Princeton Research Computing, NanoMood, Intellect Design, and Chapter Apps.",
    parentPath: "/",
    parentLabel: "Home",
    eyebrow: "Archive · Experience",
    intro:
      "Over the past few years, I’ve bounced between labs, startups, and dev teams — writing code, shipping features, and learning a ton. For full dates and details, check out the résumé.",
    sections: [
      {
        heading: "MathGPT.ai",
        paragraphs: [
          "Working on agents and RAG systems for math tutoring.",
        ],
      },
      {
        heading: "Rose Lab @ UCSD",
        paragraphs: [
          "Worked on epidemic simulations, built a FastAPI service, and debugged GCP configurations.",
        ],
      },
      {
        heading: "Princeton Research Computing",
        paragraphs: [
          "Contributed clean, scalable code for convex optimization under uncertainty and official Jupyter tutorials during a summer internship under Professor Bartolomeo Stellato.",
        ],
        internalLinks: [
          {
            label: "Learning for Optimization under Uncertainty",
            href: "/projects/princeton/",
          },
        ],
      },
      {
        heading: "NanoMood",
        paragraphs: [
          "Focused on ML ops — designing pipelines, deploying on the cloud, and visualizing healthcare data with knowledge graphs.",
        ],
      },
      {
        heading: "Intellect Design",
        paragraphs: [
          "Turned GPT-3.5 into a résumé reviewer, learning prompt engineering and how to serve 1K+ users reliably.",
        ],
      },
      {
        heading: "Chapter Apps",
        paragraphs: [
          "Built front-end interfaces with Angular and Tailwind, streamlined onboarding flows, and improved load performance.",
        ],
      },
    ],
    relatedLinks: [
      { label: "View Résumé", href: "/cv/" },
      { label: "Browse Files", href: "/projects/" },
      { label: "Contact", href: "/contact/" },
    ],
  },
  {
    id: "outside-work",
    canonicalPath: "/outside-work/",
    title: "Outside work",
    description:
      "Preserved archive links for reading, listening, and photos outside engineering work.",
    parentPath: "/",
    parentLabel: "Home",
    eyebrow: "Archive · Outside work",
    intro:
      "Preserved archive page keeping legacy reading, listening, and photos section links working.",
    sections: [
      {
        id: "reading",
        heading: "Reading",
        paragraphs: [
          "The personal shelf for books, essays, and papers is on the Books app.",
        ],
        internalLinks: [
          {
            label: "Open Books",
            href: "/books/",
          },
        ],
      },
      {
        id: "listening",
        heading: "Listening",
        paragraphs: [
          "Listening experiments and music write-ups live in Notes.",
        ],
        internalLinks: [
          {
            label: "Custom Spotify Wrapped",
            href: "/notes/custom-spotify-wrapped/",
          },
        ],
      },
      {
        id: "photos",
        heading: "Photos",
        paragraphs: [
          "Personal photography and Photo Booth are planned for a post-launch update.",
        ],
      },
    ],
    relatedLinks: [
      { label: "Browse Notes", href: "/notes/" },
      { label: "Return Home", href: "/" },
    ],
  },
  {
    id: "legacy-project-1",
    canonicalPath: "/projects/1_project/",
    title: "Interactive Neural Network Visualization",
    description:
      "Interactive TensorFlow.js visualization of the neural network training process, built at UC San Diego in March 2024.",
    parentPath: "/projects/",
    parentLabel: "Files",
    eyebrow: "Archive · Project",
    dateLabel: "Mar 2024",
    intro:
      "Explanation of the neural network training process using TensorFlow.js with interactive visualizations.",
    sections: [
      {
        heading: "Overview",
        paragraphs: [
          "This was a group project by Manav Jairam, Vishwak Pabba, and Daniel Gitelman at the University of California, San Diego, completed in March 2024.",
        ],
      },
    ],
    externalLinks: [
      {
        label: "Open Interactive Neural Network Visualization",
        href: "https://dgitelman1.github.io/Neural-Network-Visualization/",
        description: "Live interactive TensorFlow.js demo.",
      },
    ],
    relatedLinks: [
      { label: "Open Neural Lab", href: "/neural-lab/" },
      { label: "Browse Files", href: "/projects/" },
    ],
  },
  {
    id: "legacy-project-2",
    canonicalPath: "/projects/2_project/",
    title: "Mushroom Analysis",
    description:
      "Classification project exploring models to distinguish different kinds of mushrooms, completed in May 2024.",
    parentPath: "/projects/",
    parentLabel: "Files",
    eyebrow: "Archive · Project",
    dateLabel: "May 2024",
    intro:
      "A project classifying different kinds of mushrooms, completed in May 2024.",
    sections: [
      {
        heading: "Overview",
        paragraphs: [
          "Source code and analysis are available in the public GitHub repository below.",
        ],
      },
    ],
    externalLinks: [
      {
        label: "Manav1712/mushroom-analysis on GitHub",
        href: "https://github.com/Manav1712/mushroom-analysis",
        description: "Repository with analysis and classification code.",
      },
    ],
    relatedLinks: [{ label: "Browse Files", href: "/projects/" }],
  },
  {
    id: "legacy-project-3",
    canonicalPath: "/projects/3_project/",
    canonicalTarget: "/projects/princeton/",
    canonicalTargetLabel: "Open canonical Princeton research entry",
    title: "Learning for Optimization for Uncertainty (Archive)",
    description:
      "Legacy link to Manav Jairam's Princeton Research Computing internship project on optimization under uncertainty.",
    parentPath: "/projects/",
    parentLabel: "Files",
    eyebrow: "Archive · Project",
    dateLabel: "Summer 2024",
    intro:
      "Summer internship project at Princeton Research Computing contributing to open-source solvers for learning robust optimization under uncertainty.",
    sections: [
      {
        heading: "Moved to Files",
        paragraphs: [
          "This entry now lives at /projects/princeton/ in Files. Use the canonical link above for the full write-up, or inspect the open-source package directly on GitHub.",
        ],
      },
    ],
    externalLinks: [
      {
        label: "stellatogrp/lropt on GitHub",
        href: "https://github.com/stellatogrp/lropt",
        description: "Open-source package for learning robust optimization.",
      },
    ],
    relatedLinks: [
      {
        label: "Learning for Optimization under Uncertainty",
        href: "/projects/princeton/",
      },
      { label: "Browse Files", href: "/projects/" },
    ],
  },
  {
    id: "legacy-project-5",
    canonicalPath: "/projects/5_project/",
    title: "Exploring League of Legends",
    description:
      "DSC 80 data science project at UC San Diego predicting lane importance in League of Legends (May – June 2023).",
    parentPath: "/projects/",
    parentLabel: "Files",
    eyebrow: "Archive · Project",
    dateLabel: "May – Jun 2023",
    intro:
      "Predicting which lane is more important in League of Legends.",
    sections: [
      {
        heading: "Overview",
        paragraphs: [
          "Group project for DSC 80 by Vishwak Pabba and Manav Jairam at the University of California, San Diego, completed between May and June 2023.",
        ],
      },
    ],
    externalLinks: [
      {
        label: "Manav1712/exploring-league-of-legends on GitHub",
        href: "https://github.com/Manav1712/exploring-league-of-legends",
        description: "Project code and report on GitHub.",
      },
    ],
    relatedLinks: [{ label: "Browse Files", href: "/projects/" }],
  },
  {
    id: "legacy-project-6",
    canonicalPath: "/projects/6_project/",
    title: "Video Summarization",
    description:
      "Video summarization model combining ResNeXt feature extraction and an LSTM network (April – June 2022).",
    parentPath: "/projects/",
    parentLabel: "Files",
    eyebrow: "Archive · Project",
    dateLabel: "Apr – Jun 2022",
    intro:
      "Video summarization model using ResNeXt for feature extraction and an LSTM network for predicting frame importance scores.",
    sections: [
      {
        heading: "Overview",
        paragraphs: [
          "Predicts frame importance scores to generate concise video summaries. Completed between April and June 2022.",
        ],
      },
    ],
    externalLinks: [
      {
        label: "Manav1712/video_summarization on GitHub",
        href: "https://github.com/Manav1712/video_summarization",
        description: "ResNeXt + LSTM video summarization repository.",
      },
    ],
    relatedLinks: [{ label: "Browse Files", href: "/projects/" }],
  },
  {
    id: "legacy-project-7",
    canonicalPath: "/projects/7_project/",
    title: "Amazon Game Review Predictions",
    description:
      "Machine learning project predicting video game ratings from Amazon reviews.",
    parentPath: "/projects/",
    parentLabel: "Files",
    eyebrow: "Archive · Project",
    intro:
      "Modeling project exploring how reviewers pick their ratings on Amazon video game listings.",
    sections: [
      {
        heading: "Overview",
        paragraphs: [
          "Inspect the notebooks and prediction pipeline in the public GitHub repository below.",
        ],
      },
    ],
    externalLinks: [
      {
        label: "Manav1712/amazon_games on GitHub",
        href: "https://github.com/Manav1712/amazon_games",
        description: "Review rating prediction repository.",
      },
    ],
    relatedLinks: [{ label: "Browse Files", href: "/projects/" }],
  },
  {
    id: "legacy-project-8",
    canonicalPath: "/projects/8_project/",
    canonicalTarget: "/notes/custom-spotify-wrapped/",
    canonicalTargetLabel: "Open canonical Custom Spotify Wrapped note",
    title: "Custom Spotify Wrapped (Archive)",
    description:
      "Legacy link to Manav Jairam's March 2022 Custom Spotify Wrapped script and write-up.",
    parentPath: "/projects/",
    parentLabel: "Files",
    eyebrow: "Archive · Project",
    dateLabel: "Mar 2022",
    intro:
      "Short March 2022 script that generates a custom Spotify Wrapped summary from listening history.",
    sections: [
      {
        heading: "Moved to Notes",
        paragraphs: [
          "This entry now lives at /notes/custom-spotify-wrapped/ in Notes. Open the canonical note above or inspect the notebook directly on GitHub.",
        ],
      },
    ],
    externalLinks: [
      {
        label: "My Spotify Wrapped notebook on GitHub",
        href: "https://github.com/Manav1712/My-Spotify-Wrapped/blob/main/Spotify%20Wrapped.ipynb",
        description: "Publishable notebook that generates a custom Wrapped summary.",
      },
    ],
    relatedLinks: [
      {
        label: "Custom Spotify Wrapped",
        href: "/notes/custom-spotify-wrapped/",
      },
      { label: "Browse Notes", href: "/notes/" },
    ],
  },
  {
    id: "news-index",
    canonicalPath: "/news/",
    title: "News",
    description:
      "Dated archive of milestones and announcements from Manav Jairam (2024–2025).",
    parentPath: "/",
    parentLabel: "Home",
    eyebrow: "Archive · News",
    intro:
      "Preserved archive of dated milestones and announcements from the previous site.",
    sections: [
      {
        heading: "Announcements",
        paragraphs: [
          "Select an entry below to open its individual archive page.",
        ],
        internalLinks: [
          {
            label: "Jun 13, 2025 — Graduated UCSD!",
            href: "/news/announcement_3/",
          },
          {
            label: "Mar 18, 2025 — Finished my first econometrics article at UCSD!",
            href: "/news/announcement_4/",
          },
          {
            label:
              "Sep 23, 2024 — Started my undergraduate thesis on spatiotemporal learning with Prof. Rose Yu and Prof. Yian Ma",
            href: "/news/announcement_5/",
          },
          {
            label:
              "Jun 17, 2024 — Began interning at Princeton Research Computing as a software engineer",
            href: "/news/announcement_1/",
          },
          {
            label:
              "May 22, 2024 — Attended the San Diego Innovation Council Showcase at the Scripps Research Institute!",
            href: "/news/announcement_2/",
          },
        ],
      },
    ],
    relatedLinks: [
      { label: "Experience", href: "/experience/" },
      { label: "Browse Files", href: "/projects/" },
    ],
  },
  {
    id: "news-announcement-1",
    canonicalPath: "/news/announcement_1/",
    title: "Princeton Research Computing Internship",
    description:
      "June 17, 2024 announcement: began interning at Princeton Research Computing as a software engineer.",
    parentPath: "/news/",
    parentLabel: "News",
    eyebrow: "Archive · Announcement",
    dateLabel: "Jun 17, 2024",
    intro:
      "Began interning at Princeton Research Computing as a software engineer.",
    sections: [],
    relatedLinks: [
      {
        label: "Learning for Optimization under Uncertainty",
        href: "/projects/princeton/",
      },
      { label: "All News", href: "/news/" },
    ],
  },
  {
    id: "news-announcement-2",
    canonicalPath: "/news/announcement_2/",
    title: "San Diego Innovation Council Showcase",
    description:
      "May 22, 2024 announcement: attended the San Diego Innovation Council Showcase at the Scripps Research Institute.",
    parentPath: "/news/",
    parentLabel: "News",
    eyebrow: "Archive · Announcement",
    dateLabel: "May 22, 2024",
    intro:
      "Attended the San Diego Innovation Council Showcase at the Scripps Research Institute!",
    sections: [],
    relatedLinks: [{ label: "All News", href: "/news/" }],
  },
  {
    id: "news-announcement-3",
    canonicalPath: "/news/announcement_3/",
    title: "Graduated UCSD",
    description: "June 13, 2025 announcement: graduated from UC San Diego.",
    parentPath: "/news/",
    parentLabel: "News",
    eyebrow: "Archive · Announcement",
    dateLabel: "Jun 13, 2025",
    intro: "Graduated UCSD!",
    sections: [],
    relatedLinks: [
      { label: "Experience", href: "/experience/" },
      { label: "All News", href: "/news/" },
    ],
  },
  {
    id: "news-announcement-4",
    canonicalPath: "/news/announcement_4/",
    title: "First Econometrics Article at UCSD",
    description:
      "March 18, 2025 announcement: finished first econometrics article at UC San Diego.",
    parentPath: "/news/",
    parentLabel: "News",
    eyebrow: "Archive · Announcement",
    dateLabel: "Mar 18, 2025",
    intro:
      "Finished my first econometrics article at UCSD! Currently figuring out where to publish it.",
    sections: [],
    relatedLinks: [{ label: "All News", href: "/news/" }],
  },
  {
    id: "news-announcement-5",
    canonicalPath: "/news/announcement_5/",
    title: "Undergraduate Thesis on Spatiotemporal Learning",
    description:
      "September 23, 2024 announcement: started undergraduate thesis on spatiotemporal learning with Prof. Rose Yu and Prof. Yian Ma.",
    parentPath: "/news/",
    parentLabel: "News",
    eyebrow: "Archive · Announcement",
    dateLabel: "Sep 23, 2024",
    intro:
      "Started my undergraduate thesis on spatiotemporal learning with Prof. Rose Yu and Prof. Yian Ma.",
    sections: [],
    relatedLinks: [
      { label: "Experience", href: "/experience/" },
      { label: "All News", href: "/news/" },
    ],
  },
];
