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
  readonly dockOrder?: number;
  readonly external?: boolean;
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

export type NoteFolderId = "engineering" | "outside-work";

export type NoteFolderRecord = {
  readonly id: NoteFolderId;
  readonly label: string;
  readonly emptyState: string;
};

export type DecisionLead = {
  readonly role: string;
  readonly constraint: string;
  readonly decision: string;
  readonly outcome: string;
};

export type ExternalLink = {
  readonly label: string;
  readonly href: string;
  readonly description?: string;
};

export type InternalLink = {
  readonly label: string;
  readonly href: string;
};

export type LegacySection = {
  readonly id?: string;
  readonly heading: string;
  readonly paragraphs: readonly string[];
  readonly internalLinks?: readonly InternalLink[];
};

export type LegacyPageRecord = {
  readonly id: string;
  readonly canonicalPath: string;
  readonly canonicalTarget?: string;
  readonly canonicalTargetLabel?: string;
  readonly title: string;
  readonly description: string;
  readonly parentPath: string;
  readonly parentLabel: string;
  readonly eyebrow: string;
  readonly dateLabel?: string;
  readonly intro: string;
  readonly sections: readonly LegacySection[];
  readonly externalLinks?: readonly ExternalLink[];
  readonly relatedLinks?: readonly InternalLink[];
};

export type BookKind = "book" | "essay" | "paper";

export type BookRecord = {
  readonly id: string;
  readonly slug: string;
  readonly kind: BookKind;
  readonly title: string;
  readonly author: string;
  readonly aliases: readonly string[];
  readonly series?: string;
  readonly volume?: number;
  readonly coverSrc?: string;
  readonly coverUsage?: string;
  readonly sourceUrl?: string;
  readonly sourceLabel?: string;
  readonly note?: string;
  readonly canonicalPath: string;
  readonly featuredOnHome?: boolean;
};

export type SearchGroup = "apps" | "documents" | "books";

export type SearchItem = {
  readonly id: string;
  readonly type: "app" | "project" | "note" | "shortcut" | "contact" | "book";
  readonly title: string;
  readonly aliases: readonly string[];
  readonly summary: string;
  readonly route: string;
  readonly featuredOrder?: number;
  readonly iconSrc?: string;
  readonly group?: SearchGroup;
  readonly detail?: string;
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
  readonly noteFolder?: NoteFolderId;
  readonly pinned?: boolean;
  readonly publishedAt?: string;
  readonly displayDate?: string;
  readonly featuredOrder?: number;
  readonly decisionLead?: DecisionLead;
  readonly externalLinks?: readonly ExternalLink[];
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
      readonly kind: "calculator";
      readonly canonicalPath: "/calculator/";
      readonly title: string;
      readonly description: string;
      readonly parentPath: "/";
      readonly parentLabel: "Home";
    }
  | {
      readonly kind: "photo-booth";
      readonly canonicalPath: "/photo-booth/";
      readonly title: string;
      readonly description: string;
      readonly parentPath: "/";
      readonly parentLabel: "Home";
    }
  | {
      readonly kind: "neural-lab";
      readonly canonicalPath: "/neural-lab/";
      readonly title: string;
      readonly description: string;
      readonly parentPath: "/";
      readonly parentLabel: "Home";
    }
  | {
      readonly kind: "arcade";
      readonly canonicalPath: "/arcade/";
      readonly title: string;
      readonly description: string;
      readonly parentPath: "/";
      readonly parentLabel: "Home";
    }
  | {
      readonly kind: "books-index";
      readonly canonicalPath: "/books/";
      readonly title: string;
      readonly description: string;
      readonly parentPath: "/";
      readonly parentLabel: "Home";
    }
  | {
      readonly kind: "book";
      readonly canonicalPath: string;
      readonly title: string;
      readonly description: string;
      readonly parentPath: "/books/";
      readonly parentLabel: "Books";
      readonly book: BookRecord;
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
      readonly kind: "legacy";
      readonly canonicalPath: string;
      readonly title: string;
      readonly description: string;
      readonly parentPath: string;
      readonly parentLabel: string;
      readonly legacy: LegacyPageRecord;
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
