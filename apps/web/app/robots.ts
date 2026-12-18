import type { MetadataRoute } from "next";

// AEO/GEO: AI answer engines (ChatGPT Search, Perplexity, Claude, Gemini,
// Bing Copilot) can only cite pages their crawlers may read. Allow the
// search/answer bots explicitly; private and transactional paths stay closed
// for every crawler.
const disallow = ["/admin", "/cart", "/checkout", "/wishlist", "/order-tracking", "/api/"];
const aiSearchBots = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      ...aiSearchBots.map((userAgent) => ({ userAgent, allow: "/", disallow })),
    ],
    sitemap: "https://almostformal.shop/sitemap.xml",
    host: "https://almostformal.shop",
  };
}
