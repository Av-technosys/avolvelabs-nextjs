import { getBlogContentText, MAX_BLOG_CONTENT_LENGTH } from "@/lib/blog-content";
import type { CaseStudyDetail, CaseStudyHighlight } from "@/lib/db/schema";

export { slugify } from "../blogs/blog-fields";
export interface CaseStudyCategory { id: string; name: string; slug: string; caseStudyCount: number; }
export interface CaseStudyFields {
  title: string;
  slug: string;
  categoryId: string;
  description: string;
  mainBannerImage: string;
  content: string;
  customDetails: CaseStudyDetail[];
  highlights: CaseStudyHighlight[];
  reviewText: string;
  reviewerName: string;
  reviewerCompany: string;
  metaTitle: string;
  metaDescription: string;
  isDraft: boolean;
}
export interface AdminCaseStudy extends CaseStudyFields { id: string; }
export type CaseStudySummary = Omit<AdminCaseStudy, "content" | "customDetails" | "highlights" | "reviewText" | "reviewerName" | "reviewerCompany" | "metaTitle" | "metaDescription" | "description"> & { createdAt: string };
export type CaseStudyErrors = Partial<Record<keyof CaseStudyFields, string>>;
export type MutationResult<T = undefined> = { success: true; data: T } | { success: false; message: string; errors?: CaseStudyErrors };
export const emptyCaseStudy: CaseStudyFields = {
  title: "", slug: "", categoryId: "", description: "", mainBannerImage: "", content: "",
  customDetails: [], highlights: [], metaTitle: "", metaDescription: "", isDraft: true,
  reviewText: "", reviewerName: "", reviewerCompany: "",
};

export function normalizeCustomDetails(value: unknown): CaseStudyDetail[] | null {
  if (!Array.isArray(value) || value.length > 6) return null;
  const details: CaseStudyDetail[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object" || Array.isArray(item) || typeof item.label !== "string" || !["string", "number"].includes(typeof item.value)) return null;
    const label = item.label.trim();
    const content = String(item.value).trim();
    if (!label && !content) continue;
    if (!label || !content || label.length > 100 || content.length > 2000) return null;
    details.push({ label, value: content });
  }
  return details;
}

export function normalizeHighlights(value: unknown): CaseStudyHighlight[] | null {
  if (!Array.isArray(value)) return null;
  const highlights: CaseStudyHighlight[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object" || Array.isArray(item) || typeof item.topic !== "string" || typeof item.text !== "string") return null;
    const topic = item.topic.trim();
    const text = item.text.trim();
    if (!topic && !text) continue;
    if (!topic || !text || topic.length > 200 || text.length > 2000) return null;
    highlights.push({ topic, text });
  }
  return highlights;
}

export function validateCaseStudyFields(values: CaseStudyFields): CaseStudyErrors {
  const errors: CaseStudyErrors = {};
  for (const [key, limit] of Object.entries({ title: 300, slug: 200, categoryId: 200, description: 2000 }) as ["title" | "slug" | "categoryId" | "description", number][]) {
    if (!values[key].trim()) errors[key] = "This field is required.";
    else if (values[key].length > limit) errors[key] = `Keep this field within ${limit.toLocaleString("en-IN")} characters.`;
  }
  if (!values.mainBannerImage) errors.mainBannerImage = "Choose a banner image.";
  if (values.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values.slug)) errors.slug = "Use lowercase letters, numbers and single hyphens.";
  if (!getBlogContentText(values.content)) errors.content = "Add some case study text before saving.";
  if (values.content.length > MAX_BLOG_CONTENT_LENGTH) errors.content = "Keep the content within 100,000 characters, including formatting.";
  if (values.metaTitle.length > 300) errors.metaTitle = "Keep the meta title within 300 characters.";
  if (values.metaDescription.length > 2000) errors.metaDescription = "Keep the meta description within 2,000 characters.";
  if (!normalizeCustomDetails(values.customDetails)) errors.customDetails = "Add both a label (up to 100 characters) and a value (up to 2,000 characters) for each item. You can add up to 6 items.";
  if (!normalizeHighlights(values.highlights)) errors.highlights = "Add both a topic (up to 200 characters) and text (up to 2,000 characters) for each highlight.";
  const hasReview = Boolean(values.reviewText.trim() || values.reviewerName.trim() || values.reviewerCompany.trim());
  for (const [key, limit] of Object.entries({ reviewText: 5000, reviewerName: 150, reviewerCompany: 200 }) as ["reviewText" | "reviewerName" | "reviewerCompany", number][]) {
    if (hasReview && !values[key].trim()) errors[key] = "Complete this field or clear all review fields to hide the section.";
    else if (values[key].length > limit) errors[key] = `Keep this field within ${limit.toLocaleString("en-IN")} characters.`;
  }
  return errors;
}
