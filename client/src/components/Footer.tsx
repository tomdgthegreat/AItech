import { Link } from "wouter";
import { Github, Twitter, Linkedin, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";

interface FooterProps {
  onNewsletterSubmit?: (email: string) => void;
}

export function Footer({ onNewsletterSubmit }: FooterProps) {
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      onNewsletterSubmit?.(email);
      setEmail("");
    }
  };

  return (
    <footer className="border-t bg-card mt-16">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <h3 className="font-bold text-lg mb-4">
              Tech<span className="text-primary">Pulse</span>
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Your automated source for the latest in tech and AI. Aggregating news from 20+ trusted sources, updated every 2 hours.
            </p>
            <div className="flex gap-2">
              <Button size="icon" variant="ghost" asChild data-testid="link-twitter">
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
                  <Twitter className="h-4 w-4" />
                  <span className="sr-only">Twitter</span>
                </a>
              </Button>
              <Button size="icon" variant="ghost" asChild data-testid="link-github">
                <a href="https://github.com" target="_blank" rel="noopener noreferrer">
                  <Github className="h-4 w-4" />
                  <span className="sr-only">GitHub</span>
                </a>
              </Button>
              <Button size="icon" variant="ghost" asChild data-testid="link-linkedin">
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
                  <Linkedin className="h-4 w-4" />
                  <span className="sr-only">LinkedIn</span>
                </a>
              </Button>
            </div>
          </div>

          {/* Topics */}
          <div>
            <h3 className="font-bold text-sm mb-4 uppercase tracking-wide">Topics</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/topic/ai"
                  data-testid="link-topic-ai"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Artificial Intelligence
                </Link>
              </li>
              <li>
                <Link
                  href="/topic/llms"
                  data-testid="link-topic-llms"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Large Language Models
                </Link>
              </li>
              <li>
                <Link
                  href="/topic/research"
                  data-testid="link-topic-research"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Research Papers
                </Link>
              </li>
              <li>
                <Link
                  href="/topic/hardware"
                  data-testid="link-topic-hardware"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Hardware & Chips
                </Link>
              </li>
              <li>
                <Link
                  href="/topic/startups"
                  data-testid="link-topic-startups"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Startups
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="font-bold text-sm mb-4 uppercase tracking-wide">Resources</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="/about"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="link-about"
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="/sources"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="link-sources"
                >
                  Our Sources
                </a>
              </li>
              <li>
                <a
                  href="/rss"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="link-rss"
                >
                  RSS Feed
                </a>
              </li>
              <li>
                <a
                  href="/api"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="link-api"
                >
                  API
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-bold text-sm mb-4 uppercase tracking-wide">Newsletter</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Subscribe to get daily tech & AI news in your inbox
            </p>
            <form onSubmit={handleSubmit} className="space-y-2">
              <Input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                data-testid="input-footer-newsletter"
              />
              <Button
                type="submit"
                className="w-full"
                size="sm"
                data-testid="button-footer-subscribe"
              >
                <Mail className="h-4 w-4 mr-2" />
                Subscribe
              </Button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
            <p>© 2025 TechPulse. All rights reserved.</p>
            <div className="flex gap-6">
              <a
                href="/privacy"
                className="hover:text-foreground transition-colors"
                data-testid="link-privacy"
              >
                Privacy Policy
              </a>
              <a
                href="/terms"
                className="hover:text-foreground transition-colors"
                data-testid="link-terms"
              >
                Terms of Service
              </a>
              <a
                href="/dmca"
                className="hover:text-foreground transition-colors"
                data-testid="link-dmca"
              >
                DMCA
              </a>
              <a
                href="mailto:legal@techpulse.example"
                className="hover:text-foreground transition-colors"
                data-testid="link-contact"
              >
                Contact
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
