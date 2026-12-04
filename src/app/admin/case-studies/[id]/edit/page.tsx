import { requireAdmin } from "@/lib/auth/session";
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import CaseStudyFormSkeleton from "@/components/admin/case-studies/CaseStudyFormSkeleton";
import CaseStudyForm from "@/components/admin/case-studies/CaseStudyForm";
import { getAdminCaseStudy, getCaseStudyCategories } from "@/lib/db/case-studies";

export const metadata: Metadata = { title: "Edit case study" };

async function EditCaseStudy({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  await requireAdmin();
  const { id } = await params;
  const [caseStudy, categories] = await Promise.all([getAdminCaseStudy(id), getCaseStudyCategories()]);
  if (!caseStudy) notFound();
  return <CaseStudyForm key={id} initialCaseStudy={caseStudy} categories={categories} />;
}

export default function EditCaseStudyPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<CaseStudyFormSkeleton editing />}><EditCaseStudy params={params} /></Suspense>;
}
