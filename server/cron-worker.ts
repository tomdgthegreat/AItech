import cron from "node-cron";
import { spawn } from "child_process";
import path from "path";
import { setupSummarizationCron } from "./cron-summarizer";
import { setupDigestCron } from "./cron-digest";

function runIngestion() {
  return new Promise((resolve, reject) => {
    console.log(`[${new Date().toISOString()}] Running ingestion worker...`);
    
    const pythonPath = "python3";
    const workerPath = path.join(process.cwd(), "ingestion", "worker.py");
    
    const worker = spawn(pythonPath, [workerPath], {
      env: process.env,
      stdio: "inherit",
    });
    
    worker.on("close", (code) => {
      if (code === 0) {
        console.log(`[${new Date().toISOString()}] Ingestion completed successfully`);
        resolve(true);
      } else {
        console.error(`[${new Date().toISOString()}] Ingestion failed with code ${code}`);
        reject(new Error(`Worker exited with code ${code}`));
      }
    });
    
    worker.on("error", (error) => {
      console.error(`[${new Date().toISOString()}] Worker error:`, error);
      reject(error);
    });
  });
}

// Clean up old items (older than 30 days)
async function cleanupOldItems() {
  try {
    console.log(`[${new Date().toISOString()}] Running cleanup...`);
    const { storage } = await import("./storage");
    await storage.cleanupOldItems(30);
    console.log(`[${new Date().toISOString()}] Cleanup completed`);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Cleanup error:`, error);
  }
}

export function startCronJobs() {
  console.log("Starting automated ingestion cron jobs...");
  
  // Run ingestion every 2 hours
  cron.schedule("0 */2 * * *", async () => {
    try {
      await runIngestion();
    } catch (error) {
      console.error("Cron ingestion error:", error);
    }
  });
  
  // Run cleanup daily at 3 AM
  cron.schedule("0 3 * * *", async () => {
    try {
      await cleanupOldItems();
    } catch (error) {
      console.error("Cron cleanup error:", error);
    }
  });
  
  // Setup AI summarization cron
  setupSummarizationCron();
  
  // Setup email digest cron
  setupDigestCron();
  
  console.log("✓ Cron jobs scheduled:");
  console.log("  - Ingestion: Every 2 hours");
  console.log("  - Cleanup: Daily at 3 AM");
  console.log("  - Summarization: Hourly");
  console.log("  - Email Digest: Daily at 7 AM");
  
  // Run initial ingestion immediately
  console.log("\nRunning initial ingestion...");
  runIngestion().catch((error) => {
    console.error("Initial ingestion error:", error);
  });
}
