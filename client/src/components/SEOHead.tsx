import { useEffect } from "react";

interface SEOHeadProps {
  title: string;
  description: string;
  canonical?: string;
  ogType?: string;
  structuredData?: object;
}

/**
 * SEOHead sets page-specific <title>, <meta description>, <link canonical>,
 * Open Graph tags, and optional JSON-LD structured data.
 * Since this is a React SPA, we manipulate the DOM directly.
 */
export default function SEOHead({ title, description, canonical, ogType = "website", structuredData }: SEOHeadProps) {
  useEffect(() => {
    // Title
    document.title = title;

    // Meta description
    let metaDesc = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.name = "description";
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = description;

    // Canonical
    let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (canonical) {
      if (!link) {
        link = document.createElement("link");
        link.rel = "canonical";
        document.head.appendChild(link);
      }
      link.href = canonical;
    }

    // OG tags
    const setOG = (property: string, content: string) => {
      let el = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("property", property);
        document.head.appendChild(el);
      }
      el.content = content;
    };
    setOG("og:title", title);
    setOG("og:description", description);
    setOG("og:type", ogType);
    if (canonical) setOG("og:url", canonical);

    // Twitter tags
    const setTwitter = (name: string, content: string) => {
      let el = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("name", name);
        document.head.appendChild(el);
      }
      el.content = content;
    };
    setTwitter("twitter:title", title);
    setTwitter("twitter:description", description);

    // Structured data
    const existingScript = document.getElementById("page-structured-data");
    if (existingScript) existingScript.remove();
    if (structuredData) {
      const script = document.createElement("script");
      script.id = "page-structured-data";
      script.type = "application/ld+json";
      script.textContent = JSON.stringify(structuredData);
      document.head.appendChild(script);
    }

    return () => {
      const cleanup = document.getElementById("page-structured-data");
      if (cleanup) cleanup.remove();
    };
  }, [title, description, canonical, ogType, structuredData]);

  return null;
}
