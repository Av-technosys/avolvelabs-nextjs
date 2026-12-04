"use server";

import { requireAdmin } from "@/lib/auth/session";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { caseStudyCategories, caseStudies } from "@/lib/db/schema";
import { encodeBannerImage } from "@/lib/db/blog-images";
import { MAX_BLOG_CONTENT_LENGTH, getBlogContentText } from "@/lib/blog-content";
import { sanitizeBlogContent } from "@/lib/blog-content.server";
import { normalizeCustomDetails, normalizeHighlights, validateCaseStudyFields, type CaseStudyFields, type MutationResult } from "@/components/admin/case-studies/case-study-fields";

function text(data: FormData, name: string) {
  const value = data.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function databaseError(error: unknown) {
  const cause = error instanceof Error && error.cause ? error.cause : error;
  const code = typeof cause === "object" && cause && "code" in cause ? cause.code : "UNKNOWN";
  if (code === "23505") return "This name or slug already exists. Choose another one.";
  if (code === "23503") return "This category is used by a case study, or is no longer available. Refresh and try again.";
  console.error("Case study database operation failed:", code);
  return "The change could not be saved. Please try again. Your entered details are still here.";
}

export async function saveCaseStudyAction(data: FormData): Promise<MutationResult<{ id: string }>> {
  await requireAdmin();
  const id = text(data, "id");
  const image = data.get("image");
  const keepImage = text(data, "keepImage") === "true";
  const values: CaseStudyFields = {
    title: text(data, "title"), slug: text(data, "slug"), categoryId: text(data, "categoryId"),
    reviewText: text(data, "reviewText"), reviewerName: text(data, "reviewerName"), reviewerCompany: text(data, "reviewerCompany"),
    description: text(data, "description"), customDetails: [], highlights: [], metaTitle: text(data, "metaTitle"),
    metaDescription: text(data, "metaDescription"), content: text(data, "content"), isDraft: text(data, "isDraft") === "true",
    mainBannerImage: image instanceof File && image.size ? "upload" : id && keepImage ? "existing" : "",
  };
  const rawDetails = text(data, "customDetails");
  if (rawDetails.length > 120000) return { success: false, message: "Custom details are too large.", errors: { customDetails: "Keep custom details within 120,000 characters." } };
  let details;
  try { details = normalizeCustomDetails(JSON.parse(rawDetails || "[]")); } catch { details = null; }
  if (!details) return { success: false, message: "Check the custom details.", errors: { customDetails: "Each item needs a label and value. You can add up to 6 items." } };
  values.customDetails = details;
  const rawHighlights = text(data, "highlights");
  if (rawHighlights.length > 1000000) return { success: false, message: "Highlights are too large.", errors: { highlights: "Keep the combined highlights within 1,000,000 characters." } };
  let highlights;
  try { highlights = normalizeHighlights(JSON.parse(rawHighlights || "[]")); } catch { highlights = null; }
  if (!highlights) return { success: false, message: "Check the highlights.", errors: { highlights: "Each highlight needs a topic and text." } };
  values.highlights = highlights;
  const errors = validateCaseStudyFields(values);
  if (values.content.length <= MAX_BLOG_CONTENT_LENGTH) {
    values.content = sanitizeBlogContent(values.content);
    if (!getBlogContentText(values.content)) errors.content = "Add some article text before saving.";
    else if (values.content.length > MAX_BLOG_CONTENT_LENGTH) errors.content = "Keep the article content within 100,000 characters, including formatting.";
  }
  if (Object.keys(errors).length) return { success: false, message: "Please check the highlighted fields.", errors };
  let banner: string | undefined;
  if (image instanceof File && image.size) {
    const encoded = await encodeBannerImage(image);
    if (encoded.error) return { success: false, message: encoded.error, errors: { mainBannerImage: encoded.error } };
    banner = encoded.data;
  }
  try {
    const [category] = await db.select({ id: caseStudyCategories.id }).from(caseStudyCategories).where(eq(caseStudyCategories.id, values.categoryId)).limit(1);
    if (!category) return { success: false, message: "Choose an available category.", errors: { categoryId: "This category is no longer available." } };
    const fields = { title: values.title, slug: values.slug, categoryId: values.categoryId, description: values.description, customDetails: values.customDetails, highlights: values.highlights, reviewText: values.reviewText || null, reviewerName: values.reviewerName || null, reviewerCompany: values.reviewerCompany || null, metaTitle: values.metaTitle || null, metaDescription: values.metaDescription || null, content: values.content, isDraft: values.isDraft };
    const caseStudyId = id || randomUUID();
    if (!id && !banner) return { success: false, message: "Choose a banner image.", errors: { mainBannerImage: "Choose a banner image." } };
    if (id) {
      const changed = await db.update(caseStudies).set({ ...fields, ...(banner ? { mainBannerImage: banner } : {}), updatedAt: new Date() }).where(eq(caseStudies.id, id)).returning({ id: caseStudies.id });
      if (!changed.length) return { success: false, message: "This case study no longer exists. Refresh the list." };
    } else {
      await db.insert(caseStudies).values({ id: caseStudyId, ...fields, mainBannerImage: banner! });
    }
    revalidatePath("/admin");
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin/case-studies");
    revalidatePath("/case-studies", "layout");
    revalidatePath("/");
    if (id) revalidatePath(`/admin/case-studies/${encodeURIComponent(id)}/edit`);
    return { success: true, data: { id: caseStudyId } };
  } catch (error) {
    const cause = error instanceof Error && error.cause ? error.cause : error;
    if (cause && typeof cause === "object" && "code" in cause) {
      if (cause.code === "23505") return { success: false, message: "This case study slug already exists. Choose another one.", errors: { slug: "This slug is already used by another case study." } };
      if (cause.code === "23503") return { success: false, message: "Choose an available category.", errors: { categoryId: "This category is no longer available." } };
    }
    return { success: false, message: databaseError(error) };
  }
}

export async function deleteCaseStudyAction(id: string): Promise<MutationResult> {
  await requireAdmin();
  if (typeof id !== "string" || !id || id.length > 200) return { success: false, message: "Invalid case study reference." };
  try {
    await db.delete(caseStudies).where(eq(caseStudies.id, id));
    revalidatePath("/admin");
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin/case-studies");
    revalidatePath("/case-studies", "layout");
    revalidatePath("/");
    return { success: true, data: undefined };
  } catch (error) { return { success: false, message: databaseError(error) }; }
}

export async function saveCategoryAction(data: FormData): Promise<MutationResult> {
  await requireAdmin();
  const id = text(data, "id");
  const name = text(data, "name");
  const slug = text(data, "slug");
  if (!name || name.length > 100 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 200) return { success: false, message: "Enter a category name (up to 100 characters) and a valid slug (up to 200 characters)." };
  try {
    const [duplicate] = await db.select({ id: caseStudyCategories.id }).from(caseStudyCategories).where(sql`lower(${caseStudyCategories.name}) = lower(${name})`).limit(1);
    if (duplicate && duplicate.id !== id) return { success: false, message: "This category name already exists." };
    if (id) {
      const changed = await db.update(caseStudyCategories).set({ name, slug, updatedAt: new Date() }).where(eq(caseStudyCategories.id, id)).returning({ id: caseStudyCategories.id });
      if (!changed.length) return { success: false, message: "This category no longer exists. Refresh the page." };
    } else await db.insert(caseStudyCategories).values({ id: randomUUID(), name, slug });
    revalidatePath("/admin");
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin/case-studies");
    revalidatePath("/case-studies", "layout");
    revalidatePath("/");
    return { success: true, data: undefined };
  } catch (error) { return { success: false, message: databaseError(error) }; }
}

export async function deleteCategoryAction(id: string): Promise<MutationResult> {
  await requireAdmin();
  if (typeof id !== "string" || !id || id.length > 200) return { success: false, message: "Invalid category reference." };
  try {
    await db.delete(caseStudyCategories).where(eq(caseStudyCategories.id, id));
    revalidatePath("/admin");
    revalidatePath("/sitemap.xml");
    revalidatePath("/admin/case-studies");
    revalidatePath("/case-studies", "layout");
    revalidatePath("/");
    return { success: true, data: undefined };
  } catch (error) { return { success: false, message: databaseError(error) }; }
}
