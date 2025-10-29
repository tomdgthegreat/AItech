import cron from "node-cron";
import { storage } from "./storage";
import { generateDigest, generateDigestHTML, sendDigestEmail } from "./digest";

/**
 * Setup cron job to send daily email digest
 */
export function setupDigestCron() {
  // Run daily at 7 AM
  cron.schedule("0 7 * * *", async () => {
    console.log("[Digest] Generating daily digest...");
    
    try {
      // Generate digest with top 10 stories
      const digest = await generateDigest(10);
      
      // Get all active newsletter subscribers
      const subscribers = await storage.getNewsletterSubscriptions();
      
      console.log(`[Digest] Sending to ${subscribers.length} subscribers`);
      
      // Send to each subscriber
      for (const subscriber of subscribers) {
        try {
          await sendDigestEmail(subscriber.email, digest);
        } catch (error) {
          console.error(`[Digest] Failed to send to ${subscriber.email}:`, error);
        }
      }
      
      console.log("[Digest] Daily digest sent successfully");
    } catch (error) {
      console.error("[Digest] Failed to generate/send digest:", error);
    }
  });

  console.log("✓ Daily digest cron scheduled: Every day at 7 AM");
}
