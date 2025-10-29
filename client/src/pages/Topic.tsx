import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Header } from "@/components/Header";
import { FilterBar } from "@/components/FilterBar";
import { ArticleCard } from "@/components/ArticleCard";
import { Sidebar } from "@/components/Sidebar";
import { Footer } from "@/components/Footer";
import { SkeletonCard } from "@/components/SkeletonCard";
import { EmptyState } from "@/components/EmptyState";
import { SEO, StructuredData } from "@/components/SEO";
import { useToast } from "@/hooks/use-toast";
import { ChevronRight } from "lucide-react";
import { Link } from "wouter";
import type { ItemWithSource } from "@shared/schema";

const topicInfo: Record<string, { title: string; description: string }> = {
  ai: {
    title: "Artificial Intelligence",
    description: "Latest news and developments in AI, from breakthrough research to practical applications across industries.",
  },
  llms: {
    title: "Large Language Models",
    description: "Updates on GPT, Claude, Gemini, and other LLMs, including new releases, capabilities, and use cases.",
  },
  research: {
    title: "Research Papers",
    description: "Recent publications from arXiv, academic institutions, and research labs advancing the field of AI and ML.",
  },
  hardware: {
    title: "Hardware & Chips",
    description: "News about GPUs, TPUs, NPUs, and specialized AI hardware from NVIDIA, AMD, Intel, and emerging players.",
  },
  policy: {
    title: "AI Policy & Regulation",
    description: "Government regulations, ethical guidelines, and policy discussions shaping the future of AI development.",
  },
  startups: {
    title: "AI Startups",
    description: "Funding rounds, product launches, and company news from the AI startup ecosystem.",
  },
  robotics: {
    title: "Robotics",
    description: "Advances in robotics, autonomous systems, and embodied AI applications.",
  },
  chips: {
    title: "Chip Design & Manufacturing",
    description: "Semiconductor news, chip architecture innovations, and manufacturing developments.",
  },
};

export default function Topic() {
  const [, params] = useRoute("/topic/:topic");
  const topic = params?.topic || "ai";
  const [activeFilter, setActiveFilter] = useState("all");
  const { toast } = useToast();

  const info = topicInfo[topic] || topicInfo.ai;

  // Fetch topic items
  const { data: items = [], isLoading } = useQuery<ItemWithSource[]>({
    queryKey: ["/api/items", topic, activeFilter],
  });

  // Fetch trending items for sidebar
  const { data: trendingItems = [] } = useQuery<ItemWithSource[]>({
    queryKey: ["/api/items/trending"],
  });

  const handleNewsletterSubmit = async (email: string) => {
    try {
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        throw new Error("Failed to subscribe");
      }

      toast({
        title: "Success!",
        description: "You've been subscribed to our daily AI digest.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to subscribe. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <SEO
        title={info.title}
        description={info.description}
        tags={[topic, "AI", "Technology", "Tech News"]}
      />
      <StructuredData
        type="WebSite"
        data={{
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: typeof window !== "undefined" ? window.location.origin : "https://techinteldaily.com"
            },
            {
              "@type": "ListItem",
              position: 2,
              name: info.title,
              item: typeof window !== "undefined" ? window.location.href : `https://techinteldaily.com/topic/${topic}`
            }
          ]
        }}
      />

      <div className="min-h-screen bg-background">
        <Header
          activeTopic={topic}
          onTopicChange={(newTopic) => {
            window.location.href = newTopic === "all" ? "/" : `/topic/${newTopic}`;
          }}
          onNewsletterClick={() => {
            document.getElementById("newsletter-sidebar")?.scrollIntoView({ behavior: "smooth" });
          }}
        />
        <FilterBar activeFilter={activeFilter} onFilterChange={setActiveFilter} />

        <main className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
            <Link
              href="/"
              data-testid="link-breadcrumb-home"
              className="hover:text-foreground transition-colors"
            >
              Home
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground font-medium">{info.title}</span>
          </nav>

          {/* Topic Header */}
          <div className="mb-8 p-6 bg-card rounded-xl border">
            <h1 className="text-3xl font-bold mb-2">{info.title}</h1>
            <p className="text-muted-foreground">{info.description}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {isLoading ? (
                <>
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </>
              ) : items.length === 0 ? (
                <EmptyState
                  title={`No ${info.title.toLowerCase()} stories found`}
                  message="Check back soon for the latest updates"
                />
              ) : (
                items.map((item) => (
                  <ArticleCard key={item.id} item={item} variant="standard" />
                ))
              )}
            </div>

            {/* Sidebar */}
            <div id="newsletter-sidebar">
              <Sidebar
                trendingItems={trendingItems}
                onNewsletterSubmit={handleNewsletterSubmit}
              />
            </div>
          </div>
        </main>

        <Footer onNewsletterSubmit={handleNewsletterSubmit} />
      </div>
    </>
  );
}
