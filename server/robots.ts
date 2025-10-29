import type { Express } from "express";

export function setupRobotsRoute(app: Express) {
  app.get("/robots.txt", (req, res) => {
    const baseUrl = `${req.protocol}://${req.get("host")}`;
    
    const robotsTxt = `# Tech Intel Daily - Tech & AI Monthly Newsletter
# Optimized for search engines and AI crawlers

User-agent: *
Allow: /
Disallow: /api/
Crawl-delay: 1

# AI Crawlers - Google AI (Gemini, Bard)
User-agent: Google-Extended
Allow: /
Crawl-delay: 1

# OpenAI GPTBot
User-agent: GPTBot
Allow: /
Crawl-delay: 1

# Anthropic Claude
User-agent: anthropic-ai
Allow: /
Crawl-delay: 1

# Common AI/LLM Crawlers
User-agent: CCBot
User-agent: ChatGPT-User
User-agent: cohere-ai
User-agent: PerplexityBot
Allow: /
Crawl-delay: 1

# Google Specific
User-agent: Googlebot
User-agent: Googlebot-News
User-agent: Googlebot-Image
Allow: /
Crawl-delay: 0.5

# Bing
User-agent: Bingbot
Allow: /
Crawl-delay: 1

# Sitemap
Sitemap: ${baseUrl}/sitemap.xml`;

    res.header("Content-Type", "text/plain");
    res.send(robotsTxt);
  });
}
