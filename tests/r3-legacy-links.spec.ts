import { expect, test } from "@playwright/test";
import { collectPageErrors } from "./console";

const SITE_ORIGIN = "https://manav1712.github.io";

const CANONICAL_LAUNCH_ROUTES: ReadonlyArray<{
  path: string;
  canonical: string;
  heading: string;
}> = [
  { path: "/", canonical: `${SITE_ORIGIN}/`, heading: "Manav Jairam" },
  { path: "/notes/", canonical: `${SITE_ORIGIN}/notes/`, heading: "Notes" },
  {
    path: "/notes/start-here/",
    canonical: `${SITE_ORIGIN}/notes/start-here/`,
    heading: "Start here",
  },
  {
    path: "/notes/custom-spotify-wrapped/",
    canonical: `${SITE_ORIGIN}/notes/custom-spotify-wrapped/`,
    heading: "Custom Spotify Wrapped",
  },
  {
    path: "/calculator/",
    canonical: `${SITE_ORIGIN}/calculator/`,
    heading: "Calculator",
  },
  {
    path: "/books/",
    canonical: `${SITE_ORIGIN}/books/`,
    heading: "Books",
  },
  {
    path: "/neural-lab/",
    canonical: `${SITE_ORIGIN}/neural-lab/`,
    heading: "Neural Lab",
  },
  {
    path: "/arcade/",
    canonical: `${SITE_ORIGIN}/arcade/`,
    heading: "Arcade",
  },
  {
    path: "/projects/",
    canonical: `${SITE_ORIGIN}/projects/`,
    heading: "Files",
  },
  {
    path: "/projects/princeton/",
    canonical: `${SITE_ORIGIN}/projects/princeton/`,
    heading: "Learning for Optimization under Uncertainty",
  },
  {
    path: "/contact/",
    canonical: `${SITE_ORIGIN}/contact/`,
    heading: "Contact",
  },
  { path: "/cv/", canonical: `${SITE_ORIGIN}/cv/`, heading: "Résumé" },
  {
    path: "/overview/",
    canonical: `${SITE_ORIGIN}/overview/`,
    heading: "Text view",
  },
];

