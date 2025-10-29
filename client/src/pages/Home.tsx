import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { FilterBar } from "@/components/FilterBar";
import { ArticleCard } from "@/components/ArticleCard";
import { Sidebar } from "@/components/Sidebar";
import { Footer } from "@/components/Footer";
import { SkeletonCard } from "@/components/SkeletonCard";
import { EmptyState } from "@/components/EmptyState";
import { SEO, StructuredData } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import type { ItemWithSource } from "@shared/schema";

export default function Home() {
  const [activeTopic, setActiveTopic] = useState("all");
  const [activeFilter, setActiveFilter] = useState("all");
  const { toast } = useToast();

  // Fetch items
  const { data: items = [], isLoading } = useQuery<ItemWithSource[]>({
    queryKey: ["/api/items", activeTopic, activeFilter],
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

  const featuredItem = items[0];
  const standardItems = items.slice(1);

  return (
    <>
      <SEO
        title="Latest Tech & AI News"
        description="Stay updated with the freshest tech and AI news. Monthly curated digest from 20+ trusted sources including OpenAI, DeepMind, Google AI, TechCrunch, The Verge, and more."
        tags={["AI", "Technology", "Machine Learning", "Artificial Intelligence", "Tech News", "LLMs", "Research"]}
      />
      <StructuredData
        type="WebSite"
        data={{
          name: "Tech Intel Daily",
          alternateName: "Tech Intel Daily Newsletter",
          description: "Your monthly digest of the freshest tech and AI news from 20+ trusted sources",
          url: typeof window !== "undefined" ? window.location.origin : "https://techinteldaily.com",
          potentialAction: {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: typeof window !== "undefined" ? `${window.location.origin}/topic/{topic}` : "https://techinteldaily.com/topic/{topic}"
            },
            "query-input": "required name=topic"
          },
          publisher: {
            "@type": "Organization",
            name: "Tech Intel Daily",
            url: typeof window !== "undefined" ? window.location.origin : "https://techinteldaily.com",
            logo: {
              "@type": "ImageObject",
              url: typeof window !== "undefined" ? `${window.location.origin}/favicon.png` : "https://techinteldaily.com/favicon.png"
            }
          },
          about: {
            "@type": "Thing",
            name: "Technology News and Artificial Intelligence",
            description: "Latest developments in AI, machine learning, and technology"
          }
        }}
      />

      <div className="min-h-screen bg-background">
        <Header
          activeTopic={activeTopic}
          onTopicChange={setActiveTopic}
          onNewsletterClick={() => {
            document.getElementById("newsletter-sidebar")?.scrollIntoView({ behavior: "smooth" });
          }}
        />
        <FilterBar activeFilter={activeFilter} onFilterChange={setActiveFilter} />

        {/* Top Banner Ad */}
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 mt-6">
          <Card className="border-2">
            <CardContent className="p-4 text-center">
              <Badge variant="outline" className="mb-2">Advertisement</Badge>
              <p className="text-sm text-muted-foreground">Top banner ad space</p>
            </CardContent>
          </Card>
        </div>

        <main className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {isLoading ? (
                <>
                  <SkeletonCard variant="featured" />
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </>
              ) : items.length === 0 ? (
                <EmptyState />
              ) : (
                <>
                  {/* Featured Story */}
                  {featuredItem && (
                    <ArticleCard item={featuredItem} variant="featured" />
                  )}

                  {/* Standard Stories */}
                  {standardItems.map((item, index) => (
                    <div key={item.id}>
                      <ArticleCard item={item} variant="standard" />
                      
                      {/* In-feed ad every 5 articles */}
                      {(index + 2) % 5 === 0 && (
                        <Card className="border-2 my-6">
                          <CardContent className="p-4 text-center min-h-32 flex flex-col items-center justify-center">
                            <Badge variant="outline" className="mb-2">Sponsored</Badge>
                            <p className="text-sm text-muted-foreground">In-feed advertisement</p>
                          </CardContent>
                        </Card>
                      )}
                    </div>
                  ))}

                  {/* Load More Button */}
                  {items.length >= 20 && (
                    <div className="text-center pt-6">
                      <Button
                        variant="outline"
                        size="lg"
                        data-testid="button-load-more"
                      >
                        Load More Stories
                      </Button>
                    </div>
                  )}
                </>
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
