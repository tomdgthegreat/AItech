import cron from "node-cron";
import { storage } from "./storage";
import { summarizeArticle } from "./summarizer";
import { db } from "./db";
import { items } from "@shared/schema";
import { eq, isNull } from "drizzle-orm";

export function setupSummarizationCron() {
  // Check if OpenAI API key is configured
  if (!process.env.OPENAI_API_KEY) {
    console.log("⚠ Summarization cron skipped: OPENAI_API_KEY not configured");
    return;
  }

  // Run every hour to summarize articles without summaries
  cron.schedule("0 * * * *", async () => {
    console.log(`[${new Date().toISOString()}] Running article summarization...`);
    
    try {
      // Get articles without summaries (limit to 10 per run to avoid API costs)
      const unsummarizedItems = await db
        .select()
        .from(items)
        .where(isNull(items.summary))
        .limit(10);

      console.log(`Found ${unsummarizedItems.length} articles to summarize`);

      for (const item of unsummarizedItems) {
        try {
          const result = await summarizeArticle(
            item.id,
            item.title,
            item.excerpt || ""
          );

          if (result) {
            await db
              .update(items)
              .set({
                summary: result.summary,
                bulletPoints: result.bulletPoints,
              })
              .where(eq(items.id, item.id));

            console.log(`✓ Summarized article ${item.id}: ${item.title.slice(0, 50)}...`);
          }
        } catch (error) {
          console.error(`Error summarizing article ${item.id}:`, error);
        }
      }

      console.log(`[${new Date().toISOString()}] Summarization complete`);
    } catch (error) {
      console.error("Error in summarization cron job:", error);
    }
  });

  console.log("✓ Summarization cron scheduled: Hourly");
}
