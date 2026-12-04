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

  assert.ok(Array.isArray(config.headers));
  const headerSources = config.headers.map((h) => h.source);
  assert.ok(headerSources.includes("/robots.txt"));
  assert.ok(headerSources.includes("/sitemap.xml"));
  assert.ok(headerSources.includes("/llms.txt"));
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
