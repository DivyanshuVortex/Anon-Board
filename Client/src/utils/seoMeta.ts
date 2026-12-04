export const SITE_URL = "https://anon-board-ebon.vercel.app";

/** Build a clean canonical URL for a route path without query parameters or hashes. */
export function buildCanonicalUrl(path: string): string {
  const cleanPath = path.split(/[?#]/)[0] || "/";
  const normalized = cleanPath.startsWith("/") ? cleanPath : `/${cleanPath}`;
  if (normalized === "/") {
    return `${SITE_URL}/`;
  }
  return `${SITE_URL}${normalized.replace(/\/+$/, "")}`;
}

/** Return the robots meta directive for indexable or noindex pages. */
export function getRobotsContent(noIndex = false): string {
  if (noIndex) {
    return "noindex, nofollow";
  }
  return "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";
}

