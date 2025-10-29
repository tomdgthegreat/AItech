import { storage } from "./storage";
import type { ItemWithSource } from "@shared/schema";

export interface DigestData {
  items: ItemWithSource[];
  period: string;
  generatedAt: Date;
}

/**
 * Generate email digest with top stories
 */
export async function generateDigest(limit = 10): Promise<DigestData> {
  // Get trending items from the last 24 hours
  const items = await storage.getTrendingItems(limit);

  const period = "Daily";
  const generatedAt = new Date();

  return {
    items,
    period,
    generatedAt,
  };
}

/**
 * Generate HTML email template for digest
 */
export function generateDigestHTML(data: DigestData): string {
  const { items, period, generatedAt } = data;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Tech Intel Daily - ${period} Digest</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f5f5f5; margin: 0; padding: 20px; }
    .container { max-width: 600px; margin: 0 auto; background-color: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px 20px; text-align: center; }
    .header h1 { margin: 0; font-size: 28px; font-weight: bold; }
    .header p { margin: 10px 0 0; opacity: 0.9; font-size: 14px; }
    .content { padding: 20px; }
    .article { padding: 20px; border-bottom: 1px solid #e5e7eb; }
    .article:last-child { border-bottom: none; }
    .article-title { font-size: 18px; font-weight: 600; color: #111827; margin: 0 0 8px; line-height: 1.4; }
    .article-title a { color: #111827; text-decoration: none; }
    .article-title a:hover { color: #667eea; }
    .article-meta { font-size: 13px; color: #6b7280; margin-bottom: 10px; }
    .article-summary { font-size: 14px; color: #374151; line-height: 1.6; margin: 0; }
    .badge { display: inline-block; background: #f3f4f6; color: #374151; padding: 4px 10px; border-radius: 12px; font-size: 11px; font-weight: 500; text-transform: uppercase; margin-right: 6px; }
    .cta { text-align: center; padding: 30px 20px; background: #f9fafb; }
    .cta-button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; border-radius: 6px; text-decoration: none; font-weight: 600; }
    .footer { text-align: center; padding: 20px; color: #9ca3af; font-size: 12px; }
    .footer a { color: #667eea; text-decoration: none; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Tech Intel Daily</h1>
      <p>Your ${period} AI & Tech News Digest</p>
    </div>
    <div class="content">
      ${items
        .map(
          (item, index) => `
        <div class="article">
          <h2 class="article-title">
            <a href="${item.urlCanonical}" target="_blank">${index + 1}. ${item.title}</a>
          </h2>
          <div class="article-meta">
            <strong>${item.sourceName}</strong> • ${new Date(item.publishedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            ${item.hnPoints ? `• <span style="color: #ff6600;">▲ ${item.hnPoints} HN points</span>` : ""}
          </div>
          ${
            item.summary
              ? `<p class="article-summary">${item.summary}</p>`
              : item.excerpt
              ? `<p class="article-summary">${item.excerpt.substring(0, 200)}...</p>`
              : ""
          }
          ${item.topics
            .slice(0, 3)
            .map((topic) => `<span class="badge">${topic}</span>`)
            .join("")}
        </div>
      `
        )
        .join("")}
    </div>
    <div class="cta">
      <a href="https://techinteldaily.com" class="cta-button" target="_blank">Read More on Tech Intel Daily</a>
    </div>
    <div class="footer">
      <p>© ${generatedAt.getFullYear()} Tech Intel Daily. All rights reserved.</p>
      <p><a href="https://techinteldaily.com/unsubscribe">Unsubscribe</a></p>
    </div>
  </div>
</body>
</html>
  `.trim();
}

/**
 * Send digest email using Resend (requires integration setup)
 * 
 * To enable email sending:
 * 1. Set up Resend integration in Replit
 * 2. Uncomment the Resend code below
 * 3. Remove this stub implementation
 */
export async function sendDigestEmail(to: string, data: DigestData): Promise<boolean> {
  // Stub implementation - email sending not yet configured
  // Once Resend is set up, replace this with actual send logic
  console.log(`[Digest] Would send email to ${to}`);
  console.log(`[Digest] Subject: Tech Intel Daily - ${data.period} Digest`);
  console.log(`[Digest] Articles: ${data.items.length}`);
  
  // Uncomment when Resend is configured:
  // const html = generateDigestHTML(data);
  // await resend.emails.send({
  //   from: 'Tech Intel Daily <digest@techinteldaily.com>',
  //   to,
  //   subject: `Tech Intel Daily - ${data.period} Digest`,
  //   html,
  // });
  
  return true;
}
