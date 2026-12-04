import "server-only";

import { requireAdmin } from "@/lib/auth/session";
import { and, count, desc, eq, ilike } from "drizzle-orm";
import { db } from "./index";
import { caseStudyCategories, caseStudies } from "./schema";
import { sanitizeBlogContent } from "@/lib/blog-content.server";
import type { AdminCaseStudy, CaseStudyCategory, CaseStudySummary } from "@/components/admin/case-studies/case-study-fields";

export interface CaseStudyFilters { query: string; category: string; status: string; }
export const caseStudyPageSize = 10;

function bannerUrl(id: string, updatedAt: Date) {
  return `/api/admin/case-studies/${encodeURIComponent(id)}/image?v=${updatedAt.getTime()}`;
}

async function readCaseStudyCategories(): Promise<CaseStudyCategory[]> {
  return db.select({ id: caseStudyCategories.id, name: caseStudyCategories.name, slug: caseStudyCategories.slug, caseStudyCount: count(caseStudies.id) }).from(caseStudyCategories).leftJoin(caseStudies, eq(caseStudies.categoryId, caseStudyCategories.id)).groupBy(caseStudyCategories.id).orderBy(caseStudyCategories.name);
}

async function readAdminCaseStudies(filters: CaseStudyFilters, requestedPage: number) {
  const pattern = `%${filters.query.replace(/[\\%_]/g, "\\$&")}%`;
  const where = and(filters.query ? ilike(caseStudies.title, pattern) : undefined, filters.category ? eq(caseStudies.categoryId, filters.category) : undefined, filters.status ? eq(caseStudies.isDraft, filters.status === "draft") : undefined);
  const [result] = await db.select({ total: count() }).from(caseStudies).where(where);
  const total = result.total;
  const page = Math.min(Math.max(1, requestedPage), Math.max(1, Math.ceil(total / caseStudyPageSize)));
  const rows = await db.select({ id: caseStudies.id, title: caseStudies.title, slug: caseStudies.slug, categoryId: caseStudies.categoryId, isDraft: caseStudies.isDraft, createdAt: caseStudies.createdAt, updatedAt: caseStudies.updatedAt }).from(caseStudies).where(where).orderBy(desc(caseStudies.createdAt), desc(caseStudies.id)).limit(caseStudyPageSize).offset((page - 1) * caseStudyPageSize);
  const entries: CaseStudySummary[] = rows.map(({ updatedAt, ...row }) => ({ ...row, createdAt: row.createdAt.toISOString(), mainBannerImage: bannerUrl(row.id, updatedAt) }));
  return { entries, total, page };
}

async function readAdminCaseStudy(id: string): Promise<AdminCaseStudy | null> {
  const [row] = await db.select({ id: caseStudies.id, title: caseStudies.title, slug: caseStudies.slug, categoryId: caseStudies.categoryId, description: caseStudies.description, customDetails: caseStudies.customDetails, highlights: caseStudies.highlights, reviewText: caseStudies.reviewText, reviewerName: caseStudies.reviewerName, reviewerCompany: caseStudies.reviewerCompany, metaTitle: caseStudies.metaTitle, metaDescription: caseStudies.metaDescription, content: caseStudies.content, isDraft: caseStudies.isDraft, createdAt: caseStudies.createdAt, updatedAt: caseStudies.updatedAt }).from(caseStudies).where(eq(caseStudies.id, id)).limit(1);
  if (!row) return null;
  const { updatedAt, ...fields } = row;
  return { ...fields, content: sanitizeBlogContent(fields.content), reviewText: fields.reviewText ?? "", reviewerName: fields.reviewerName ?? "", reviewerCompany: fields.reviewerCompany ?? "", metaTitle: fields.metaTitle ?? "", metaDescription: fields.metaDescription ?? "", mainBannerImage: bannerUrl(row.id, updatedAt) };
}

async function retryRead<T>(read: () => Promise<T>): Promise<T> {
  try { return await read(); }
  catch (error) {
    const cause = error instanceof Error && error.cause ? error.cause : error;
    const code = typeof cause === "object" && cause && "code" in cause ? String(cause.code) : "";
    const connectionLost = cause instanceof Error && /timeout|connection terminated|socket hang up|connection error/i.test(cause.message);
    if (!connectionLost && !["ECONNRESET", "ETIMEDOUT", "EAI_AGAIN", "57P01", "57P02", "57P03", "08000", "08003", "08006"].includes(code)) throw error;
    return read();
  }
}

export async function getCaseStudyCategories() { await requireAdmin(); return retryRead(readCaseStudyCategories); }
export async function getAdminCaseStudies(filters: CaseStudyFilters, page: number) { await requireAdmin(); return retryRead(() => readAdminCaseStudies(filters, page)); }
export async function getAdminCaseStudy(id: string) { await requireAdmin(); return retryRead(() => readAdminCaseStudy(id)); }

