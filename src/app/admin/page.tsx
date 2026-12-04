import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight, BriefcaseBusiness, Newspaper, Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth/session";
import { getDashboardData } from "@/lib/db/dashboard";
import DashboardSkeleton from "@/components/admin/DashboardSkeleton";

export const metadata: Metadata = { title: "Dashboard" };

async function Dashboard() {
  await requireAdmin();
  const data = await getDashboardData();
  const groups = [
    { title: "Blogs", href: "/admin/blogs", icon: Newspaper, ...data.blogs },
    { title: "Case studies", href: "/admin/case-studies", icon: BriefcaseBusiness, ...data.studies },
  ];
  return <>
    <div className="flex flex-wrap items-start justify-between gap-5"><div><h1 className="text-2xl font-bold tracking-[-.6px] text-primary sm:text-3xl">Dashboard</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">An overview of your articles and client stories.</p></div><div className="flex flex-wrap gap-3"><Link href="/admin/blogs/new" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold text-primary hover:bg-secondary"><Plus size={17} />Add blog</Link><Link href="/admin/case-studies/new" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><Plus size={17} />Add case study</Link></div></div>
    <div className="mt-7 grid min-w-0 gap-5 lg:grid-cols-2">{groups.map(({ title, href, icon: Icon, total, published }) => <section key={href} className="rounded-2xl border border-border bg-card p-5 sm:p-7"><div className="flex items-center justify-between gap-4"><h2 className="flex items-center gap-3 text-lg font-bold text-primary"><Icon size={22} />{title}</h2><Link href={href} aria-label={`Manage ${title.toLowerCase()}`} className="rounded-lg p-2 text-primary hover:bg-secondary"><ArrowUpRight size={20} /></Link></div><p className="mt-6 text-4xl font-bold tracking-tight text-primary">{total}<span className="ml-3 text-sm font-normal tracking-normal text-muted-foreground">total</span></p><dl className="mt-6 grid grid-cols-2 gap-4 border-t border-border/60 pt-5"><div><dt className="text-xs text-muted-foreground">Published</dt><dd className="mt-2 text-xl font-bold text-primary">{published}</dd></div><div><dt className="text-xs text-muted-foreground">Drafts</dt><dd className="mt-2 text-xl font-bold text-primary">{total - published}</dd></div></dl></section>)}</div>
    <section className="mt-7 overflow-hidden rounded-2xl border border-border bg-card"><div className="border-b border-border/60 px-5 py-5 sm:px-7"><h2 className="text-lg font-bold text-primary">Recently updated</h2></div>{data.recent.length ? <ul className="divide-y divide-border/60">{data.recent.map(item => <li key={item.href}><Link href={item.href} className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 transition-colors hover:bg-secondary/40 sm:px-7"><div className="min-w-0 flex-1"><p className="text-xs text-muted-foreground">{item.type} · {new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(item.updatedAt)}</p><p className="mt-2 break-words text-sm font-semibold leading-6 text-primary">{item.title}</p></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.isDraft ? "bg-muted text-muted-foreground" : "bg-secondary text-primary"}`}>{item.isDraft ? "Draft" : "Published"}</span></Link></li>)}</ul> : <p className="px-7 py-12 text-sm text-muted-foreground">Your recent blogs and case studies will appear here.</p>}</section>
  </>;
}

export default function AdminPage() {
  return <Suspense fallback={<DashboardSkeleton />}><Dashboard /></Suspense>;
}
