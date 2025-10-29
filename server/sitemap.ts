import type { Express } from "express";
import { storage } from "./storage";

export function setupSitemapRoutes(app: Express) {
  // Dynamic sitemap.xml
  app.get("/sitemap.xml", async (req, res) => {
    try {
      const baseUrl = `${req.protocol}://${req.get("host")}`;
      const items = await storage.getItems(1000);
      
      const urls = [
        // Static pages
        { loc: baseUrl, lastmod: new Date().toISOString(), priority: "1.0", changefreq: "hourly" },
        { loc: `${baseUrl}/topic/ai`, lastmod: new Date().toISOString(), priority: "0.9", changefreq: "hourly" },
        { loc: `${baseUrl}/topic/llms`, lastmod: new Date().toISOString(), priority: "0.9", changefreq: "hourly" },
        { loc: `${baseUrl}/topic/research`, lastmod: new Date().toISOString(), priority: "0.8", changefreq: "daily" },
        { loc: `${baseUrl}/topic/hardware`, lastmod: new Date().toISOString(), priority: "0.8", changefreq: "daily" },
        { loc: `${baseUrl}/topic/startups`, lastmod: new Date().toISOString(), priority: "0.8", changefreq: "daily" },
        { loc: `${baseUrl}/topic/policy`, lastmod: new Date().toISOString(), priority: "0.7", changefreq: "daily" },
        { loc: `${baseUrl}/topic/robotics`, lastmod: new Date().toISOString(), priority: "0.7", changefreq: "daily" },
        { loc: `${baseUrl}/topic/chips`, lastmod: new Date().toISOString(), priority: "0.7", changefreq: "daily" },
      ];
      
      // Add all article URLs
      for (const item of items) {
        // Calculate priority based on recency (newer articles = higher priority)
        const ageInDays = (Date.now() - new Date(item.publishedAt).getTime()) / (1000 * 60 * 60 * 24);
        let priority = "0.8";
        if (ageInDays < 1) {
          priority = "0.9"; // Very recent
        } else if (ageInDays < 7) {
          priority = "0.8"; // This week
        } else if (ageInDays < 30) {
          priority = "0.7"; // This month
        } else {
          priority = "0.6"; // Older
        }
        
        urls.push({
          loc: escapeXml(item.urlCanonical),
          lastmod: new Date(item.publishedAt).toISOString(),
          priority,
          changefreq: "weekly",
        });
      }
      
      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (url) => `  <url>
    <loc>${url.loc}</loc>
    <lastmod>${url.lastmod}</lastmod>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

      res.header("Content-Type", "application/xml");
      res.send(xml);
    } catch (error) {
      console.error("Error generating sitemap:", error);
      res.status(500).send("Error generating sitemap");
    }
  });

  // RSS feed
  app.get("/rss", async (req, res) => {
    try {
      const baseUrl = `${req.protocol}://${req.get("host")}`;
      const items = await storage.getItems(50);
      
      const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Tech Intel Daily - Tech & AI News</title>
    <link>${baseUrl}</link>
    <description>Freshest tech and AI news from 20+ trusted sources, monthly curated digest</description>
    <atom:link href="${baseUrl}/rss" rel="self" type="application/rss+xml"/>
${items
  .map(
    (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.urlCanonical)}</link>
      <description>${escapeXml(item.excerpt || "")}</description>
      <pubDate>${new Date(item.publishedAt).toUTCString()}</pubDate>
      <guid>${escapeXml(item.urlCanonical)}</guid>
      <source url="${baseUrl}">${escapeXml(item.sourceName)}</source>
    </item>`
  )
  .join("\n")}
  </channel>
</rss>`;

      res.header("Content-Type", "application/rss+xml");
      res.send(rss);
    } catch (error) {
      console.error("Error generating RSS feed:", error);
      res.status(500).send("Error generating RSS feed");
    }
  });
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