const RETAINED_LEGACY_ROUTES: ReadonlyArray<{
  path: string;
  canonical: string;
  heading: string;
  parentLinkName: string;
  parentHref: string;
}> = [
  {
    path: "/experience/",
    canonical: `${SITE_ORIGIN}/experience/`,
    heading: "Experience",
    parentLinkName: "Home",
    parentHref: "/",
  },
  {
    path: "/outside-work/",
    canonical: `${SITE_ORIGIN}/outside-work/`,
    heading: "Outside work",
    parentLinkName: "Home",
    parentHref: "/",
  },
  {
    path: "/projects/1_project/",
    canonical: `${SITE_ORIGIN}/projects/1_project/`,
    heading: "Interactive Neural Network Visualization",
    parentLinkName: "Back to Files",
    parentHref: "/projects/",
  },
  {
    path: "/projects/2_project/",
    canonical: `${SITE_ORIGIN}/projects/2_project/`,
    heading: "Mushroom Analysis",
    parentLinkName: "Back to Files",
    parentHref: "/projects/",
  },
  {
    path: "/projects/3_project/",
    canonical: `${SITE_ORIGIN}/projects/princeton/`,
    heading: "Learning for Optimization for Uncertainty (Archive)",
    parentLinkName: "Back to Files",
    parentHref: "/projects/",
  },
  {
    path: "/projects/5_project/",
    canonical: `${SITE_ORIGIN}/projects/5_project/`,
    heading: "Exploring League of Legends",
    parentLinkName: "Back to Files",
    parentHref: "/projects/",
  },
  {
    path: "/projects/6_project/",
    canonical: `${SITE_ORIGIN}/projects/6_project/`,
    heading: "Video Summarization",
    parentLinkName: "Back to Files",
    parentHref: "/projects/",
  },
  {
    path: "/projects/7_project/",
    canonical: `${SITE_ORIGIN}/projects/7_project/`,
    heading: "Amazon Game Review Predictions",
    parentLinkName: "Back to Files",
    parentHref: "/projects/",
  },
  {
    path: "/projects/8_project/",
    canonical: `${SITE_ORIGIN}/notes/custom-spotify-wrapped/`,
    heading: "Custom Spotify Wrapped (Archive)",
    parentLinkName: "Back to Files",
    parentHref: "/projects/",
  },
  {
    path: "/news/",
    canonical: `${SITE_ORIGIN}/news/`,
    heading: "News",
    parentLinkName: "Home",
    parentHref: "/",
  },
  {
    path: "/news/announcement_1/",
    canonical: `${SITE_ORIGIN}/news/announcement_1/`,
    heading: "Princeton Research Computing Internship",
    parentLinkName: "Back to News",
    parentHref: "/news/",
  },
  {
    path: "/news/announcement_2/",
    canonical: `${SITE_ORIGIN}/news/announcement_2/`,
    heading: "San Diego Innovation Council Showcase",
    parentLinkName: "Back to News",
    parentHref: "/news/",
  },
  {
    path: "/news/announcement_3/",
    canonical: `${SITE_ORIGIN}/news/announcement_3/`,
    heading: "Graduated UCSD",
    parentLinkName: "Back to News",
    parentHref: "/news/",
  },
  {
    path: "/news/announcement_4/",
    canonical: `${SITE_ORIGIN}/news/announcement_4/`,
    heading: "First Econometrics Article at UCSD",
    parentLinkName: "Back to News",
    parentHref: "/news/",
  },
  {
    path: "/news/announcement_5/",
    canonical: `${SITE_ORIGIN}/news/announcement_5/`,
    heading: "Undergraduate Thesis on Spatiotemporal Learning",
    parentLinkName: "Back to News",
    parentHref: "/news/",
  },
];

test("all canonical launch and retained legacy routes return 200 with unique titles, canonical links, and OG tags", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  const seenTitles = new Set<string>();

  for (const route of [...CANONICAL_LAUNCH_ROUTES, ...RETAINED_LEGACY_ROUTES]) {
    const response = await page.goto(route.path);
    expect(response?.status(), `status for ${route.path}`).toBe(200);

    const title = await page.title();
    expect(title.trim().length, `non-empty title for ${route.path}`).toBeGreaterThan(0);
    expect(
      seenTitles.has(title),
      `duplicate title "${title}" on ${route.path}`,
    ).toBe(false);
    seenTitles.add(title);

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      route.canonical,
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      /.+/,
    );
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
      "content",
      /.+/,
    );
    await expect(
      page.getByRole("heading", { level: 1, name: route.heading }),
    ).toBeVisible();
  }

  expect(errors).toEqual([]);
});

test("retained legacy routes survive hard refresh, JS-off reading, and anchor preservation", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  for (const route of RETAINED_LEGACY_ROUTES) {
    const response = await page.goto(route.path);
    expect(response?.status(), `JS-off status for ${route.path}`).toBe(200);
    await expect(
      page.getByRole("heading", { level: 1, name: route.heading }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: route.parentLinkName, exact: true }),
    ).toHaveAttribute("href", route.parentHref);

    const reload = await page.reload();
    expect([200, 304]).toContain(reload?.status());
    await expect(
      page.getByRole("heading", { level: 1, name: route.heading }),
    ).toBeVisible();
  }

  await page.goto("/outside-work/");
  await expect(page.locator("#reading")).toBeVisible();
  await expect(
    page.locator("#reading").getByRole("link", { name: "Open Books" }),
  ).toHaveAttribute("href", "/books/");
  await expect(page.locator("#listening")).toBeVisible();
  await expect(page.locator("#photos")).toBeVisible();

  await page.goto("/projects/#work");
  await expect(page.locator("#work")).toBeVisible();

  await page.goto("/projects/3_project/");
  await expect(
    page.getByRole("link", { name: "Open canonical Princeton research entry" }),
  ).toHaveAttribute("href", "/projects/princeton/");

  await page.goto("/projects/8_project/");
  await expect(
    page.getByRole("link", { name: "Open canonical Custom Spotify Wrapped note" }),
  ).toHaveAttribute("href", "/notes/custom-spotify-wrapped/");

  await context.close();
});

