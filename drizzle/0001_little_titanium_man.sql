CREATE TABLE "case_studies" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"category_id" text NOT NULL,
	"description" text NOT NULL,
	"main_banner_image" text NOT NULL,
	"content" text NOT NULL,
	"custom_details" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"meta_title" text,
	"meta_description" text,
	"is_draft" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "case_studies_slug_key" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "case_study_categories" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "case_study_categories_name_key" UNIQUE("name"),
	CONSTRAINT "case_study_categories_slug_key" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "case_studies" ADD CONSTRAINT "case_studies_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "public"."case_study_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "case_studies_category_id_idx" ON "case_studies" USING btree ("category_id");--> statement-breakpoint
CREATE INDEX "case_studies_created_at_id_idx" ON "case_studies" USING btree ("created_at","id");