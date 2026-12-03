import test from "node:test";
import assert from "node:assert/strict";
import { salePrice, type Product } from "../packages/shared/index.ts";
import { productStructuredData } from "../apps/web/lib/product-seo.ts";

const product: Product = {
  id: "1", slug: "test-tie", sku: "AF-1", title: "Patterned tie", description: "A patterned tie.",
  price: 160000, discountPercent: 50, stock: 1, pattern: "Geometric", color: "Brown",
  condition: "Good", conditionNote: "Minor wear", flaws: "None noted", length: 140, width: 7,
  material: null, era: null, category: "Tie", featured: false, archived: false,
  images: [{ id: "image", url: "/images/tie-1.webp", alt: "Brown tie", position: 0 }],
};

test("effective price handles regular, discounted, and invalid discounts", () => {
  assert.equal(salePrice({ price: 160000, discountPercent: 0 }), 160000);
  assert.equal(salePrice(product), 80000);
  assert.equal(salePrice({ price: 1001, discountPercent: 50 }), 501);
  for (const discountPercent of [-1, 100, 1.5, Number.NaN]) {
    assert.equal(salePrice({ price: 160000, discountPercent }), 160000);
  }
});

test("Product offer matches effective price and stock", () => {
  const [discounted, breadcrumb] = productStructuredData(product);
  assert.equal(discounted.offers.price, "800.00");
  assert.equal(discounted.offers.availability, "https://schema.org/InStock");
  assert.deepEqual(discounted.image, ["https://almostformal.shop/images/tie-1.webp"]);
  assert.equal(breadcrumb.itemListElement[0].item, "https://almostformal.shop/shop");
  assert.equal(productStructuredData({ ...product, discountPercent: 0 })[0].offers.price, "1600.00");
  assert.equal(productStructuredData({ ...product, stock: 0 })[0].offers.availability, "https://schema.org/OutOfStock");
});