test("placeholder /photos/ stays hidden while photos search opens Photo Booth", async ({
  page,
  request,
}) => {
  const errors = collectPageErrors(page);

  await page.goto("/");
  await expect(page.locator('a[href="/photos/"]')).toHaveCount(0);

  await page.getByRole("button", { name: "Search" }).click();
  const dialog = page.getByRole("dialog", { name: "Search" });
  const input = dialog.getByRole("searchbox", { name: "Search ManavOS" });
  await input.fill("photos");
  await expect(dialog.locator('a[href="/photo-booth/"]')).toBeVisible();
  await expect(dialog.locator('a[href="/photos/"]')).toHaveCount(0);
  await page.keyboard.press("Escape");

  await page.goto("/overview/");
  await expect(page.locator('a[href="/photos/"]')).toHaveCount(0);

  const photosResponse = await request.get("/photos/");
  expect(photosResponse.status()).toBe(404);

  expect(errors).toEqual([]);
});

test("retired Jekyll template routes return 404 and robots.txt + sitemap.xml are valid", async ({
  request,
}) => {
  const retiredPaths = [
    "/blog/2020/twitter/",
    "/blog/2022/displaying-external-posts-on-your-al-folio-blog/",
    "/blog/2024/google-gemini-updates-flash-15-gemma-2-and-project-astra/",
    "/feed.xml",
    "/assets/html/relativity.html",
    "/assets/pdf/example_pdf.pdf",
  ];

  for (const retiredPath of retiredPaths) {
    const response = await request.get(retiredPath);
    expect(response.status(), `retired route ${retiredPath} should 404`).toBe(404);
  }

  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  const robotsText = await robots.text();
  expect(robotsText).toContain("User-agent: *");
  expect(robotsText).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`);

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const sitemapXml = await sitemap.text();
  expect(sitemapXml).toContain(`<loc>${SITE_ORIGIN}/</loc>`);
  expect(sitemapXml).toContain(`<loc>${SITE_ORIGIN}/notes/</loc>`);
  expect(sitemapXml).toContain(`<loc>${SITE_ORIGIN}/calculator/</loc>`);
  expect(sitemapXml).toContain(`<loc>${SITE_ORIGIN}/books/</loc>`);
  expect(sitemapXml).toContain(`<loc>${SITE_ORIGIN}/neural-lab/</loc>`);
  expect(sitemapXml).toContain(`<loc>${SITE_ORIGIN}/arcade/</loc>`);
  expect(sitemapXml).toContain(`<loc>${SITE_ORIGIN}/projects/princeton/</loc>`);
  expect(sitemapXml).toContain(`<loc>${SITE_ORIGIN}/experience/</loc>`);
  expect(sitemapXml).toContain(`<loc>${SITE_ORIGIN}/outside-work/</loc>`);
  expect(sitemapXml).toContain(`<loc>${SITE_ORIGIN}/projects/1_project/</loc>`);
  expect(sitemapXml).toContain(`<loc>${SITE_ORIGIN}/news/</loc>`);
  expect(sitemapXml).not.toContain("/photos/");
  expect(sitemapXml).not.toContain("/projects/3_project/");
  expect(sitemapXml).not.toContain("/projects/8_project/");
  expect(sitemapXml).not.toContain("/blog/");
  expect(sitemapXml).not.toContain("agent-observability");
});

test("public production copy contains no Lorem ipsum placeholder text", async ({
  page,
}) => {
  for (const path of ["/notes/start-here/", "/overview/", "/experience/", "/outside-work/", "/books/"]) {
    await page.goto(path);
    const bodyText = await page.locator("body").innerText();
    expect(bodyText.toLowerCase()).not.toContain("lorem ipsum");
  }
});
