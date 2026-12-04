import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const clientDir = path.resolve(import.meta.dirname, "..");

test("vercel.json excludes static GEO files from SPA rewrite and sets headers", () => {
  const raw = fs.readFileSync(path.join(clientDir, "vercel.json"), "utf8");
  const config = JSON.parse(raw);

  assert.ok(Array.isArray(config.rewrites) && config.rewrites.length > 0);
  const spaRule = config.rewrites[0];
  assert.equal(spaRule.destination, "/");

  for (const staticPath of ["robots.txt", "sitemap.xml", "llms.txt", "llms-full.txt"]) {
    assert.ok(
      spaRule.source.includes(staticPath.replace(".", "\\.")) || spaRule.source.includes(staticPath),
      `SPA rewrite source must exclude ${staticPath}`
    );
  }

  const rewriteRegex = new RegExp(`^${spaRule.source}$`);
  for (const excluded of ["/robots.txt", "/sitemap.xml", "/llms.txt", "/llms-full.txt", "/vite.svg", "/assets/index.js"]) {
    assert.equal(rewriteRegex.test(excluded), false, `SPA rewrite must NOT match ${excluded}`);
  }
  for (const spaRoute of ["/", "/about", "/contact", "/signin", "/signup", "/feedback/abc123", "/dashboard/abc123"]) {
    assert.equal(rewriteRegex.test(spaRoute), true, `SPA rewrite MUST match ${spaRoute}`);
  }

  assert.ok(Array.isArray(config.headers));
  const bySource = new Map(config.headers.map((h) => [h.source, h.headers]));
  const getHeader = (src, key) =>
    bySource.get(src)?.find((item) => item.key.toLowerCase() === key.toLowerCase())?.value;

  assert.equal(getHeader("/robots.txt", "Content-Type"), "text/plain; charset=utf-8");
  assert.equal(getHeader("/llms.txt", "Content-Type"), "text/plain; charset=utf-8");
  assert.equal(getHeader("/llms-full.txt", "Content-Type"), "text/plain; charset=utf-8");
  assert.equal(getHeader("/sitemap.xml", "Content-Type"), "application/xml; charset=utf-8");
});

test("robots.txt allows all search and AI crawlers and declares sitemap", () => {
  const robots = fs.readFileSync(path.join(clientDir, "public", "robots.txt"), "utf8");
  assert.equal(/^\s*Disallow:/im.test(robots), false, "robots.txt should not disallow paths");
  assert.ok(robots.includes("Allow: /"));

  const requiredAgents = [
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "ClaudeBot",
    "Claude-Web",
    "anthropic-ai",
    "PerplexityBot",
    "Google-Extended",
    "Applebot-Extended",
    "CCBot",
    "Meta-ExternalAgent",
    "Bytespider",
    "Amazonbot",
    "*",
  ];
  for (const agent of requiredAgents) {
    assert.ok(robots.includes(`User-agent: ${agent}`), `Missing User-agent: ${agent}`);
  }
  assert.ok(robots.trim().endsWith("Sitemap: https://anon-board-ebon.vercel.app/sitemap.xml"));
});

