import type { MetadataRoute } from "next";
import { allRoutes } from "@/content/routes";

export const dynamic = "force-static";

const SITE_ORIGIN = "https://manav1712.github.io";

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [
    {
      url: `${SITE_ORIGIN}/`,
      priority: 1,
    },
  ];

  for (const route of allRoutes) {
    if (route.kind === "legacy" && route.legacy.canonicalTarget) {
      continue;
    }

    entries.push({
      url: `${SITE_ORIGIN}${route.canonicalPath}`,
      priority: route.kind === "legacy" ? 0.5 : 0.8,
    });
  }

  return entries;
}
