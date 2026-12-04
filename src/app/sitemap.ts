import { MetadataRoute } from "next";
import { getPublishedCaseStudyLinks } from "@/lib/db/public-case-studies";
import { getPublishedBlogLinks } from "@/lib/db/public-blogs";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://avolvelabs.com";
  const [articles, studies] = await Promise.all([getPublishedBlogLinks(), getPublishedCaseStudyLinks()]);

  return [
    { url: `${baseUrl}/blogs`, changeFrequency: "weekly", priority: 0.7 },
    ...articles.map(article => ({ url: `${baseUrl}/blogs/${article.slug}`, lastModified: article.updatedAt, changeFrequency: "monthly" as const, priority: 0.6 })),
    {
      url: `${baseUrl}/`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/case-studies`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...studies.map(study => ({ url: `${baseUrl}/case-studies/${study.slug}`, lastModified: study.updatedAt, changeFrequency: "monthly" as const, priority: 0.7 })),
    {
      url: `${baseUrl}/services/crm-strategy-implementation`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/services/managed-services`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/services/value-added-services`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/career`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];
}
