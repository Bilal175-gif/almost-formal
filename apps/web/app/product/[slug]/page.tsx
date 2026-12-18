import { ProductDetail } from "@/components/product-detail";
import { product } from "@/lib/catalog-server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { productStructuredData } from "@/lib/product-seo";
import { salePrice } from "../../../../../packages/shared";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await product(slug);
  if (!p) return { title: "Tie not found", robots: { index: false } };
  return {
    title: `${p.title}${p.width ? `, ${p.width} cm` : ""} — Tie for Men in Pakistan`,
    description: `${p.title} for Rs ${Math.round(salePrice(p) / 100).toLocaleString("en-PK")}. ${p.condition} condition${p.width ? `, ${p.width} cm wide` : ""}${p.length ? `, ${p.length} cm long` : ""}. One of one — ${p.stock ? "available with COD across Pakistan" : "sold out"} at Almost Formal.`,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { type: "website", url: `/product/${p.slug}`, title: p.title, description: p.description, images: p.images[0] ? [{ url: p.images[0].url, alt: p.images[0].alt || p.title }] : [] },
  };
}
export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = await product(slug);
  if (!p) notFound();
  const jsonLd = productStructuredData(p);
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} /><ProductDetail slug={slug} initial={p} /></>;
}
