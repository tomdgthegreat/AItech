// Referenced from javascript_database blueprint
import { 
  sources, 
  items, 
  newsletterSubscriptions,
  type Source, 
  type InsertSource,
  type Item,
  type InsertItem,
  type ItemWithSource,
  type NewsletterSubscription,
  type InsertNewsletterSubscription
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, inArray, sql, gte } from "drizzle-orm";

export interface IStorage {
  // Sources
  getSources(): Promise<Source[]>;
  getSource(id: number): Promise<Source | undefined>;
  createSource(source: InsertSource): Promise<Source>;
  updateSourceLastSuccess(id: number): Promise<void>;

  // Items
  getItems(limit?: number, offset?: number, topic?: string, timeFilter?: string): Promise<ItemWithSource[]>;
  getItemByUrl(url: string): Promise<Item | undefined>;
  createItem(item: InsertItem): Promise<Item>;
  getTrendingItems(limit?: number): Promise<ItemWithSource[]>;
  getItemsByTopic(topic: string, limit?: number, offset?: number): Promise<ItemWithSource[]>;
  searchItems(query: string, limit?: number, offset?: number): Promise<ItemWithSource[]>;
  cleanupOldItems(daysOld: number): Promise<number>;

  // Newsletter
  subscribeNewsletter(email: InsertNewsletterSubscription): Promise<NewsletterSubscription>;
  getNewsletterSubscriptions(): Promise<NewsletterSubscription[]>;
}

export class DatabaseStorage implements IStorage {
  // Sources
  async getSources(): Promise<Source[]> {
    return await db.select().from(sources).where(eq(sources.enabled, true));
  }

  async getSource(id: number): Promise<Source | undefined> {
    const [source] = await db.select().from(sources).where(eq(sources.id, id));
    return source || undefined;
  }

  async createSource(insertSource: InsertSource): Promise<Source> {
    const [source] = await db
      .insert(sources)
      .values(insertSource)
      .returning();
    return source;
  }

  async updateSourceLastSuccess(id: number): Promise<void> {
    await db
      .update(sources)
      .set({ lastSuccessAt: new Date() })
      .where(eq(sources.id, id));
  }

