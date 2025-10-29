import { useEffect } from "react";

interface BeehiivEmbedProps {
  /** Your Beehiiv embed code/URL - get this from Beehiiv dashboard */
  embedCode?: string;
  /** Placeholder component shown when embed code not yet configured */
  showPlaceholder?: boolean;
  className?: string;
}

/**
 * Beehiiv Newsletter Embed Component
 * 
 * Usage:
 * 1. Go to Beehiiv Dashboard > Audience > Subscribe Forms
 * 2. Create a new form and customize it
 * 3. Copy the embed code (HTML snippet)
 * 4. Paste it into the embedCode prop
 * 
 * Example:
 * <BeehiivEmbed embedCode='<iframe src="https://embeds.beehiiv.com/..." />' />
 */
export function BeehiivEmbed({ 
  embedCode, 
  showPlaceholder = true,
  className = "" 
}: BeehiivEmbedProps) {
  useEffect(() => {
    if (embedCode && typeof window !== "undefined") {
      // Execute any scripts in the embed code
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = embedCode;
      const scripts = tempDiv.getElementsByTagName("script");
      
      Array.from(scripts).forEach(script => {
        const newScript = document.createElement("script");
        if (script.src) {
          newScript.src = script.src;
        } else {
          newScript.textContent = script.textContent;
        }
        document.body.appendChild(newScript);
      });
    }
  }, [embedCode]);

  // Show placeholder if no embed code configured
  if (!embedCode && showPlaceholder) {
    return (
      <div className={`border-2 border-dashed border-border rounded-lg p-6 text-center ${className}`}>
        <div className="max-w-md mx-auto">
          <h3 className="text-lg font-semibold mb-2">Newsletter Signup</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Configure your Beehiiv embed code to enable newsletter subscriptions
          </p>
          <div className="text-xs text-muted-foreground bg-muted p-3 rounded">
            <p className="font-mono">
              Go to: Beehiiv → Audience → Subscribe Forms → Create Form → Copy Embed Code
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Render the embed code
  if (embedCode) {
    return (
      <div 
        className={className}
        dangerouslySetInnerHTML={{ __html: embedCode }}
      />
    );
  }

  return null;
}

/**
 * Inline Beehiiv Form (for Sidebar/Footer)
 * Compact version optimized for sidebar and footer placements
 */
export function BeehiivInlineForm({ embedCode }: { embedCode?: string }) {
  if (!embedCode) {
    return (
      <div className="text-center p-4 border border-dashed rounded-lg">
        <p className="text-xs text-muted-foreground">
          Add your Beehiiv embed code here
        </p>
      </div>
    );
  }

  return (
    <div dangerouslySetInnerHTML={{ __html: embedCode }} />
  );
}
