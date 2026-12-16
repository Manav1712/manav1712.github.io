export type ProfileRecord = {
  readonly name: string;
  readonly headline: string;
  readonly role: string;
  readonly location: string;
  readonly email: string;
  readonly githubUrl: string;
  readonly linkedinUrl: string;
  readonly resumePagePath: string;
  readonly resumePdfPath: string;
};

export type AppRecord = {
  readonly id: string;
  readonly label: string;
  readonly icon: string;
  readonly iconSrc: string;
  readonly route: string;
  readonly dockOrder: number;
  readonly description: string;
};

export type ShortcutRecord = {
  readonly id: string;
  readonly label: string;
  readonly iconSrc: string;
  readonly route: string;
  readonly external: boolean;
  readonly description: string;
};

export type DocumentSection = {
  readonly heading: string;
  readonly paragraphs: readonly string[];
};

export type FileFolderId = "featured-work" | "research" | "archive";

export type DecisionLead = {
  readonly role: string;
  readonly constraint: string;
  readonly decision: string;
  readonly outcome: string;
};

export type DocumentLink = {
  readonly label: string;
  readonly href: string;
};

export type DocumentRecord = {
  readonly id: string;
  readonly kind: "project" | "note";
  readonly title: string;
  readonly summary: string;
  readonly canonicalPath: string;
  readonly parentPath: string;
  readonly parentLabel: string;
  readonly aliases: readonly string[];
  readonly sections: readonly DocumentSection[];
  readonly relatedIds: readonly string[];
  readonly folder?: FileFolderId;
  readonly decisionLead?: DecisionLead;
  readonly traceFixtureId?: "agent-request";
  readonly links?: readonly DocumentLink[];
};

export type RouteRecord =
  | {
      readonly kind: "files-index";
      readonly canonicalPath: "/projects/";
      readonly title: string;
      readonly description: string;
      readonly parentPath: "/";
      readonly parentLabel: "Home";
    }
  | {
      readonly kind: "notes-index";
      readonly canonicalPath: "/notes/";
      readonly title: string;
      readonly description: string;
      readonly parentPath: "/";
      readonly parentLabel: "Home";
    }
  | {
      readonly kind: "photos";
      readonly canonicalPath: "/photos/";
      readonly title: string;
      readonly description: string;
      readonly parentPath: "/";
      readonly parentLabel: "Home";
    }
  | {
      readonly kind: "document";
      readonly canonicalPath: string;
      readonly title: string;
      readonly description: string;
      readonly parentPath: string;
      readonly parentLabel: string;
      readonly document: DocumentRecord;
    }
  | {
      readonly kind: "contact";
      readonly canonicalPath: "/contact/";
      readonly title: string;
      readonly description: string;
      readonly parentPath: "/";
      readonly parentLabel: "Home";
    }
  | {
      readonly kind: "cv";
      readonly canonicalPath: "/cv/";
      readonly title: string;
      readonly description: string;
      readonly parentPath: "/";
      readonly parentLabel: "Home";
    }
  | {
      readonly kind: "overview";
      readonly canonicalPath: "/overview/";
      readonly title: string;
      readonly description: string;
      readonly parentPath: "/";
      readonly parentLabel: "Home";
    };