  // Items
  async getItems(limit = 100, offset = 0, topic?: string, timeFilter?: string): Promise<ItemWithSource[]> {
    let query = db
      .select({
        id: items.id,
        sourceId: items.sourceId,
        urlCanonical: items.urlCanonical,
        title: items.title,
        author: items.author,
        publishedAt: items.publishedAt,
        excerpt: items.excerpt,
        fullTextHash: items.fullTextHash,
        imageUrl: items.imageUrl,
        topics: items.topics,
        score: items.score,
        hnPoints: items.hnPoints,
        phVotes: items.phVotes,
        githubStars: items.githubStars,
        summary: items.summary,
        bulletPoints: items.bulletPoints,
        raw: items.raw,
        createdAt: items.createdAt,
        sourceName: sources.name,
        sourceType: sources.type,
      })
      .from(items)
      .innerJoin(sources, eq(items.sourceId, sources.id));

    // Apply filters
    const conditions = [];
    
    if (topic && topic !== "all") {
      conditions.push(sql`${items.topics} @> ARRAY[${topic}]::text[]`);
    }

    if (timeFilter === "today") {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      conditions.push(gte(items.publishedAt, today));
    } else if (timeFilter === "week") {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      conditions.push(gte(items.publishedAt, weekAgo));
    } else if (timeFilter === "month") {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      conditions.push(gte(items.publishedAt, monthAgo));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    const result = await query
      .orderBy(desc(items.score), desc(items.publishedAt))
      .limit(limit)
      .offset(offset);

    return result as ItemWithSource[];
  }

  async getItemByUrl(url: string): Promise<Item | undefined> {
    const [item] = await db.select().from(items).where(eq(items.urlCanonical, url));
    return item || undefined;
  }

  async createItem(insertItem: InsertItem): Promise<Item> {
    const [item] = await db
      .insert(items)
      .values(insertItem)
      .onConflictDoNothing({ target: items.urlCanonical })
      .returning();
    return item;
  }

  async getTrendingItems(limit = 10): Promise<ItemWithSource[]> {
    const result = await db
      .select({
        id: items.id,
        sourceId: items.sourceId,
        urlCanonical: items.urlCanonical,
        title: items.title,
        author: items.author,
        publishedAt: items.publishedAt,
        excerpt: items.excerpt,
        fullTextHash: items.fullTextHash,
        imageUrl: items.imageUrl,
        topics: items.topics,
        score: items.score,
        hnPoints: items.hnPoints,
        phVotes: items.phVotes,
        githubStars: items.githubStars,
        summary: items.summary,
        bulletPoints: items.bulletPoints,
        raw: items.raw,
        createdAt: items.createdAt,
        sourceName: sources.name,
        sourceType: sources.type,
      })
      .from(items)
      .innerJoin(sources, eq(items.sourceId, sources.id))
      .where(
        gte(items.publishedAt, new Date(Date.now() - 7 * 24 * 60 * 60 * 1000))
      )
      .orderBy(desc(items.hnPoints), desc(items.score))
      .limit(limit);

    return result as ItemWithSource[];
  }

  async getItemsByTopic(topic: string, limit = 50, offset = 0): Promise<ItemWithSource[]> {
    const result = await db
      .select({
        id: items.id,
        sourceId: items.sourceId,
        urlCanonical: items.urlCanonical,
        title: items.title,
        author: items.author,
        publishedAt: items.publishedAt,
        excerpt: items.excerpt,
        fullTextHash: items.fullTextHash,
        imageUrl: items.imageUrl,
        topics: items.topics,
        score: items.score,
        hnPoints: items.hnPoints,
        phVotes: items.phVotes,
        githubStars: items.githubStars,
        summary: items.summary,
        bulletPoints: items.bulletPoints,
        raw: items.raw,
        createdAt: items.createdAt,
        sourceName: sources.name,
        sourceType: sources.type,
      })
      .from(items)
      .innerJoin(sources, eq(items.sourceId, sources.id))
      .where(sql`${items.topics} @> ARRAY[${topic}]::text[]`)
      .orderBy(desc(items.score), desc(items.publishedAt))
      .limit(limit)
      .offset(offset);

    return result as ItemWithSource[];
  }

  async searchItems(query: string, limit = 30, offset = 0): Promise<ItemWithSource[]> {
    // Convert query to tsquery format
    const tsQuery = query.trim().split(/\s+/).join(' & ');
    
    const result = await db
      .select({
        id: items.id,
        sourceId: items.sourceId,
        urlCanonical: items.urlCanonical,
        title: items.title,
        author: items.author,
        publishedAt: items.publishedAt,
        excerpt: items.excerpt,
        fullTextHash: items.fullTextHash,
        imageUrl: items.imageUrl,
        topics: items.topics,
        score: items.score,
        hnPoints: items.hnPoints,
        phVotes: items.phVotes,
        githubStars: items.githubStars,
        summary: items.summary,
        bulletPoints: items.bulletPoints,
        raw: items.raw,
        createdAt: items.createdAt,
        sourceName: sources.name,
        sourceType: sources.type,
      })
      .from(items)
      .innerJoin(sources, eq(items.sourceId, sources.id))
      .where(sql`search_vector @@ to_tsquery('english', ${tsQuery})`)
      .orderBy(sql`ts_rank(search_vector, to_tsquery('english', ${tsQuery})) DESC`, desc(items.publishedAt))
      .limit(limit)
      .offset(offset);

    return result as ItemWithSource[];
  }

  async cleanupOldItems(daysOld: number): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await db
      .delete(items)
      .where(gte(cutoffDate, items.publishedAt));

    return 0; // Would need to track affected rows
  }

  // Newsletter
  async subscribeNewsletter(insertSubscription: InsertNewsletterSubscription): Promise<NewsletterSubscription> {
    const [subscription] = await db
      .insert(newsletterSubscriptions)
      .values(insertSubscription)
      .onConflictDoNothing({ target: newsletterSubscriptions.email })
      .returning();
    return subscription;
  }

  async getNewsletterSubscriptions(): Promise<NewsletterSubscription[]> {
    return await db
      .select()
      .from(newsletterSubscriptions)
      .where(eq(newsletterSubscriptions.active, true));
  }
}

export const storage = new DatabaseStorage();
