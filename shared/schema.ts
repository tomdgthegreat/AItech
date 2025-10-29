import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, timestamp, real, jsonb, integer, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Sources table - RSS feeds, APIs, and scraping sources
export const sources = pgTable("sources", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'rss' | 'api' | 'scrape'
  url: text("url").notNull(),
  enabled: boolean("enabled").notNull().default(true),
  authority: real("authority").notNull().default(0.5), // 0-1 for ranking algorithm
  lastSuccessAt: timestamp("last_success_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Items table - News articles and content
export const items = pgTable("items", {
  id: serial("id").primaryKey(),
  sourceId: integer("source_id").notNull().references(() => sources.id),
  urlCanonical: text("url_canonical").notNull().unique(),
  title: text("title").notNull(),
  author: text("author"),
  publishedAt: timestamp("published_at").notNull(),
  excerpt: text("excerpt"),
  fullTextHash: text("full_text_hash").notNull(),
  imageUrl: text("image_url"),
  topics: text("topics").array().notNull().default(sql`ARRAY[]::text[]`),
  score: real("score").notNull().default(0),
  hnPoints: integer("hn_points"),
  phVotes: integer("ph_votes"),
  githubStars: integer("github_stars"),
  summary: text("summary"),
  bulletPoints: text("bullet_points").array(),
  raw: jsonb("raw"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Newsletter subscriptions table
export const newsletterSubscriptions = pgTable("newsletter_subscriptions", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  subscribedAt: timestamp("subscribed_at").defaultNow().notNull(),
  active: boolean("active").notNull().default(true),
});

// Insert schemas
export const insertSourceSchema = createInsertSchema(sources).omit({
  id: true,
  createdAt: true,
  lastSuccessAt: true,
});

export const insertItemSchema = createInsertSchema(items).omit({
  id: true,
  createdAt: true,
});

export const insertNewsletterSubscriptionSchema = createInsertSchema(newsletterSubscriptions).omit({
  id: true,
  subscribedAt: true,
  active: true,
});

// Types
export type Source = typeof sources.$inferSelect;
export type InsertSource = z.infer<typeof insertSourceSchema>;

export type Item = typeof items.$inferSelect;
export type InsertItem = z.infer<typeof insertItemSchema>;

export type NewsletterSubscription = typeof newsletterSubscriptions.$inferSelect;
export type InsertNewsletterSubscription = z.infer<typeof insertNewsletterSubscriptionSchema>;

// Enhanced Item with source info for frontend
export type ItemWithSource = Item & {
  sourceName: string;
  sourceType: string;
};
