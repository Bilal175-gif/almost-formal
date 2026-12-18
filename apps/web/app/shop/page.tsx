import { Suspense } from "react";
import { Collection, ProductSkeletons } from "@/components/products";
import { catalog } from "@/lib/catalog-server";
import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const params = await searchParams;
  const page = Number(params.page || 1);
  const filtered = Object.keys(params).some((key) => key !== "page");
  return {
    title: "Buy Men's Ties Online in Pakistan — Vintage & Patterned",
    description: "Buy men's ties online in Pakistan: one-of-one vintage paisley, striped, floral, black and wedding ties with honest condition notes, COD and delivery nationwide.",
    alternates: { canonical: Number.isInteger(page) && page > 1 && !filtered ? `/shop?page=${page}` : "/shop" },
    robots: { index: !filtered, follow: true },
    openGraph: {
      title: "Buy Men's Ties Online in Pakistan | Almost Formal",
      description: "One-of-one vintage and patterned neckties for men, handpicked in Lahore. Cash on delivery across Pakistan.",
      url: "/shop",
    },
  };
}
export default async function Shop({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  if (params.page === "1" && Object.keys(params).length === 1) permanentRedirect("/shop");
  const page = Math.max(1, Number(params.page || 1) || 1);
  const initial = await catalog(page, 16);
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Men's Ties Online in Pakistan",
    url: "https://almostformal.shop/shop",
    isPartOf: { "@id": "https://almostformal.shop/#website" },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: initial?.total ?? 0,
      itemListElement: (initial?.products || []).map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: product.title,
        url: `https://almostformal.shop/product/${product.slug}`,
      })),
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <Suspense fallback={<ProductSkeletons />}>
        <Collection initial={initial || undefined} initialPage={page} />
      </Suspense>
    </>
  );
}
