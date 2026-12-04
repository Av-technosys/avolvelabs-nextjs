import { boolean, date, foreignKey, index, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export interface CaseStudyDetail { label: string; value: string; }
export interface CaseStudyHighlight { topic: string; text: string; }

export const caseStudyCategories = pgTable("case_study_categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique("case_study_categories_name_key"),
  slug: text("slug").notNull().unique("case_study_categories_slug_key"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const caseStudies = pgTable("case_studies", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique("case_studies_slug_key"),
  categoryId: text("category_id").notNull(),
  description: text("description").notNull(),
  mainBannerImage: text("main_banner_image").notNull(),
  content: text("content").notNull(),
  customDetails: jsonb("custom_details").$type<CaseStudyDetail[]>().notNull().default([]),
  highlights: jsonb("highlights").$type<CaseStudyHighlight[]>().notNull().default([]),
  reviewText: text("review_text"),
  reviewerName: text("reviewer_name"),
  reviewerCompany: text("reviewer_company"),
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  isDraft: boolean("is_draft").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, table => [
  foreignKey({ name: "case_studies_category_id_fkey", columns: [table.categoryId], foreignColumns: [caseStudyCategories.id] }).onDelete("restrict"),
  index("case_studies_category_id_idx").on(table.categoryId),
  index("case_studies_created_at_id_idx").on(table.createdAt, table.id),
]);

export const blogCategories = pgTable("blog_categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique("blog_categories_name_key"),
  slug: text("slug").notNull().unique("blog_categories_slug_key"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const blogs = pgTable("blogs", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique("blogs_slug_key"),
  categoryId: text("category_id").notNull(),
  publishDate: date("publish_date", { mode: "string" }).notNull(),
  mainBannerImage: text("main_banner_image").notNull(),
  authorName: text("author_name").notNull(),
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description").notNull(),
  content: text("content").notNull(),
  isDraft: boolean("is_draft").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, table => [
  foreignKey({ name: "blogs_category_id_fkey", columns: [table.categoryId], foreignColumns: [blogCategories.id] }).onDelete("restrict"),
  index("blogs_category_id_idx").on(table.categoryId),
  index("blogs_created_at_id_idx").on(table.createdAt, table.id),
]);
