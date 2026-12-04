"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, LoaderCircle, Newspaper, Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteCaseStudyAction } from "@/helpers/admin/case-study-actions";
import { caseStudyColumns, CaseStudyTableSkeleton } from "./CaseStudySkeleton";
import type { CaseStudyFilters } from "@/lib/db/case-studies";
import NewCaseStudyLink from "./NewCaseStudyLink";
import CategoryManager from "./CategoryManager";
import DeleteCaseStudyDialog from "./DeleteCaseStudyDialog";
import type { CaseStudyCategory, CaseStudySummary } from "./case-study-fields";

export default function CaseStudyList({ caseStudies, categories, total, page, pageSize, filters, loadError = false, onRetry }: { caseStudies: CaseStudySummary[]; categories: CaseStudyCategory[]; total: number; page: number; pageSize: number; filters: CaseStudyFilters; loadError?: boolean; onRetry?: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState(filters.query);
  const [category, setCategory] = useState(filters.category);
  const [status, setStatus] = useState(filters.status);
  const [deleting, setDeleting] = useState<CaseStudySummary | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const deletingRef = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const deleteTrigger = useRef<HTMLButtonElement | null>(null);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = page;
  const visiblePosts = caseStudies;
  const filtered = Boolean(filters.query || filters.category || filters.status);

  useEffect(() => {
    if (loadError) toast.error("We couldn’t load the case study list.", { id: "caseStudy-list-error", description: "Try again in a moment. Your saved case studies have not been changed." });
    else toast.dismiss("caseStudy-list-error");
  }, [loadError]);

  function refresh() { startTransition(() => { if (onRetry) onRetry(); else router.refresh(); }); }

  function navigate(next: CaseStudyFilters, nextPage = 1) {
    const params = new URLSearchParams();
    if (next.query.trim()) params.set("q", next.query.trim());
    if (next.category) params.set("category", next.category);
    if (next.status) params.set("status", next.status);
    if (nextPage > 1) params.set("page", String(nextPage));
    const target = `/admin/case-studies${params.size ? `?${params}` : ""}`;
    startTransition(() => {
      if (target === `${window.location.pathname}${window.location.search}`) router.refresh();
      else router.push(target, { scroll: false });
    });
  }

  function resetFilters() { setQuery(""); setCategory(""); setStatus(""); navigate({ query: "", category: "", status: "" }); }
  function search(event: FormEvent<HTMLFormElement>) { event.preventDefault(); navigate({ query, category, status }); }
  function closeDelete() {
    setDeleting(null);
    requestAnimationFrame(() => { if (deleteTrigger.current?.isConnected) deleteTrigger.current.focus(); else heading.current?.focus(); });
  }
  async function removeCaseStudy(id: string) {
    if (deletingRef.current) return;
    deletingRef.current = true;
    setDeletePending(true); setDeleteError("");
    try {
      const result = await deleteCaseStudyAction(id);
      if (!result.success) { setDeleteError(result.message); toast.error(result.message); return; }
      deleteTrigger.current = null;
      closeDelete(); toast.success("Case study deleted.");
      startTransition(() => router.refresh());
    } catch { setDeleteError("The case study could not be deleted. Please try again."); toast.error("The case study could not be deleted. Please try again."); }
    finally { deletingRef.current = false; setDeletePending(false); }
  }

  return <>
    <div className="flex flex-wrap items-start justify-between gap-5">
      <div><h1 ref={heading} tabIndex={-1} className="text-2xl font-bold tracking-[-.6px] text-primary outline-none sm:text-3xl">Case studies</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Manage your client stories, project details and business outcomes.</p></div>
      <div className="flex flex-wrap gap-3"><button type="button" disabled={pending} onClick={refresh} aria-label="Refresh case studies" className="flex min-h-11 items-center justify-center rounded-xl border border-border bg-card px-3 text-primary hover:bg-secondary disabled:opacity-50">{pending ? <LoaderCircle size={17} className="animate-spin motion-reduce:animate-none" /> : <RefreshCw size={17} />}</button><CategoryManager categories={categories} /><NewCaseStudyLink className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><Plus size={18} aria-hidden="true" />Add Case Study</NewCaseStudyLink></div>
    </div>
    <div aria-busy={pending} className="mt-6 min-w-0 overflow-hidden rounded-2xl border border-border bg-card">
      <form onSubmit={search} className="border-b border-border/60 p-4 sm:p-5"><fieldset disabled={pending} className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_180px_160px_auto]">
        <label className="relative min-w-0"><span className="sr-only">Search case studies by title</span><Search size={17} aria-hidden="true" className="absolute left-3 top-3 text-muted-foreground" /><input type="search" value={query} maxLength={100} onChange={event => setQuery(event.target.value)} placeholder="Search by title..." className="h-11 w-full rounded-lg border border-border pl-10 pr-3 text-base sm:text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10" /></label>
        <label className="min-w-0"><span className="sr-only">Filter by category</span><select value={category} onChange={event => { setCategory(event.target.value); navigate({ query, category: event.target.value, status }); }} className="h-11 w-full rounded-lg border border-border bg-card px-3 text-base sm:text-sm outline-none focus:border-primary"><option value="">All categories</option>{categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <label className="min-w-0"><span className="sr-only">Filter by status</span><select value={status} onChange={event => { setStatus(event.target.value); navigate({ query, category, status: event.target.value }); }} className="h-11 w-full rounded-lg border border-border bg-card px-3 text-base sm:text-sm outline-none focus:border-primary"><option value="">All statuses</option><option value="published">Published</option><option value="draft">Draft</option></select></label>
        <button type="submit" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90">{pending ? <LoaderCircle size={16} aria-hidden="true" className="animate-spin motion-reduce:animate-none" /> : <Search size={16} aria-hidden="true" />}{pending ? "Loading…" : "Search"}</button>
      </fieldset></form>
      <p role="status" className="sr-only">{pending ? "Loading case studies…" : loadError ? "The case study list could not be loaded." : `${total} case studies found.`}</p>
      {pending ? <CaseStudyTableSkeleton /> : loadError ? <div><div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-muted/50 text-xs text-muted-foreground"><tr>{caseStudyColumns.map(label => <th key={label} scope="col" className="px-5 py-4 font-semibold">{label}</th>)}</tr></thead></table></div><div className="px-6 py-16 text-center"><Newspaper size={28} aria-hidden="true" className="mx-auto mb-4 text-primary" /><h2 className="text-lg font-bold text-primary">We couldn’t load your case studies</h2><p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">The case study list is temporarily unavailable. Your saved case studies have not been changed.</p><button type="button" onClick={refresh} className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><RefreshCw size={15} aria-hidden="true" />Retry loading</button></div></div> : visiblePosts.length > 0 ? <>
        <ul className="divide-y divide-border/60 md:hidden">
          {visiblePosts.map(caseStudy => <li key={caseStudy.id} className="min-w-0 p-4">
            <div className="flex items-start gap-3"><Image src={caseStudy.mainBannerImage} alt="" width={80} height={64} unoptimized className="h-16 w-20 shrink-0 rounded-lg object-cover" /><div className="min-w-0"><Link href={`/admin/case-studies/${encodeURIComponent(caseStudy.id)}/edit`} className="line-clamp-3 text-sm font-bold leading-5 text-primary">{caseStudy.title}</Link><p className="mt-1 truncate text-xs text-muted-foreground">{categories.find(item => item.id === caseStudy.categoryId)?.name ?? "Uncategorised"}</p></div></div>
            <p className="mt-3 break-words text-xs text-muted-foreground"><time dateTime={caseStudy.createdAt}>{new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(caseStudy.createdAt))}</time></p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${caseStudy.isDraft ? "bg-muted text-muted-foreground" : "bg-secondary text-primary"}`}>{caseStudy.isDraft ? "Draft" : "Published"}</span><div className="flex gap-2"><Link href={`/admin/case-studies/${encodeURIComponent(caseStudy.id)}/edit`} aria-label={`Edit ${caseStudy.title}`} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-primary hover:bg-secondary"><Pencil size={15} />Edit</Link><button type="button" aria-label={`Delete ${caseStudy.title}`} onClick={event => { deleteTrigger.current = event.currentTarget; setDeleteError(""); setDeleting(caseStudy); }} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-red-600 hover:bg-red-50"><Trash2 size={15} />Delete</button></div></div>
          </li>)}
        </ul>
        <div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[850px] text-left text-sm">
        <caption className="sr-only">Saved case studies</caption>
        <thead className="bg-muted/50 text-xs text-muted-foreground"><tr>{caseStudyColumns.map(label => <th key={label} scope="col" className="px-5 py-4 font-semibold">{label}</th>)}</tr></thead>
        <tbody className="divide-y divide-border/60">{visiblePosts.map(caseStudy => <tr key={caseStudy.id} className="hover:bg-muted/50">
          <td className="px-5 py-5"><div className="flex max-w-80 items-center gap-3"><Image src={caseStudy.mainBannerImage} alt="" width={64} height={48} unoptimized className="h-12 w-16 shrink-0 rounded-lg object-cover" /><div className="min-w-0"><Link href={`/admin/case-studies/${encodeURIComponent(caseStudy.id)}/edit`} className="line-clamp-2 font-semibold leading-5 text-primary hover:underline">{caseStudy.title}</Link><p className="mt-1 max-w-52 truncate text-xs text-muted-foreground">/{caseStudy.slug}</p></div></div></td>
          <td className="px-5 py-5 text-xs">{categories.find(item => item.id === caseStudy.categoryId)?.name ?? "—"}</td>
          <td className="whitespace-nowrap px-5 py-5 text-xs"><time dateTime={caseStudy.createdAt}>{new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(caseStudy.createdAt))}</time></td>
          <td className="px-5 py-5"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${caseStudy.isDraft ? "bg-muted text-muted-foreground" : "bg-secondary text-primary"}`}>{caseStudy.isDraft ? "Draft" : "Published"}</span></td>
          <td className="px-5 py-5"><div className="flex items-center gap-1"><Link href={`/admin/case-studies/${encodeURIComponent(caseStudy.id)}/edit`} aria-label={`Edit ${caseStudy.title}`} className="rounded-lg p-2 text-primary hover:bg-secondary"><Pencil size={17} /></Link><button type="button" aria-label={`Delete ${caseStudy.title}`} onClick={event => { deleteTrigger.current = event.currentTarget; setDeleteError(""); setDeleting(caseStudy); }} className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 size={17} /></button></div></td>
        </tr>)}</tbody>
      </table></div></> : <div className="px-6 py-20 text-center"><Newspaper size={30} className="mx-auto mb-5 text-primary" aria-hidden="true" /><h2 className="text-lg font-bold text-primary">{filtered ? "No matching case studies" : "No case studies yet"}</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">{filtered ? "Try another title, category or status." : "Add your first case study to get started."}</p>{filtered ? <button type="button" onClick={resetFilters} className="mt-5 text-sm font-semibold text-primary underline">Clear filters</button> : <NewCaseStudyLink className="mt-5 inline-block text-sm font-semibold text-primary underline">Add Case Study</NewCaseStudyLink>}</div>}
      {!pending && total > 0 && <div className="flex flex-col items-start justify-between gap-4 border-t sm:flex-row sm:items-center border-border/60 px-5 py-4"><p className="text-xs text-muted-foreground">Showing {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, total)} of {total}</p><nav aria-label="Case study pagination" className="flex items-center gap-2"><button type="button" aria-label="Previous page" disabled={currentPage === 1} onClick={() => navigate(filters, currentPage - 1)} className="rounded-lg border border-border p-2 text-primary disabled:cursor-default disabled:opacity-30"><ChevronLeft size={17} /></button><span className="px-2 text-xs">{currentPage} / {pageCount}</span><button type="button" aria-label="Next page" disabled={currentPage === pageCount} onClick={() => navigate(filters, currentPage + 1)} className="rounded-lg border border-border p-2 text-primary disabled:cursor-default disabled:opacity-30"><ChevronRight size={17} /></button></nav></div>}
    </div>
    <DeleteCaseStudyDialog caseStudy={deleting} pending={deletePending} error={deleteError} onClose={closeDelete} onConfirm={removeCaseStudy} />
  </>;
}
