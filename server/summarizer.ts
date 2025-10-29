import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface SummaryResult {
  summary: string;
  bulletPoints: string[];
}

export async function generateSummary(
  title: string,
  excerpt: string,
  fullText?: string
): Promise<SummaryResult> {
  try {
    const content = fullText || excerpt || title;
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a tech news summarization expert. Your job is to create concise, clear summaries of technical articles and extract key takeaways. Focus on making complex topics accessible while preserving technical accuracy.`,
        },
        {
          role: "user",
          content: `Please analyze this tech article and provide:

1. A concise 2-3 sentence summary (max 200 characters)
2. 3-5 key bullet points highlighting the main takeaways

Article Title: ${title}

Article Content:
${content.slice(0, 3000)}

Format your response as JSON:
{
  "summary": "Your concise summary here",
  "bulletPoints": ["Point 1", "Point 2", "Point 3"]
}`,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
      max_tokens: 500,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      summary: result.summary || excerpt?.slice(0, 200) || "",
      bulletPoints: result.bulletPoints || [],
    };
  } catch (error) {
    console.error("Error generating summary:", error);
    // Fallback to excerpt if API fails
    return {
      summary: excerpt?.slice(0, 200) || "",
      bulletPoints: [],
    };
  }
}

export async function summarizeArticle(articleId: number, title: string, excerpt: string): Promise<SummaryResult | null> {
  try {
    return await generateSummary(title, excerpt);
  } catch (error) {
    console.error(`Error summarizing article ${articleId}:`, error);
    return null;
  }
}
