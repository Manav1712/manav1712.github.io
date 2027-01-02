import type { BookRecord } from "./types";

const COVER_USAGE =
  "Original typeset cover created for ManavOS; not a publisher cover scan.";

type BookInput = {
  readonly id: string;
  readonly title: string;
  readonly author: string;
  readonly aliases: readonly string[];
  readonly series?: string;
  readonly volume?: number;
  readonly sourceUrl?: string;
  readonly sourceLabel?: string;
};

function defineBook(input: BookInput): BookRecord {
  return {
    id: input.id,
    slug: input.id,
    kind: "book",
    title: input.title,
    author: input.author,
    aliases: input.aliases,
    series: input.series,
    volume: input.volume,
    coverSrc: `/assets/books/${input.id}.svg`,
    coverUsage: COVER_USAGE,
    sourceUrl: input.sourceUrl,
    sourceLabel: input.sourceLabel,
    canonicalPath: `/books/${input.id}/`,
  };
}

/**
 * Curated personal shelf. Titles, authors, and publisher links come from
 * Manav's supplied list. Do not invent ratings, dates, quotations, progress,
 * or personal notes.
 */
export const books: readonly BookRecord[] = [
  defineBook({
    id: "the-song-of-achilles",
    title: "The Song of Achilles",
    author: "Madeline Miller",
    aliases: ["Song of Achilles"],
  }),
  defineBook({
    id: "the-wind-up-bird-chronicle",
    title: "The Wind-Up Bird Chronicle",
    author: "Haruki Murakami",
    aliases: ["Wind-Up Bird Chronicle", "Wind Up Bird Chronicle"],
  }),
  defineBook({
    id: "never-let-me-go",
    title: "Never Let Me Go",
    author: "Kazuo Ishiguro",
    aliases: ["Never Let Me Go Ishiguro"],
  }),
  defineBook({
    id: "the-remains-of-the-day",
    title: "The Remains of the Day",
    author: "Kazuo Ishiguro",
    aliases: ["Remains of the Day"],
  }),
  defineBook({
    id: "blind-willow-sleeping-woman",
    title: "Blind Willow, Sleeping Woman",
    author: "Haruki Murakami",
    aliases: ["Blind Willow Sleeping Woman"],
  }),
  defineBook({
    id: "the-strange-library",
    title: "The Strange Library",
    author: "Haruki Murakami",
    aliases: ["Strange Library"],
  }),
  defineBook({
    id: "1q84",
    title: "1Q84",
    author: "Haruki Murakami",
    aliases: ["1Q84", "IQ84"],
  }),
  defineBook({
    id: "what-if",
    title: "What If?",
    author: "Randall Munroe",
    aliases: ["What If", "What If XKCD"],
  }),
  defineBook({
    id: "the-metamorphosis",
    title: "The Metamorphosis",
    author: "Franz Kafka",
    aliases: ["Metamorphosis", "Kafka Metamorphosis"],
  }),
  defineBook({
    id: "brave-new-world",
    title: "Brave New World",
    author: "Aldous Huxley",
    aliases: ["Brave New World Huxley"],
  }),
  defineBook({
    id: "akira-vol-1",
    title: "Akira, Vol. 1",
    author: "Katsuhiro Otomo",
    aliases: ["Akira 1", "Akira Vol 1", "Akira Volume 1", "Akira Vol. 1"],
    series: "Akira",
    volume: 1,
    sourceUrl: "https://kodansha.us/series/akira/",
    sourceLabel: "Kodansha",
  }),
  defineBook({
    id: "akira-vol-2",
    title: "Akira, Vol. 2",
    author: "Katsuhiro Otomo",
    aliases: ["Akira 2", "Akira Vol 2", "Akira Volume 2", "Akira Vol. 2"],
    series: "Akira",
    volume: 2,
    sourceUrl: "https://kodansha.us/series/akira/",
    sourceLabel: "Kodansha",
  }),
  defineBook({
    id: "norwegian-wood",
    title: "Norwegian Wood",
    author: "Haruki Murakami",
    aliases: ["Norwegian Wood Murakami"],
  }),
  defineBook({
    id: "the-last-time-i-lied",
    title: "The Last Time I Lied",
    author: "Riley Sager",
    aliases: ["Last Time I Lied"],
  }),
  defineBook({
    id: "the-kind-worth-killing",
    title: "The Kind Worth Killing",
    author: "Peter Swanson",
    aliases: ["Kind Worth Killing"],
  }),
  defineBook({
    id: "dark-matter",
    title: "Dark Matter",
    author: "Blake Crouch",
    aliases: ["Dark Matter Crouch"],
  }),
  defineBook({
    id: "recursion",
    title: "Recursion",
    author: "Blake Crouch",
    aliases: ["Recursion Crouch"],
  }),
  defineBook({
    id: "the-fourth-monkey",
    title: "The Fourth Monkey",
    author: "J. D. Barker",
    aliases: ["Fourth Monkey", "JD Barker"],
  }),
  defineBook({
    id: "in-search-of-schrodingers-cat",
    title: "In Search of Schrödinger’s Cat",
    author: "John Gribbin",
    aliases: [
      "Schrodinger",
      "Schrodinger's Cat",
      "Schrodingers Cat",
      "In Search of Schrodinger's Cat",
      "In Search of Schrodingers Cat",
    ],
  }),
  defineBook({
    id: "the-inugami-curse",
    title: "The Inugami Curse",
    author: "Seishi Yokomizo",
    aliases: ["Inugami Curse"],
  }),
  defineBook({
    id: "republic",
    title: "Republic",
    author: "Plato",
    aliases: ["Plato Republic", "The Republic"],
  }),
  defineBook({
    id: "nicomachean-ethics",
    title: "Nicomachean Ethics",
    author: "Aristotle",
    aliases: ["Nicomachean Ethics Aristotle"],
  }),
  defineBook({
    id: "metamorphoses",
    title: "Metamorphoses",
    author: "Ovid",
    aliases: ["Ovid Metamorphoses"],
  }),
  defineBook({
    id: "the-story-of-my-experiments-with-truth",
    title: "The Story of My Experiments with Truth",
    author: "Mahatma Gandhi",
    aliases: [
      "My Experiments with Truth",
      "Experiments with Truth",
      "Gandhi autobiography",
    ],
    sourceUrl:
      "https://www.penguinrandomhouse.com/books/832188/the-story-of-my-experiments-with-truth-by-mahatma-gandhi/",
    sourceLabel: "Penguin Random House",
  }),
  defineBook({
    id: "one-hundred-years-of-solitude",
    title: "One Hundred Years of Solitude",
    author: "Gabriel García Márquez",
    aliases: [
      "Garcia Marquez",
      "Gabriel Garcia Marquez",
      "One Hundred Years of Solitude Garcia Marquez",
    ],
  }),
  defineBook({
    id: "newcomer",
    title: "Newcomer",
    author: "Keigo Higashino",
    aliases: ["Newcomer Higashino"],
  }),
  defineBook({
    id: "deception",
    title: "Deception",
    author: "Roald Dahl",
    aliases: ["Deception Dahl"],
    sourceUrl:
      "https://www.penguin.co.uk/books/300415/deception-by-dahl-roald/9780718185671",
    sourceLabel: "Penguin",
  }),
  defineBook({
    id: "the-seven-deaths-of-evelyn-hardcastle",
    title: "The Seven Deaths of Evelyn Hardcastle",
    author: "Stuart Turton",
    aliases: [
      "The 7 1/2 Deaths of Evelyn Hardcastle",
      "7 1/2 Deaths of Evelyn Hardcastle",
      "Seven Deaths of Evelyn Hardcastle",
    ],
    sourceUrl: "https://www.stuturton.com/faq",
    sourceLabel: "Stuart Turton",
  }),
  defineBook({
    id: "bleach-vol-73",
    title: "Bleach, Vol. 73",
    author: "Tite Kubo",
    aliases: ["Bleach 73", "Bleach Vol 73", "Bleach Volume 73", "Bleach Vol. 73"],
    series: "Bleach",
    volume: 73,
    sourceUrl: "https://www.viz.com/manga-books/manga/bleach-volume-73/product/5544",
    sourceLabel: "VIZ",
  }),
  defineBook({
    id: "bleach-vol-74",
    title: "Bleach, Vol. 74",
    author: "Tite Kubo",
    aliases: ["Bleach 74", "Bleach Vol 74", "Bleach Volume 74", "Bleach Vol. 74"],
    series: "Bleach",
    volume: 74,
    sourceUrl:
      "https://www.viz.com/manga-books/manga/bleach-volume-74-0/product/5664",
    sourceLabel: "VIZ",
  }),
  defineBook({
    id: "tokyo-ghoul-vol-11",
    title: "Tokyo Ghoul, Vol. 11",
    author: "Sui Ishida",
    aliases: [
      "Tokyo Ghoul 11",
      "Tokyo Ghoul Vol 11",
      "Tokyo Ghoul Volume 11",
      "Tokyo Ghoul Vol. 11",
    ],
    series: "Tokyo Ghoul",
    volume: 11,
    sourceUrl:
      "https://www.viz.com/manga-books/manga/tokyo-ghoul-volume-11-0/product/5039",
    sourceLabel: "VIZ",
  }),
  defineBook({
    id: "tokyo-ghoul-vol-12",
    title: "Tokyo Ghoul, Vol. 12",
    author: "Sui Ishida",
    aliases: [
      "Tokyo Ghoul 12",
      "Tokyo Ghoul Vol 12",
      "Tokyo Ghoul Volume 12",
      "Tokyo Ghoul Vol. 12",
    ],
    series: "Tokyo Ghoul",
    volume: 12,
    sourceUrl:
      "https://www.viz.com/manga-books/manga/tokyo-ghoul-volume-12-0/product/5105",
    sourceLabel: "VIZ",
  }),
  defineBook({
    id: "tokyo-ghoul-vol-13",
    title: "Tokyo Ghoul, Vol. 13",
    author: "Sui Ishida",
    aliases: [
      "Tokyo Ghoul 13",
      "Tokyo Ghoul Vol 13",
      "Tokyo Ghoul Volume 13",
      "Tokyo Ghoul Vol. 13",
    ],
    series: "Tokyo Ghoul",
    volume: 13,
    sourceUrl:
      "https://www.viz.com/manga-books/manga/tokyo-ghoul-volume-13-0/product/5178",
    sourceLabel: "VIZ",
  }),
  defineBook({
    id: "tokyo-ghoul-vol-14",
    title: "Tokyo Ghoul, Vol. 14",
    author: "Sui Ishida",
    aliases: [
      "Tokyo Ghoul 14",
      "Tokyo Ghoul Vol 14",
      "Tokyo Ghoul Volume 14",
      "Tokyo Ghoul Vol. 14",
    ],
    series: "Tokyo Ghoul",
    volume: 14,
    sourceUrl:
      "https://www.viz.com/manga-books/manga/tokyo-ghoul-volume-14/product/5227",
    sourceLabel: "VIZ",
  }),
];

