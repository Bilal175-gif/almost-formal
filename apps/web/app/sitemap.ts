import type { MetadataRoute } from "next";
import { catalog } from "@/lib/catalog-server";
import { serverApi } from "@/lib/server-api";
import { collections } from "@/lib/collections";

const host = "https://almostformal.shop";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = ["", "/shop", "/our-story", "/blog", "/faq", "/care-guide", "/contact", "/shipping-policy", "/returns-policy"];
  let posts: { slug: string; updatedAt: string }[] = [];
  try { const response = await serverApi("/blog"); if (response.ok) posts = await response.json(); } catch {}
  const first = await catalog(1, 100);
  const products = [...(first?.products || [])];
  if (first && first.pages > 1) {
    for (let page = 2; page <= first.pages; page++) {
      const batch = await catalog(page, 100);
      if (batch) products.push(...batch.products);
    }
  }
  return [
    ...staticPaths.map((path) => ({ url: `${host}${path}`, lastModified: new Date("2026-12-09") })),
    ...Object.entries(collections).map(([slug, collection]) => {
      const latest = products.filter(collection.matches).map((product) => product.updatedAt || product.createdAt).filter(Boolean).sort().at(-1);
      return { url: `${host}/shop/${slug}`, lastModified: latest || new Date("2026-12-09") };
    }),
    ...products.map((p) => ({ url: `${host}/product/${p.slug}`, lastModified: p.updatedAt || p.createdAt || new Date("2026-12-09") })),
    ...posts.map((p) => ({ url: `${host}/blog/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
