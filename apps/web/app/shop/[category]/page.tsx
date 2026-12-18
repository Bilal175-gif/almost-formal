import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { catalog } from "@/lib/catalog-server";
import { collections } from "@/lib/collections";
import { ProductCard } from "@/components/products";
import type { Product } from "../../../../../packages/shared";

type Props = { params: Promise<{ category: string }> };
const host = "https://almostformal.shop";

async function products(): Promise<Product[]> {
  const first = await catalog(1, 100);
  if (!first) return [];
  const all = [...first.products];
  for (let page = 2; page <= first.pages; page++) {
    const next = await catalog(page, 100);
    if (next) all.push(...next.products);
  }
  return all;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const collection = collections[category];
  if (!collection) return { title: "Collection not found", robots: { index: false } };
  return {
    title: collection.title,
    description: collection.intro,
    alternates: { canonical: `/shop/${category}` },
    openGraph: { title: collection.title, description: collection.intro, url: `/shop/${category}` },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const collection = collections[category];
  if (!collection) notFound();
  const matches = (await products()).filter(collection.matches);
  const url = `${host}/shop/${category}`;
  const faqs = [
    [`Where can I buy ${collection.title.toLowerCase()} online?`,
     `You can buy them at Almost Formal (almostformal.shop). Every tie is one of one, handpicked in Lahore, with cash on delivery and delivery across Pakistan. The price and condition on each product page belong to that exact piece.`],
    [`How much do ${collection.title.toLowerCase()} cost in Pakistan?`,
     `Prices depend on the individual piece and its condition. Each listing on this page shows its current price in Pakistani rupees, and the delivery charge is shown at checkout before you place your order.`],
    [`What if the tie I like is sold out?`,
     `Sold ties stay visible with a Sold label, but they cannot be ordered again because each piece is one of one. Browse the other ties in this collection or explore another style below.`],
  ];
  const schema = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Shop", item: `${host}/shop` },
      { "@type": "ListItem", position: 2, name: collection.title, item: url },
    ] },
    { "@context": "https://schema.org", "@type": "ItemList", name: collection.title, url, numberOfItems: matches.length, itemListElement: matches.map((product, index) => ({
      "@type": "ListItem", position: index + 1, name: product.title, url: `${host}/product/${product.slug}`,
    })) },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([question, answer]) => ({
      "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer },
    })) },
  ];
  const others = Object.entries(collections).filter(([slug]) => slug !== category);
  return <section className="collection-page paper">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <nav aria-label="Breadcrumb" className="breadcrumbs"><Link href="/shop">Shop</Link><span>/</span><span>{collection.title}</span></nav>
    <header><span className="eyebrow">ONE OF ONE · ALMOST FORMAL</span><h1>{collection.title}</h1><p>{collection.intro}</p></header>
    {matches.length ? <div className="product-grid">{matches.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div> : <div className="empty-state"><p>There are no ties in this collection right now.</p><Link className="button" href="/shop">See all ties</Link></div>}
    <div className="collection-page-copy">{collection.copy.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
    <div className="collection-page-copy">
      <h2>{collection.title} — common questions</h2>
      {faqs.map(([question, answer]) => <div key={question}><h3>{question}</h3><p>{answer}</p></div>)}
      <h2>Explore more ties in Pakistan</h2>
      <p>{others.map(([slug, other], index) => <span key={slug}>{index > 0 ? " · " : ""}<Link className="text-link" href={`/shop/${slug}`}>{other.title}</Link></span>)}</p>
    </div>
    <Link className="text-link" href="/shop">Browse all men&apos;s ties online in Pakistan</Link>
  </section>;
}
