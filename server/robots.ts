import type { Express } from "express";

export function setupRobotsRoute(app: Express) {
  app.get("/robots.txt", (req, res) => {
    const baseUrl = `${req.protocol}://${req.get("host")}`;
    
    const robotsTxt = `# Tech Intel Daily - Tech & AI Monthly Newsletter
User-agent: *
Allow: /
Disallow: /api/

# Sitemap
Sitemap: ${baseUrl}/sitemap.xml`;

    res.header("Content-Type", "text/plain");
    res.send(robotsTxt);
  });
}
