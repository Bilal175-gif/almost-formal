import { type Product, salePrice } from "../../../packages/shared";

const origin = "https://almostformal.shop";

export function productStructuredData(product: Product) {
  const url = `${origin}/product/${product.slug}`;
  const image = product.images.map(({ url: source }) => new URL(source, origin).href);
  return [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.title,
      description: product.description,
      image,
      sku: product.sku || undefined,
      url,
      offers: {
        "@type": "Offer",
        url,
        priceCurrency: "PKR",
        price: (salePrice(product) / 100).toFixed(2),
        availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Shop", item: `${origin}/shop` },
        { "@type": "ListItem", position: 2, name: product.title, item: url },
      ],
    },
  ];
}
