import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { TrendingUp } from "lucide-react";
import type { ItemWithSource } from "@shared/schema";
import { ArticleCard } from "./ArticleCard";

interface SidebarProps {
  trendingItems?: ItemWithSource[];
  onNewsletterSubmit?: (email: string) => void;
}

const topicFilters = [
  { id: "ai", label: "AI", count: 127 },
  { id: "llms", label: "LLMs", count: 89 },
  { id: "research", label: "Research", count: 64 },
  { id: "startups", label: "Startups", count: 52 },
  { id: "hardware", label: "Hardware", count: 41 },
  { id: "policy", label: "Policy", count: 28 },
  { id: "robotics", label: "Robotics", count: 19 },
];

export function Sidebar({ trendingItems = [], onNewsletterSubmit }: SidebarProps) {
  const [email, setEmail] = useState("");
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      onNewsletterSubmit?.(email);
      setEmail("");
    }
  };

  const toggleTopic = (topicId: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topicId)
        ? prev.filter((id) => id !== topicId)
        : [...prev, topicId]
    );
  };

  return (
    <aside className="space-y-6">
      {/* Trending Section */}
      {trendingItems.length > 0 && (
        <Card className="sticky top-20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm font-bold uppercase">
              <TrendingUp className="h-4 w-4 text-primary" />
              Trending
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {trendingItems.slice(0, 7).map((item) => (
              <ArticleCard key={item.id} item={item} variant="compact" />
            ))}
          </CardContent>
        </Card>
      )}

      {/* Topic Filters */}
      <Card className="sticky top-20">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-bold uppercase">Topics</CardTitle>
          {selectedTopics.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedTopics([])}
              data-testid="button-clear-filters"
              className="text-xs h-auto p-1"
            >
              Clear
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-3">
          {topicFilters.map((topic) => (
            <div key={topic.id} className="flex items-center space-x-2">
              <Checkbox
                id={`topic-${topic.id}`}
                checked={selectedTopics.includes(topic.id)}
                onCheckedChange={() => toggleTopic(topic.id)}
                data-testid={`checkbox-topic-${topic.id}`}
              />
              <label
                htmlFor={`topic-${topic.id}`}
                className="flex-1 text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
              >
                {topic.label}
              </label>
              <Badge variant="secondary" className="text-xs">
                {topic.count}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Newsletter Signup */}
      <Card className="sticky top-20">
        <CardHeader>
          <CardTitle className="text-base font-bold">Daily AI Digest</CardTitle>
          <p className="text-sm text-muted-foreground">
            Get the top AI stories delivered to your inbox every morning
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleNewsletterSubmit} className="space-y-2">
            <Input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              data-testid="input-newsletter-email"
            />
            <Button
              type="submit"
              className="w-full"
              data-testid="button-subscribe"
            >
              Subscribe
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Ad Slot */}
      <Card className="sticky top-20 border-2">
        <CardContent className="p-4 min-h-64 flex flex-col items-center justify-center text-center">
          <Badge variant="outline" className="mb-4">
            Sponsored
          </Badge>
          <p className="text-sm text-muted-foreground">
            Advertisement space
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Your ad could be here
          </p>
        </CardContent>
      </Card>
    </aside>
  );
}
