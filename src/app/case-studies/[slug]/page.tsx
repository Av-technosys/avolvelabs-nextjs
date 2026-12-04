import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CaseStudyTemplate from "@/components/caseStudyTemplate";
import { getOtherCaseStudies, getPublishedCaseStudy } from "@/lib/db/public-case-studies";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const study = await getPublishedCaseStudy((await params).slug);
  if (!study) notFound();
  const title = study.metaTitle || study.title;
  const description = study.metaDescription || study.description;
  const url = `https://avolvelabs.com/case-studies/${study.slug}`;
  const image = `https://avolvelabs.com${study.image}`;
  return { title, description, alternates: { canonical: url },
    openGraph: { title, description, url, type: "article", siteName: "Avolve Labs", images: [{ url: image, alt: study.title }], publishedTime: study.createdAt.toISOString(), modifiedTime: study.updatedAt.toISOString() },
    twitter: { card: "summary_large_image", title, description, images: [image] } };
}

export default async function CaseStudyPage({ params }: Props) {
  const study = await getPublishedCaseStudy((await params).slug);
  if (!study) notFound();
  const otherStudies = await getOtherCaseStudies(study.id);
  return <CaseStudyTemplate study={study} otherStudies={otherStudies} />;
}
