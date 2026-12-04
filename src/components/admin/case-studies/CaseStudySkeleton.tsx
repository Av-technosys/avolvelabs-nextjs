import ListSkeleton from "@/components/admin/ListSkeleton";

export const caseStudyColumns = ["Case study", "Category", "Created", "Status", "Actions"];

export function CaseStudyTableSkeleton() {
  return <ListSkeleton columns={caseStudyColumns} label="Loading case studies…" />;
}

export default function CaseStudySkeleton() {
  return <div aria-busy="true"><div className="flex flex-wrap justify-between gap-5"><div><h1 className="text-2xl font-bold sm:text-3xl text-primary">Case studies</h1><p className="mt-3 text-sm text-muted-foreground">Manage your client stories, project details and business outcomes.</p></div><div className="h-11 w-52 rounded-xl bg-muted motion-safe:animate-pulse" /></div><div className="mt-8 overflow-hidden rounded-2xl border border-border bg-card"><div className="grid grid-cols-1 gap-3 border-b border-border/60 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3"><input type="search" disabled placeholder="Search by title..." aria-label="Search case studies" className="h-11 min-w-0 flex-1 rounded-lg border border-border px-3 text-sm" /><select disabled aria-label="Filter categories" className="h-11 rounded-lg border border-border bg-card px-3 text-sm"><option>All categories</option></select><select disabled aria-label="Filter status" className="h-11 rounded-lg border border-border bg-card px-3 text-sm"><option>All statuses</option></select></div><CaseStudyTableSkeleton /></div></div>;
}
