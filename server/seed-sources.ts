import { db } from "./db";
import { sources } from "@shared/schema";

const initialSources = [
  // AI Official Blogs
  { name: "OpenAI Blog", type: "rss", url: "https://openai.com/blog/rss.xml", authority: 0.9 },
  { name: "DeepMind", type: "rss", url: "https://deepmind.google/discover/blog/feed.xml", authority: 0.9 },
  { name: "Google AI Blog", type: "rss", url: "https://blog.research.google/feeds/posts/default", authority: 0.9 },
  { name: "Meta AI", type: "rss", url: "https://ai.meta.com/blog/rss/", authority: 0.9 },
  { name: "Anthropic", type: "rss", url: "https://www.anthropic.com/news/rss.xml", authority: 0.85 },
  { name: "Hugging Face", type: "rss", url: "https://huggingface.co/blog/feed.xml", authority: 0.8 },
  { name: "NVIDIA Blog", type: "rss", url: "https://blogs.nvidia.com/feed/", authority: 0.8 },
  { name: "Microsoft Research", type: "rss", url: "https://www.microsoft.com/en-us/research/feed/", authority: 0.85 },
  { name: "Stability AI", type: "rss", url: "https://stability.ai/news/rss.xml", authority: 0.75 },
  
  // Tech Media
  { name: "TechCrunch AI", type: "rss", url: "https://techcrunch.com/category/artificial-intelligence/feed/", authority: 0.7 },
  { name: "The Verge", type: "rss", url: "https://www.theverge.com/rss/index.xml", authority: 0.7 },
  { name: "Ars Technica", type: "rss", url: "https://feeds.arstechnica.com/arstechnica/technology-lab", authority: 0.7 },
  { name: "Wired AI", type: "rss", url: "https://www.wired.com/feed/tag/ai/latest/rss", authority: 0.7 },
  { name: "MIT Technology Review", type: "rss", url: "https://www.technologyreview.com/feed/", authority: 0.75 },
  
  // Community & APIs
  { name: "Hacker News", type: "api", url: "https://hn.algolia.com/api/v1/search", authority: 0.75 },
  { name: "arXiv CS.AI", type: "api", url: "http://export.arxiv.org/api/query", authority: 0.85 },
  
  // Reddit
  { name: "r/MachineLearning", type: "rss", url: "https://www.reddit.com/r/MachineLearning/.rss", authority: 0.65 },
  { name: "r/LocalLLaMA", type: "rss", url: "https://www.reddit.com/r/LocalLLaMA/.rss", authority: 0.6 },
  { name: "r/ArtificialIntelligence", type: "rss", url: "https://www.reddit.com/r/artificial/.rss", authority: 0.6 },
];

async function seedSources() {
  console.log("Seeding initial sources...");
  
  try {
    for (const source of initialSources) {
      await db
        .insert(sources)
        .values({
          name: source.name,
          type: source.type as "rss" | "api" | "scrape",
          url: source.url,
          enabled: true,
          authority: source.authority,
        })
        .onConflictDoNothing();
      
      console.log(`✓ Added source: ${source.name}`);
    }
    
    console.log(`\n✅ Successfully seeded ${initialSources.length} sources`);
  } catch (error) {
    console.error("Error seeding sources:", error);
    throw error;
  } finally {
    process.exit(0);
  }
}

seedSources();
