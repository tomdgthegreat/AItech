import { Card, CardContent } from "@/components/ui/card";

interface SkeletonCardProps {
  variant?: "featured" | "standard" | "compact";
}

export function SkeletonCard({ variant = "standard" }: SkeletonCardProps) {
  if (variant === "featured") {
    return (
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {/* Image skeleton */}
          <div className="aspect-video w-full bg-muted animate-pulse" />
          
          {/* Content skeleton */}
          <div className="p-6 space-y-4">
            <div className="h-8 bg-muted animate-pulse rounded w-3/4" />
            <div className="flex gap-2">
              <div className="h-4 bg-muted animate-pulse rounded w-24" />
              <div className="h-4 bg-muted animate-pulse rounded w-24" />
            </div>
            <div className="space-y-2">
              <div className="h-4 bg-muted animate-pulse rounded w-full" />
              <div className="h-4 bg-muted animate-pulse rounded w-full" />
              <div className="h-4 bg-muted animate-pulse rounded w-2/3" />
            </div>
            <div className="flex gap-2">
              <div className="h-6 bg-muted animate-pulse rounded-full w-16" />
              <div className="h-6 bg-muted animate-pulse rounded-full w-16" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (variant === "compact") {
    return (
      <div className="flex items-start gap-3 p-3">
        <div className="w-12 h-12 bg-muted animate-pulse rounded flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-muted animate-pulse rounded w-full" />
          <div className="h-3 bg-muted animate-pulse rounded w-24" />
        </div>
      </div>
    );
  }

  // Standard variant
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4">
        <div className="flex gap-4">
          <div className="w-24 h-24 md:w-32 md:h-32 bg-muted animate-pulse rounded-lg flex-shrink-0" />
          <div className="flex-1 space-y-3">
            <div className="h-6 bg-muted animate-pulse rounded w-3/4" />
            <div className="h-4 bg-muted animate-pulse rounded w-32" />
            <div className="space-y-2">
              <div className="h-3 bg-muted animate-pulse rounded w-full" />
              <div className="h-3 bg-muted animate-pulse rounded w-2/3" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