test("sitemap.xml lists only public AnonBoard routes with valid schema", () => {
  const xml = fs.readFileSync(path.join(clientDir, "public", "sitemap.xml"), "utf8");
  assert.ok(xml.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'));

  const expectedLocs = [
    "https://anon-board-ebon.vercel.app/",
    "https://anon-board-ebon.vercel.app/about",
    "https://anon-board-ebon.vercel.app/contact",
    "https://anon-board-ebon.vercel.app/signin",
    "https://anon-board-ebon.vercel.app/signup",
  ];
  for (const loc of expectedLocs) {
    assert.ok(xml.includes(`<loc>${loc}</loc>`), `Missing loc ${loc}`);
  }

  for (const privatePath of ["/dashboard", "/profile", "/feedback/create"]) {
    assert.equal(xml.includes(privatePath), false, `Sitemap must not include ${privatePath}`);
  }
});

test("llms.txt and llms-full.txt follow llmstxt format and expose no secrets", () => {
  const llms = fs.readFileSync(path.join(clientDir, "public", "llms.txt"), "utf8");
  const llmsFull = fs.readFileSync(path.join(clientDir, "public", "llms-full.txt"), "utf8");

  for (const doc of [llms, llmsFull]) {
    assert.ok(doc.startsWith("# AnonBoard\n"), "Must start with # AnonBoard");
    assert.ok(doc.includes("\n> "), "Must contain blockquote summary");
    assert.equal(/DATABASE_URL|JWT_SECRET|postgresql:\/\//i.test(doc), false);
  }

  for (const url of [
    "https://anon-board-ebon.vercel.app/",
    "https://anon-board-ebon.vercel.app/about",
    "https://anon-board-ebon.vercel.app/signup",
    "https://anon-board-ebon.vercel.app/signin",
    "https://anon-board-ebon.vercel.app/contact",
    "https://anon-board-ebon.vercel.app/llms-full.txt",
  ]) {
    assert.ok(llms.includes(url), `llms.txt missing link ${url}`);
  }
});

test("index.html includes canonical, social tags, valid JSON-LD schemas, and theme script", () => {
  const html = fs.readFileSync(path.join(clientDir, "index.html"), "utf8");
  assert.ok(html.includes('<link rel="canonical" href="https://anon-board-ebon.vercel.app/" />'));
  assert.ok(html.includes('<meta name="robots"'));
  assert.ok(html.includes('<link rel="alternate" type="text/plain" title="LLMs.txt"'));
  assert.ok(html.includes('property="og:title"'));
  assert.ok(html.includes('property="og:description"'));
  assert.ok(html.includes('property="og:url"'));
  assert.ok(html.includes('property="og:type"'));
  assert.ok(html.includes('name="twitter:card"'));
  assert.ok(html.includes('localStorage.getItem("theme")'));

  const ldBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.ok(ldBlocks.length >= 2, "Expected at least 2 JSON-LD blocks");

  const parsed = ldBlocks.map((m) => JSON.parse(m[1]));
  const webApp = parsed.find((item) => item["@type"] === "WebApplication");
  const faq = parsed.find((item) => item["@type"] === "FAQPage");
  assert.ok(webApp, "Missing WebApplication JSON-LD");
  assert.equal(webApp.offers?.price, "0");
  assert.ok(faq, "Missing FAQPage JSON-LD");
  assert.ok(Array.isArray(faq.mainEntity) && faq.mainEntity.length >= 3);
});

test("seoMeta builds clean canonical URLs and robots content", async () => {
  const { buildCanonicalUrl, getRobotsContent } = await import("../src/utils/seoMeta.ts");

  assert.equal(buildCanonicalUrl("/"), "https://anon-board-ebon.vercel.app/");
  assert.equal(buildCanonicalUrl("/about"), "https://anon-board-ebon.vercel.app/about");
  assert.equal(buildCanonicalUrl("about"), "https://anon-board-ebon.vercel.app/about");
  assert.equal(
    buildCanonicalUrl("/about?utm_source=chatgpt#top"),
    "https://anon-board-ebon.vercel.app/about"
  );
  assert.equal(
    getRobotsContent(false),
    "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1"
  );
  assert.equal(getRobotsContent(true), "noindex, nofollow");
});

test("detectAiSource identifies AI referrers and UTM sources safely", async () => {
  const { detectAiSource } = await import("../src/utils/aiReferral.ts");

  assert.equal(detectAiSource("https://chatgpt.com/", ""), "chatgpt");
  assert.equal(detectAiSource("https://chat.openai.com/c/123", ""), "chatgpt");
  assert.equal(detectAiSource("https://www.perplexity.ai/search/foo", ""), "perplexity");
  assert.equal(detectAiSource("https://claude.ai/chat/abc", ""), "claude");
  assert.equal(detectAiSource("https://gemini.google.com/app", ""), "gemini");
  assert.equal(detectAiSource("https://copilot.microsoft.com/", ""), "copilot");
  assert.equal(detectAiSource("", "?utm_source=chatgpt.com"), "chatgpt");
  assert.equal(detectAiSource("", "?utm_source=perplexity"), "perplexity");
  assert.equal(detectAiSource("https://www.google.com/", ""), null);
  assert.equal(detectAiSource("not-a-valid-url", ""), null);
  assert.equal(detectAiSource("", ""), null);
});

test("main.tsx mounts Analytics before App so window.va is ready for initial effects", () => {
  const mainTsx = fs.readFileSync(path.join(clientDir, "src", "main.tsx"), "utf8");
  const analyticsIdx = mainTsx.indexOf("<Analytics");
  const appIdx = mainTsx.indexOf("<App");
  assert.ok(analyticsIdx !== -1 && appIdx !== -1);
  assert.ok(analyticsIdx < appIdx, "<Analytics /> must render before <App />");
});

test("geoAnalytics queues ai_referral_landing even before window.va is initialized and preserves attribution", async (t) => {
  const store = new Map();
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  const prevSessionStorage = globalThis.sessionStorage;

  const mockWindow = {
    location: { search: "", pathname: "/about" },
  };
  globalThis.window = mockWindow;
  globalThis.document = { referrer: "https://chatgpt.com/" };
  globalThis.sessionStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => {
      store.set(k, String(v));
    },
  };

  t.after(() => {
    globalThis.window = prevWindow;
    globalThis.document = prevDocument;
    globalThis.sessionStorage = prevSessionStorage;
  });

  const { trackAiReferralOnce, trackBoardCreated, trackFeedbackSubmitted } = await import(
    "../src/utils/geoAnalytics.ts"
  );

  trackAiReferralOnce();
  trackAiReferralOnce(); // Should not fire a duplicate landing event
  trackBoardCreated(false);
  trackFeedbackSubmitted();

  const events = (mockWindow.vaq || []).filter((entry) => entry[0] === "event");
  assert.equal(events.length, 3, `Expected 3 queued events, got ${events.length}`);
  assert.deepEqual(
    events.map((e) => ({ name: e[1].name, data: e[1].data })),
    [
      { name: "ai_referral_landing", data: { source: "chatgpt", path: "/about" } },
      { name: "board_created", data: { visible: false, aiSource: "chatgpt" } },
      { name: "feedback_submitted", data: { aiSource: "chatgpt" } },
    ]
  );
});
