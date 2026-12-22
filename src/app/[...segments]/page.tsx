import type { Metadata } from "next";
import { PortfolioPage } from "@/components/PortfolioPage";
import { allPagePaths, dedicatedPagePaths, lookupRoute } from "@/content/routes";
import { validateContentManifest } from "@/content/validate";

export const dynamicParams = false;

type CatchAllParams = {
  params: Promise<{ segments: string[] }>;
};

export function generateStaticParams() {
  validateContentManifest();
  return allPagePaths
    .filter((pathname) => !dedicatedPagePaths.has(pathname))
    .map((pathname) => ({
      segments: pathname.split("/").filter(Boolean),
    }));
}

export async function generateMetadata({
  params,
}: CatchAllParams): Promise<Metadata> {
  const { segments } = await params;
  const record = lookupRoute(`/${segments.join("/")}/`);
  const canonical =
    record.kind === "legacy" && record.legacy.canonicalTarget
      ? record.legacy.canonicalTarget
      : record.canonicalPath;

  return {
    title: record.title,
    description: record.description,
    alternates: {
      canonical,
    },
    openGraph: {
      title: `${record.title} · Manav Jairam`,
      description: record.description,
      url: canonical,
      siteName: "Manav Jairam",
      type: "website",
    },
  };
}

export default async function CatchAllPage({ params }: CatchAllParams) {
  const { segments } = await params;
  const record = lookupRoute(`/${segments.join("/")}/`);

  return <PortfolioPage record={record} />;
}
