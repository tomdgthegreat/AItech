import { Button } from "@/components/ui/button";

const filters = [
  { id: "all", label: "All" },
  { id: "today", label: "Today" },
  { id: "week", label: "This Week" },
  { id: "month", label: "This Month" },
];

interface FilterBarProps {
  activeFilter?: string;
  onFilterChange?: (filter: string) => void;
}

export function FilterBar({ activeFilter = "all", onFilterChange }: FilterBarProps) {
  return (
    <div className="border-b bg-background">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-4">
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
          {filters.map((filter) => (
            <Button
              key={filter.id}
              variant={activeFilter === filter.id ? "default" : "outline"}
              size="sm"
              data-testid={`button-filter-${filter.id}`}
              onClick={() => onFilterChange?.(filter.id)}
              className="rounded-full whitespace-nowrap"
            >
              {filter.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
