import { ExternalLink, TrendingUp, Star, Calendar } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ItemWithSource } from "@shared/schema";
import { SiYcombinator, SiProducthunt, SiGithub } from "react-icons/si";

interface ArticleCardProps {
  item: ItemWithSource;
  variant?: "featured" | "standard" | "compact";
}

function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffHours < 1) return "Just now";
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
  return `${Math.floor(diffDays / 365)}y ago`;
}

export function ArticleCard({ item, variant = "standard" }: ArticleCardProps) {
  const publishDate = new Date(item.publishedAt);
  const formattedDate = publishDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const timeAgo = getTimeAgo(publishDate);

  if (variant === "featured") {
    return (
      <Card
        className="overflow-hidden border rounded-xl hover-elevate transition-all duration-300"
        data-testid={`card-article-${item.id}`}
      >
        <CardContent className="p-0">
          {/* Featured Image */}
          {item.imageUrl && (
            <div className="relative aspect-video w-full bg-muted">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover"
                data-testid={`img-article-${item.id}`}
              />
              {/* Source Badge Overlay */}
              <div className="absolute bottom-0 left-0 m-3">
                <Badge
                  variant="secondary"
                  className="backdrop-blur-sm bg-background/80"
                  data-testid={`badge-source-${item.id}`}
                >
                  {item.sourceName}
                </Badge>
              </div>
            </div>
          )}

          {/* Content */}
          <div className="p-6">
            {/* Title */}
            <a
              href={item.urlCanonical}
              target="_blank"
              rel="noopener noreferrer"
              className="group"
              data-testid={`link-article-${item.id}`}
            >
              <h2 className="text-2xl font-bold mb-2 group-hover:text-primary transition-colors line-clamp-2">
                {item.title}
              </h2>
            </a>

            {/* Metadata */}
            <div className="flex items-center gap-2 text-sm mb-3">
              <span className="font-medium text-muted-foreground" data-testid={`text-source-${item.id}`}>
                {item.sourceName}
              </span>
              <span className="text-muted-foreground">•</span>
              <div className="flex items-center gap-1.5 font-semibold text-foreground" data-testid={`text-date-${item.id}`}>
                <Calendar className="h-3.5 w-3.5" />
                <span>{timeAgo}</span>
                <span className="text-xs text-muted-foreground font-normal">({formattedDate})</span>
              </div>
              {item.author && (
                <>
                  <span className="text-muted-foreground">•</span>
                  <span className="text-muted-foreground" data-testid={`text-author-${item.id}`}>{item.author}</span>
                </>
              )}
            </div>

            {/* AI Summary */}
            {item.summary && (
              <div className="mb-4">
                <p className="text-base leading-relaxed text-foreground/90 line-clamp-3">
                  {item.summary}
                </p>
              </div>
            )}

            {/* Bullet Points */}
            {item.bulletPoints && item.bulletPoints.length > 0 && (
              <ul className="space-y-1 mb-4 text-sm text-foreground/80">
                {item.bulletPoints.slice(0, 3).map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Fallback to Excerpt if no summary */}
            {!item.summary && item.excerpt && (
              <p className="text-base leading-relaxed text-foreground/90 line-clamp-3 mb-4">
                {item.excerpt}
              </p>
            )}

            {/* Topics */}
            {item.topics && item.topics.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {item.topics.map((topic) => (
                  <Badge
                    key={topic}
                    variant="outline"
                    className="text-xs uppercase tracking-wide"
                    data-testid={`badge-topic-${topic}`}
                  >
                    {topic}
                  </Badge>
                ))}
              </div>
            )}

            {/* Social Signals with Platform Badges */}
            {(item.hnPoints || item.phVotes || item.githubStars) && (
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                  Seen on
                </span>
                <div className="flex items-center gap-2">
                  {item.hnPoints && (
                    <Badge 
                      variant="secondary" 
                      className="gap-1.5 text-xs font-normal"
                      data-testid={`badge-hn-${item.id}`}
                    >
                      <SiYcombinator className="h-3 w-3" />
                      <span>{item.hnPoints}</span>
                    </Badge>
                  )}
                  {item.phVotes && (
                    <Badge 
                      variant="secondary" 
                      className="gap-1.5 text-xs font-normal"
                      data-testid={`badge-ph-${item.id}`}
                    >
                      <SiProducthunt className="h-3 w-3" />
                      <span>{item.phVotes}</span>
                    </Badge>
                  )}
                  {item.githubStars && (
                    <Badge 
                      variant="secondary" 
                      className="gap-1.5 text-xs font-normal"
                      data-testid={`badge-github-${item.id}`}
                    >
                      <SiGithub className="h-3 w-3" />
                      <span>{item.githubStars}</span>
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className="px-6 pb-6 pt-0">
          <a
            href={item.urlCanonical}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
            data-testid={`link-read-full-${item.id}`}
          >
            Read full article
            <ExternalLink className="h-4 w-4" />
          </a>
        </CardFooter>
      </Card>
    );
  }

  if (variant === "compact") {
    return (
      <div
        className="flex items-start gap-3 p-3 rounded-lg hover-elevate transition-all"
        data-testid={`card-article-compact-${item.id}`}
      >
        {item.imageUrl && (
          <img
            src={item.imageUrl}
            alt={item.title}
            className="w-12 h-12 rounded object-cover flex-shrink-0"
            data-testid={`img-article-${item.id}`}
          />
        )}
        <div className="flex-1 min-w-0">
          <a
            href={item.urlCanonical}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors"
            data-testid={`link-article-${item.id}`}
          >
            <h3 className="text-base font-medium line-clamp-1 mb-1">{item.title}</h3>
          </a>
          {/* AI Summary with fallback to Excerpt (compact) */}
          {(item.summary || item.excerpt) && (
            <p className="text-xs text-foreground/80 line-clamp-1 mb-1">
              {item.summary || item.excerpt}
            </p>
          )}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span data-testid={`text-source-${item.id}`}>{item.sourceName}</span>
            {item.hnPoints && (
              <>
                <span>•</span>
                <span data-testid={`text-hn-points-${item.id}`}>{item.hnPoints} HN</span>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Standard variant
  return (
    <Card
      className="overflow-hidden hover-elevate transition-all duration-300"
      data-testid={`card-article-${item.id}`}
    >
      <CardContent className="p-4">
        <div className="flex gap-4">
          {/* Thumbnail */}
          {item.imageUrl && (
            <img
              src={item.imageUrl}
              alt={item.title}
              className="w-24 h-24 md:w-32 md:h-32 rounded-lg object-cover flex-shrink-0"
              data-testid={`img-article-${item.id}`}
            />
          )}

          {/* Content */}
          <div className="flex-1 min-w-0">
            <a
              href={item.urlCanonical}
              target="_blank"
              rel="noopener noreferrer"
              className="group"
              data-testid={`link-article-${item.id}`}
            >
              <h3 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors line-clamp-2">
                {item.title}
              </h3>
            </a>

            {/* Metadata */}
            <div className="flex items-center gap-2 text-sm mb-2">
              <span className="font-medium text-muted-foreground" data-testid={`text-source-${item.id}`}>
                {item.sourceName}
              </span>
              <span className="text-muted-foreground">•</span>
              <div className="flex items-center gap-1.5 font-semibold text-foreground" data-testid={`text-date-${item.id}`}>
                <Calendar className="h-3.5 w-3.5" />
                <span>{timeAgo}</span>
              </div>
            </div>

            {/* AI Summary */}
            {item.summary && (
              <p className="text-sm text-foreground/90 line-clamp-2 mb-2">
                {item.summary}
              </p>
            )}

            {/* Bullet Points (Standard variant shows first 2) */}
            {item.bulletPoints && item.bulletPoints.length > 0 && (
              <ul className="space-y-1 mb-2 text-xs text-foreground/80">
                {item.bulletPoints.slice(0, 2).map((point, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-primary mt-0.5">•</span>
                    <span className="line-clamp-1">{point}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Fallback to Excerpt if no summary */}
            {!item.summary && item.excerpt && (
              <p className="text-sm text-foreground/80 line-clamp-2 mb-2">
                {item.excerpt}
              </p>
            )}

            {/* Social Signals Badges (Standard variant) */}
            {(item.hnPoints || item.phVotes || item.githubStars) && (
              <div className="flex items-center gap-2 mt-2">
                {item.hnPoints && (
                  <Badge variant="secondary" className="gap-1 text-xs font-normal" data-testid={`badge-hn-${item.id}`}>
                    <SiYcombinator className="h-3 w-3" />
                    <span>{item.hnPoints}</span>
                  </Badge>
                )}
                {item.phVotes && (
                  <Badge variant="secondary" className="gap-1 text-xs font-normal" data-testid={`badge-ph-${item.id}`}>
                    <SiProducthunt className="h-3 w-3" />
                    <span>{item.phVotes}</span>
                  </Badge>
                )}
                {item.githubStars && (
                  <Badge variant="secondary" className="gap-1 text-xs font-normal" data-testid={`badge-github-${item.id}`}>
                    <SiGithub className="h-3 w-3" />
                    <span>{item.githubStars}</span>
                  </Badge>
                )}
              </div>
            )}

            {/* Topics */}
            {item.topics && item.topics.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {item.topics.slice(0, 3).map((topic) => (
                  <Badge
                    key={topic}
                    variant="outline"
                    className="text-xs"
                    data-testid={`badge-topic-${topic}`}
                  >
                    {topic}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
