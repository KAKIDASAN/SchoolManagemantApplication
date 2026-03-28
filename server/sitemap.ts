import { getDb } from "./db";
import { courses } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import type { Request, Response } from "express";

/**
 * Dynamic sitemap.xml generator.
 * Serves XML sitemap with all public pages + dynamic course pages.
 */
export async function sitemapHandler(_req: Request, res: Response) {
  const baseUrl = "https://hitechacademy.org";

  // Static pages
  const staticPages = [
    { loc: "/", priority: "1.0", changefreq: "weekly" },
    { loc: "/about", priority: "0.8", changefreq: "monthly" },
    { loc: "/courses", priority: "0.9", changefreq: "weekly" },
    { loc: "/gallery", priority: "0.6", changefreq: "monthly" },
    { loc: "/contact", priority: "0.7", changefreq: "monthly" },
  ];

  // Dynamic course pages
  let coursePages: { loc: string; priority: string; changefreq: string }[] = [];
  try {
    const db = await getDb();
    if (db) {
      const allCourses = await db
        .select({ slug: courses.slug })
        .from(courses)
        .where(eq(courses.isActive, 1));
      coursePages = allCourses.map((c) => ({
        loc: `/courses/${c.slug}`,
        priority: "0.7",
        changefreq: "weekly",
      }));
    }
  } catch (e) {
    console.warn("[Sitemap] Failed to fetch courses:", e);
  }

  const allPages = [...staticPages, ...coursePages];
  const now = new Date().toISOString().split("T")[0];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPages
  .map(
    (p) => `  <url>
    <loc>${baseUrl}${p.loc}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  res.setHeader("Content-Type", "application/xml");
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.send(xml);
}
