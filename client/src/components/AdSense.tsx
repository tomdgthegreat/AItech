import { useEffect } from "react";

interface AdSenseProps {
  slot: string;
  format?: "auto" | "fluid" | "rectangle" | "vertical" | "horizontal";
  responsive?: boolean;
  className?: string;
}

export function AdSense({ 
  slot, 
  format = "auto", 
  responsive = true,
  className = "" 
}: AdSenseProps) {
  useEffect(() => {
    try {
      // Push ad to AdSense queue
      if (typeof window !== "undefined" && (window as any).adsbygoogle) {
        ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
      }
    } catch (error) {
      console.error("AdSense error:", error);
    }
  }, []);

  return (
    <div className={className}>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client="ca-pub-7040732287070032"
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive={responsive ? "true" : "false"}
      />
    </div>
  );
}

interface AdPlaceholderProps {
  label?: string;
  className?: string;
}

export function AdPlaceholder({ label = "Advertisement", className = "" }: AdPlaceholderProps) {
  return (
    <div className={`border-2 border-dashed border-border rounded-md p-4 text-center ${className}`}>
      <div className="text-xs text-muted-foreground uppercase tracking-wide mb-2">
        {label}
      </div>
      <p className="text-sm text-muted-foreground">
        Ad space - Configure your AdSense ad units
      </p>
    </div>
  );
}
