import "server-only";

import { count, desc, sql } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "./index";
import { blogs, caseStudies } from "./schema";

export async function getDashboardData() {
  await requireAdmin();
  const [blogCounts, studyCounts, recentBlogs, recentStudies] = await Promise.all([
    db.select({ total: count(), published: sql<number>`count(*) filter (where ${blogs.isDraft} = false)`.mapWith(Number) }).from(blogs),
    db.select({ total: count(), published: sql<number>`count(*) filter (where ${caseStudies.isDraft} = false)`.mapWith(Number) }).from(caseStudies),
    db.select({ id: blogs.id, title: blogs.title, isDraft: blogs.isDraft, updatedAt: blogs.updatedAt }).from(blogs).orderBy(desc(blogs.updatedAt), desc(blogs.id)).limit(8),
    db.select({ id: caseStudies.id, title: caseStudies.title, isDraft: caseStudies.isDraft, updatedAt: caseStudies.updatedAt }).from(caseStudies).orderBy(desc(caseStudies.updatedAt), desc(caseStudies.id)).limit(8),
  ]);
  const recent = [
    ...recentBlogs.map(row => ({ ...row, type: "Blog", href: `/admin/blogs/${encodeURIComponent(row.id)}/edit` })),
    ...recentStudies.map(row => ({ ...row, type: "Case study", href: `/admin/case-studies/${encodeURIComponent(row.id)}/edit` })),
  ].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()).slice(0, 8);
  return { blogs: blogCounts[0], studies: studyCounts[0], recent };
}