const bookById = new Map<string, BookRecord>(books.map((book) => [book.id, book]));
const bookByPath = new Map<string, BookRecord>(
  books.map((book) => [book.canonicalPath, book]),
);

export const BOOK_KIND_LABEL: Record<BookRecord["kind"], string> = {
  book: "Book",
  essay: "Essay",
  paper: "Paper",
};

export type BookSortId = "curated" | "title" | "author";

export function getBookById(id: string): BookRecord | undefined {
  return bookById.get(id);
}

export function getBookByPath(pathname: string): BookRecord | undefined {
  return bookByPath.get(pathname);
}

export function getFeaturedBook(): BookRecord | undefined {
  return books.find((book) => book.featuredOnHome);
}

export function compareBooksByTitle(a: BookRecord, b: BookRecord): number {
  if (a.series && a.series === b.series) {
    return (a.volume ?? 0) - (b.volume ?? 0);
  }
  return a.title.localeCompare(b.title, undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

export function compareBooksByAuthor(a: BookRecord, b: BookRecord): number {
  const author = a.author.localeCompare(b.author, undefined, {
    sensitivity: "base",
  });
  if (author !== 0) {
    return author;
  }
  if (a.series && a.series === b.series) {
    return (a.volume ?? 0) - (b.volume ?? 0);
  }
  return compareBooksByTitle(a, b);
}

export function sortBooks(
  items: readonly BookRecord[],
  sort: BookSortId,
): BookRecord[] {
  if (sort === "curated") {
    return [...items];
  }
  const copy = [...items];
  copy.sort(sort === "title" ? compareBooksByTitle : compareBooksByAuthor);
  return copy;
}
