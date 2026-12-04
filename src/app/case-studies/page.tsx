import { getPublishedCaseStudies } from "@/lib/db/public-case-studies";
import CaseStudiesClient from "./CaseStudiesClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Customer Relationship Management Case Studies | AvolveLabs",
  description: "AvolveLabs CRM case studies highlight real business challenges, system design approaches, and outcomes across sales, operations, and revenue processes.",
  alternates: {
    canonical: "https://avolvelabs.com/case-studies",
  }
}

export default async function CaseStudiesPage() {
  return <CaseStudiesClient cards={await getPublishedCaseStudies()} />;
}
