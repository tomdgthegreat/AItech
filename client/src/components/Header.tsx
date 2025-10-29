import { Link } from "wouter";
import { Search, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

const topics = [
  { id: "all", label: "All" },
  { id: "ai", label: "AI" },
  { id: "llms", label: "LLMs" },
  { id: "research", label: "Research" },
  { id: "hardware", label: "Hardware" },
  { id: "policy", label: "Policy" },
  { id: "startups", label: "Startups" },
  { id: "robotics", label: "Robotics" },
  { id: "chips", label: "Chips" },
];

interface HeaderProps {
  activeTopic?: string;
  onTopicChange?: (topic: string) => void;
  onNewsletterClick?: () => void;
}

export function Header({ activeTopic = "all", onTopicChange, onNewsletterClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            data-testid="link-home"
            className="text-xl font-bold hover:opacity-80 transition-opacity"
          >
            <span>Tech Intel <span className="text-primary">Daily</span></span>
          </Link>

          {/* Topic Pills - hidden on mobile, shown on desktop */}
          <div className="hidden md:flex items-center gap-2 flex-1 justify-center px-8 overflow-x-auto">
            {topics.map((topic) => (
              <button
                key={topic.id}
                data-testid={`button-topic-${topic.id}`}
                onClick={() => onTopicChange?.(topic.id)}
                className={`px-3 py-1.5 text-sm font-medium uppercase tracking-wide rounded-full whitespace-nowrap transition-colors ${
                  activeTopic === topic.id
                    ? "bg-primary text-primary-foreground"
                    : "hover-elevate"
                }`}
              >
                {topic.label}
              </button>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Button
              size="icon"
              variant="ghost"
              data-testid="button-search"
              className="hover-elevate"
            >
              <Search className="h-5 w-5" />
              <span className="sr-only">Search</span>
            </Button>
            <Button
              size="icon"
              variant="ghost"
              data-testid="button-newsletter"
              onClick={onNewsletterClick}
              className="hover-elevate"
            >
              <Mail className="h-5 w-5" />
              <span className="sr-only">Subscribe to newsletter</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
