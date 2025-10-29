import { useEffect } from "react";

interface SEOProps {
  title: string;
  description: string;
  canonicalUrl?: string;
  ogImage?: string;
  type?: "website" | "article";
  publishedTime?: string;
  author?: string;
  tags?: string[];
}

export function SEO({
  title,
  description,
  canonicalUrl,
  ogImage = "/og-image.png",
  type = "website",
  publishedTime,
  author,
  tags = [],
}: SEOProps) {
  const fullTitle = `${title} | Tech Intel Daily`;
  const siteUrl = typeof window !== "undefined" ? window.location.origin : "";
  const fullCanonicalUrl = canonicalUrl || (typeof window !== "undefined" ? window.location.href : "");

  useEffect(() => {
    // Update document title
    document.title = fullTitle;

    // Update or create meta tags
    const updateMeta = (name: string, content: string, property = false) => {
      const attribute = property ? "property" : "name";
      let element = document.querySelector(`meta[${attribute}="${name}"]`);
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, name);
        document.head.appendChild(element);
      }
      element.setAttribute("content", content);
    };

    // Basic meta tags
    updateMeta("description", description);
    updateMeta("keywords", tags.join(", "));

    // Open Graph tags
    updateMeta("og:title", fullTitle, true);
    updateMeta("og:description", description, true);
    updateMeta("og:type", type, true);
    updateMeta("og:url", fullCanonicalUrl, true);
    updateMeta("og:image", `${siteUrl}${ogImage}`, true);
    updateMeta("og:image:width", "1200", true);
    updateMeta("og:image:height", "630", true);
    updateMeta("og:site_name", "Tech Intel Daily", true);
    updateMeta("og:locale", "en_US", true);

    // Twitter Card tags
    updateMeta("twitter:card", "summary_large_image");
    updateMeta("twitter:title", fullTitle);
    updateMeta("twitter:description", description);
    updateMeta("twitter:image", `${siteUrl}${ogImage}`);

    // Article-specific tags
    if (type === "article" && publishedTime) {
      updateMeta("article:published_time", publishedTime, true);
      if (author) {
        updateMeta("article:author", author, true);
      }
      tags.forEach((tag) => {
        updateMeta("article:tag", tag, true);
      });
    }

    // Canonical URL
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute("href", fullCanonicalUrl);
  }, [title, description, canonicalUrl, ogImage, type, publishedTime, author, tags, fullTitle, siteUrl, fullCanonicalUrl]);

  return null;
}

// JSON-LD Structured Data Component
interface StructuredDataProps {
  type: "NewsArticle" | "WebSite" | "Organization";
  data: any;
}

export function StructuredData({ type, data }: StructuredDataProps) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": type,
    ...data,
  };

  useEffect(() => {
    const scriptId = `structured-data-${type}`;
    let script = document.getElementById(scriptId);
    
    if (!script) {
      script = document.createElement("script");
      script.id = scriptId;
      script.type = "application/ld+json";
      document.head.appendChild(script);
    }
    
    script.textContent = JSON.stringify(structuredData);

    return () => {
      const existingScript = document.getElementById(scriptId);
      if (existingScript) {
        existingScript.remove();
      }
    };
  }, [type, structuredData]);

  return null;
}
