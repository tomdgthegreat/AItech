import { useState, useEffect, useRef } from "react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { FilterBar } from "@/components/FilterBar";
import { ArticleCard } from "@/components/ArticleCard";
import { Sidebar } from "@/components/Sidebar";
import { Footer } from "@/components/Footer";
import { SkeletonCard } from "@/components/SkeletonCard";
import { EmptyState } from "@/components/EmptyState";
import { SEO, StructuredData } from "@/components/SEO";
import { AdSense, AdPlaceholder } from "@/components/AdSense";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import type { ItemWithSource } from "@shared/schema";

const ITEMS_PER_PAGE = 30;

export default function Home() {
  const [activeTopic, setActiveTopic] = useState("all");
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const observerTarget = useRef<HTMLDivElement>(null);

  // Fetch items with infinite scroll
  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["/api/items", activeTopic, activeFilter, searchQuery],
    queryFn: async ({ pageParam = 0 }) => {
      const params = new URLSearchParams({
        limit: ITEMS_PER_PAGE.toString(),
        offset: pageParam.toString(),
      });
      if (activeTopic !== "all") params.append("topic", activeTopic);
      if (activeFilter !== "all") params.append("filter", activeFilter);
      
      const response = await fetch(`/api/items?${params}`);
      if (!response.ok) throw new Error("Failed to fetch items");
      return response.json() as Promise<ItemWithSource[]>;
    },
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < ITEMS_PER_PAGE) return undefined;
      return allPages.length * ITEMS_PER_PAGE;
    },
    initialPageParam: 0,
  });

  // Flatten pages into single array
  const allItems = data?.pages.flat() ?? [];

  // Filter items based on search query
  const items = searchQuery.trim()
    ? allItems.filter((item) => {
        const query = searchQuery.toLowerCase();
        return (
          item.title.toLowerCase().includes(query) ||
          item.excerpt?.toLowerCase().includes(query) ||
          item.summary?.toLowerCase().includes(query)
        );
      })
    : allItems;

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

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
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        <FilterBar activeFilter={activeFilter} onFilterChange={setActiveFilter} />

        {/* Top Banner Ad */}
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 mt-6">
          {/* Replace 'YOUR_AD_SLOT_ID' with your actual AdSense ad slot ID */}
          {/* Example: <AdSense slot="1234567890" format="horizontal" /> */}
          <AdPlaceholder label="Top Banner Ad" className="min-h-24" />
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
                        <div className="my-6">
                          {/* Replace with: <AdSense slot="YOUR_IN_FEED_AD_SLOT_ID" format="fluid" /> */}
                          <AdPlaceholder label="In-Feed Ad" className="min-h-32" />
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Infinite scroll trigger */}
                  <div ref={observerTarget} className="py-8">
                    {isFetchingNextPage && (
                      <div className="flex justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      </div>
                    )}
                  </div>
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
