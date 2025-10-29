import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertNewsletterSubscriptionSchema } from "@shared/schema";
import { setupSitemapRoutes } from "./sitemap";
import { setupRobotsRoute } from "./robots";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup SEO routes (sitemap, RSS, robots.txt)
  setupSitemapRoutes(app);
  setupRobotsRoute(app);
  // Get all items with optional filters
  app.get("/api/items", async (req, res) => {
    try {
      const topic = req.query.topic as string | undefined;
      const timeFilter = req.query.filter as string | undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 30;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;

      const items = await storage.getItems(limit, offset, topic, timeFilter);
      res.json(items);
    } catch (error) {
      console.error("Error fetching items:", error);
      res.status(500).json({ error: "Failed to fetch items" });
    }
  });

  // Get trending items
  app.get("/api/items/trending", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const items = await storage.getTrendingItems(limit);
      res.json(items);
    } catch (error) {
      console.error("Error fetching trending items:", error);
      res.status(500).json({ error: "Failed to fetch trending items" });
    }
  });

  // Get items by topic
  app.get("/api/topics/:topic", async (req, res) => {
    try {
      const { topic } = req.params;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 30;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      const items = await storage.getItemsByTopic(topic, limit, offset);
      res.json(items);
    } catch (error) {
      console.error("Error fetching topic items:", error);
      res.status(500).json({ error: "Failed to fetch topic items" });
    }
  });

  // Full-text search
  app.get("/api/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query || query.trim().length < 2) {
        return res.status(400).json({ error: "Query must be at least 2 characters" });
      }
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 30;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;
      const items = await storage.searchItems(query, limit, offset);
      res.json(items);
    } catch (error) {
      console.error("Error searching items:", error);
      res.status(500).json({ error: "Failed to search items" });
    }
  });

  // Get all sources
  app.get("/api/sources", async (req, res) => {
    try {
      const sources = await storage.getSources();
      res.json(sources);
    } catch (error) {
      console.error("Error fetching sources:", error);
      res.status(500).json({ error: "Failed to fetch sources" });
    }
  });

  // Subscribe to newsletter
  app.post("/api/newsletter/subscribe", async (req, res) => {
    try {
      const validated = insertNewsletterSubscriptionSchema.parse(req.body);
      const subscription = await storage.subscribeNewsletter(validated);
      res.json({ success: true, subscription });
    } catch (error) {
      console.error("Error subscribing to newsletter:", error);
      res.status(400).json({ error: "Failed to subscribe" });
    }
  });

  // Preview email digest (HTML)
  app.get("/api/digest/preview", async (req, res) => {
    try {
      const { generateDigest, generateDigestHTML } = await import("./digest");
      const digest = await generateDigest(10);
      const html = generateDigestHTML(digest);
      res.setHeader("Content-Type", "text/html");
      res.send(html);
    } catch (error) {
      console.error("Error generating digest preview:", error);
      res.status(500).json({ error: "Failed to generate digest" });
    }
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Serve ads.txt for Google AdSense
  app.get("/ads.txt", (req, res) => {
    const adsTxt = `google.com, pub-7040732287070032, DIRECT, f08c47fec0942fa0`;
    res.header("Content-Type", "text/plain");
    res.send(adsTxt);
  });

  const httpServer = createServer(app);

  return httpServer;
}
