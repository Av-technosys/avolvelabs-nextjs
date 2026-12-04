import { requireAdmin } from "@/lib/auth/session";
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import CaseStudyList from "@/components/admin/case-studies/CaseStudyList";
import type { CaseStudyCategory, CaseStudySummary } from "@/components/admin/case-studies/case-study-fields";
import CaseStudySkeleton from "@/components/admin/case-studies/CaseStudySkeleton";
import { caseStudyPageSize, getAdminCaseStudies, getCaseStudyCategories } from "@/lib/db/case-studies";

export const metadata: Metadata = { title: "Case studies" };
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function CaseStudyContent({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  await requireAdmin();
  const params = await searchParams;
  const single = (key: string) => typeof params[key] === "string" ? params[key] : "";
  let categories: CaseStudyCategory[] = [];
  let entries: CaseStudySummary[] = [];
  let total = 0;
  let page = 1;
  let loadError = false;
  const filters = { query: single("q").trim().slice(0, 100), category: single("category").slice(0, 200), status: ["draft", "published"].includes(single("status")) ? single("status") : "" };
  const requestedPage = /^\d{1,9}$/.test(single("page")) ? Math.max(1, Number(single("page"))) : 1;
  try {
    categories = await getCaseStudyCategories();
    if (!categories.some(item => item.id === filters.category)) filters.category = "";
    const result = await getAdminCaseStudies(filters, requestedPage);
    entries = result.entries; total = result.total; page = result.page;
  } catch (error) {
    const cause = error instanceof Error && error.cause ? error.cause : error;
    console.error("CaseStudy list load failed:", typeof cause === "object" && cause && "code" in cause ? cause.code : "UNKNOWN");
    loadError = true;
  }
  return <CaseStudyList key={JSON.stringify({ ...filters, page })} caseStudies={entries} categories={categories} total={total} page={page} pageSize={caseStudyPageSize} filters={filters} loadError={loadError} />;
}

export default function AdminCaseStudiesPage({ searchParams }: { searchParams: SearchParams }) {
  return <Suspense fallback={<CaseStudySkeleton />}><CaseStudyContent searchParams={searchParams} /></Suspense>;
}
