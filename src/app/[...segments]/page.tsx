import type { Metadata } from "next";
import { PortfolioPage } from "@/components/PortfolioPage";
import { allPagePaths, lookupRoute } from "@/content/routes";
import { validateContentManifest } from "@/content/validate";

export const dynamicParams = false;

type CatchAllParams = {
  params: Promise<{ segments: string[] }>;
};

export function generateStaticParams() {
  validateContentManifest();
  return allPagePaths.map((pathname) => ({
    segments: pathname.split("/").filter(Boolean),
  }));
}

export async function generateMetadata({
  params,
}: CatchAllParams): Promise<Metadata> {
  const { segments } = await params;
  const record = lookupRoute(`/${segments.join("/")}/`);

  return {
    title: record.title,
    description: record.description,
    alternates: {
      canonical: record.canonicalPath,
    },
  };
}

export default async function CatchAllPage({ params }: CatchAllParams) {
  const { segments } = await params;
  const record = lookupRoute(`/${segments.join("/")}/`);

  return <PortfolioPage record={record} />;
}
