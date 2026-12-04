import nextEnv from "@next/env";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";
import sharp from "sharp";
import sanitizeHtml from "sanitize-html";

nextEnv.loadEnvConfig(process.cwd());

const source = JSON.parse(await readFile(new URL("./data/case-studies.json", import.meta.url), "utf8"));
const slugify = value => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const client = new pg.Client({ connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL, connectionTimeoutMillis: 10000 });

async function banner(image) {
  for (const [edge, quality] of [[1920, 84], [1920, 72], [1600, 72], [1280, 68], [1024, 64], [800, 60], [640, 56], [400, 50]]) {
    const buffer = await sharp(path.join(process.cwd(), "public", image), { limitInputPixels: 40_000_000 }).rotate().resize({ width: edge, height: edge, fit: "inside", withoutEnlargement: true }).webp({ quality, effort: 4 }).toBuffer();
    if (buffer.length <= 300000) return `data:image/webp;base64,${buffer.toString("base64")}`;
  }
  throw new Error("IMAGE_TOO_LARGE");
}

try {
  const images = new Map();
  for (const study of source) if (!images.has(study.image)) images.set(study.image, await banner(study.image));
  await client.connect();
  await client.query("BEGIN");
  let inserted = 0;
  const baseTime = Date.now();
  for (const [index, study] of source.entries()) {
    const categorySlug = slugify(study.category);
    await client.query("INSERT INTO case_study_categories (id, name, slug) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING", [randomUUID(), study.category, categorySlug]);
    const category = await client.query("SELECT id FROM case_study_categories WHERE slug = $1", [categorySlug]);
    if (!category.rows[0]) throw new Error("CATEGORY_NOT_FOUND");
    const content = sanitizeHtml(study.content, { allowedTags: ["h2", "h3", "h4", "p", "strong", "em", "ul", "ol", "li", "blockquote", "br"], allowedAttributes: {} });
    const result = await client.query(`INSERT INTO case_studies
      (id, title, slug, category_id, description, main_banner_image, content, custom_details, meta_title, meta_description, is_draft, created_at, updated_at)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,false,$11,$11) ON CONFLICT (slug) DO NOTHING`,
    [randomUUID(), study.title, study.slug, category.rows[0].id, study.description, images.get(study.image), content, JSON.stringify(study.customDetails), study.metaTitle, study.metaDescription, new Date(baseTime - index * 1000)]);
    inserted += result.rowCount;
  }
  await client.query("COMMIT");
  console.log(`Case studies migrated: ${inserted} inserted, ${source.length - inserted} already present. Existing records were preserved.`);
} catch (error) {
  await client.query("ROLLBACK").catch(() => {});
  console.error("Case study migration failed:", error.code || "MIGRATION_FAILED");
  process.exitCode = 1;
} finally {
  await client.end();
}
