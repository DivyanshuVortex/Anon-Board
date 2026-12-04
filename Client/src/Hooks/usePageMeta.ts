import { useEffect } from "react";
import { buildCanonicalUrl, getRobotsContent } from "../utils/seoMeta";

export interface PageMetaOptions {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}

function upsertMeta(attrName: "name" | "property", attrValue: string, content: string): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href: string): void {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

/** Synchronize document title, description, canonical link, and social tags for the active route. */
export function usePageMeta({ title, description, path, noIndex = false }: PageMetaOptions): void {
  useEffect(() => {
    const canonical = buildCanonicalUrl(path);
    const robots = getRobotsContent(noIndex);

    document.title = title;
    upsertCanonical(canonical);
    upsertMeta("name", "description", description);
    upsertMeta("name", "robots", robots);
    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:url", canonical);
    upsertMeta("name", "twitter:title", title);
    upsertMeta("name", "twitter:description", description);
  }, [title, description, path, noIndex]);
}

