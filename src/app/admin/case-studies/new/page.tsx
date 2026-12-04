import { requireAdmin } from "@/lib/auth/session";
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import CaseStudyFormSkeleton from "@/components/admin/case-studies/CaseStudyFormSkeleton";
import CaseStudyForm from "@/components/admin/case-studies/CaseStudyForm";
import { getCaseStudyCategories } from "@/lib/db/case-studies";

export const metadata: Metadata = { title: "Add case study" };

type Props = { searchParams: Promise<{ form?: string }> };

async function AddCaseStudyForm({ searchParams }: Props) {
  await connection();
  await requireAdmin();
  const [categories, search] = await Promise.all([getCaseStudyCategories(), searchParams]);
  return <CaseStudyForm key={`new-caseStudy-${search.form ?? "default"}`} categories={categories} />;
}

export default function AddCaseStudyPage({ searchParams }: Props) {
  return <Suspense fallback={<CaseStudyFormSkeleton />}><AddCaseStudyForm searchParams={searchParams} /></Suspense>;
}
