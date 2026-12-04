import "server-only";

import { cache } from "react";
import { and, desc, eq, ne } from "drizzle-orm";
import { db } from "./index";
import { caseStudies, caseStudyCategories } from "./schema";
import { sanitizeBlogContent } from "@/lib/blog-content.server";
import { normalizeCustomDetails, normalizeHighlights } from "@/components/admin/case-studies/case-study-fields";

function bannerUrl(id: string, updatedAt: Date) {
  return `/api/case-studies/${encodeURIComponent(id)}/image?v=${updatedAt.getTime()}`;
}

export async function getPublishedCaseStudies() {
  const rows = await db.select({ id: caseStudies.id, title: caseStudies.title, slug: caseStudies.slug,
    description: caseStudies.description, category: caseStudyCategories.name, updatedAt: caseStudies.updatedAt })
    .from(caseStudies).innerJoin(caseStudyCategories, eq(caseStudies.categoryId, caseStudyCategories.id))
    .where(eq(caseStudies.isDraft, false)).orderBy(desc(caseStudies.createdAt), desc(caseStudies.id));
  return rows.map(({ updatedAt, ...row }) => ({ ...row, image: bannerUrl(row.id, updatedAt), link: `/case-studies/${row.slug}` }));
}

export async function getOtherCaseStudies(currentId: string): Promise<PublicCaseStudySummary[]> {
  const rows = await db.select({ id: caseStudies.id, title: caseStudies.title, slug: caseStudies.slug,
    description: caseStudies.description, category: caseStudyCategories.name, updatedAt: caseStudies.updatedAt })
    .from(caseStudies).innerJoin(caseStudyCategories, eq(caseStudies.categoryId, caseStudyCategories.id))
    .where(and(eq(caseStudies.isDraft, false), ne(caseStudies.id, currentId)))
    .orderBy(desc(caseStudies.createdAt), desc(caseStudies.id)).limit(3);
  return rows.map(({ updatedAt, ...row }) => ({ ...row, image: bannerUrl(row.id, updatedAt), link: `/case-studies/${row.slug}` }));
}

export const getPublishedCaseStudy = cache(async (slug: string) => {
  const [row] = await db.select({ id: caseStudies.id, title: caseStudies.title, slug: caseStudies.slug,
    category: caseStudyCategories.name, description: caseStudies.description, content: caseStudies.content,
    customDetails: caseStudies.customDetails, highlights: caseStudies.highlights, reviewText: caseStudies.reviewText, reviewerName: caseStudies.reviewerName, reviewerCompany: caseStudies.reviewerCompany, metaTitle: caseStudies.metaTitle, metaDescription: caseStudies.metaDescription,
    createdAt: caseStudies.createdAt, updatedAt: caseStudies.updatedAt })
    .from(caseStudies).innerJoin(caseStudyCategories, eq(caseStudies.categoryId, caseStudyCategories.id))
    .where(and(eq(caseStudies.slug, slug), eq(caseStudies.isDraft, false))).limit(1);
  if (!row) return null;
  return { ...row, content: sanitizeBlogContent(row.content), customDetails: normalizeCustomDetails(Array.isArray(row.customDetails) ? row.customDetails.slice(0, 6) : []) ?? [], highlights: normalizeHighlights(row.highlights) ?? [], image: bannerUrl(row.id, row.updatedAt) };
});

export async function getPublishedCaseStudyLinks() {
  return db.select({ slug: caseStudies.slug, updatedAt: caseStudies.updatedAt }).from(caseStudies)
    .where(eq(caseStudies.isDraft, false)).orderBy(desc(caseStudies.createdAt), desc(caseStudies.id));
}

export type PublicCaseStudySummary = Awaited<ReturnType<typeof getPublishedCaseStudies>>[number];
export type PublicCaseStudy = NonNullable<Awaited<ReturnType<typeof getPublishedCaseStudy>>>;
