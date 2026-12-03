# Search and commerce baseline — 3 December 2026

Scope: review branch `seo-price-consistency-20261203`. No production deployment or account changes.

## Live observations before changes

Direct HTTP checks of `https://almostformal.shop` returned 200 for `/`, `/shop`, `/shop?page=2`, `/robots.txt`, `/sitemap.xml`, four sampled product URLs, shipping and returns. An unknown product returned 404. Sitemap parsed as XML with 60 URLs: 48 products, four shop pages and eight other pages. Raw `/shop` HTML contained product anchors and a page 2 self-canonical. Homepage raw HTML had no H1 because `Hero` is defined but not rendered. The Journal has no confirmed published articles. The first four product Offers published base prices of PKR 2,000, 1,600, 1,300 and 1,600; discounted storefront prices for those products were PKR 1,000, 800, 650 and 960. Product social metadata inherited the generic cup image.

`http://almostformal.shop/` returned 200 without redirect. `https://www.almostformal.shop/` returned 525. These are Cloudflare/TLS configuration issues; the repository cannot guarantee a one-hop redirect until the www hostname has valid TLS. No DNS or CDN change was made.

The live robots file has `User-Agent: *` with public content allowed and admin, cart, checkout, wishlist, order tracking and API paths disallowed. It has no separate Googlebot, OAI-SearchBot or GPTBot group. Public crawling is therefore allowed under the wildcard rule; actual bot fetch success and indexing remain unverified. `/shop?page=1` was 200 before this branch.

## Repository map

Next.js 16 frontend in `apps/web`, Cloudflare Worker API in `apps/api-worker`, shared pricing in `packages/shared`, D1 inventory and prices in `Product`. A legacy Node/Prisma API exists in `apps/api`. Product and shop pages render server-provided HTML; client queries refresh it. Checkout recalculates totals from the database and rejects insufficient stock. The production workflow is manual (`.github/workflows/cloudflare-production.yml`). No GA4/GTM/pixel or consent manager was found, so funnel events were not added without a consent policy and analytics destination. The previous production workflow run failed on an invalid Cloudflare API token.

## Implemented in this branch

- Shared `salePrice` now guards invalid discounts and is used by both checkout backends, admin, catalog, cart and PDP. The database stores an integer discount percentage, not a timed sale, so active/expired sale dates cannot be modeled without schema and owner rules.
- Product JSON-LD uses the effective PKR price, real image URLs and actual stock. Visible product breadcrumbs now have matching `BreadcrumbList`. PDP social preview uses the product image.
- `/shop?page=1` permanently redirects to `/shop`; page 2 Previous links to `/shop`. Homepage now has one visible H1 and a direct shop link.

Example generated Offer for a product stored at PKR 1,600 with a 50% discount and one unit in stock:

```json
{"@type":"Offer","url":"https://almostformal.shop/product/brown-abstract-geometry-tie","priceCurrency":"PKR","price":"800.00","availability":"https://schema.org/InStock"}
```

This is an example of the code output from the sampled historical data, not a claim that today's live inventory or price still has those values.

## Keyword to URL map

| Intent | URL |
| --- | --- |
| Patterned neckties online in Pakistan | `/shop` |
| One-of-one patterned neckties in Pakistan | `/` |
| Specific tie model, color or pattern | `/product/[slug]` |
| Tie care | `/care-guide` |

No paisley collection or styling guides were published: catalog counts alone do not establish enough stable in-stock selection, and measured styling examples and original photos need owner review. Avoid publishing thin or invented pages.

## Owner and account actions

1. In Cloudflare, ensure `www.almostformal.shop` is covered by an active edge certificate and resolves to Cloudflare. Add a permanent redirect rule for `http://almostformal.shop/*`, `http://www.almostformal.shop/*`, and `https://www.almostformal.shop/*` to `https://almostformal.shop/$1`, preserving path and query. Test all three with `curl -I` for one hop, 301/308, valid TLS and no loop before disabling any old rule. Roll back the new redirect rule if a loop or certificate error appears.
2. Supply Search Console **Performance → Search results** exports for Pakistan, Web, last 3 and 12 months, dimensions Query and Page; **Pages indexing** export; **URL Inspection** for home, shop, page 2 and representative PDPs. Supply Merchant Center Diagnostics and product feed details if one exists. No connected account access was available here.
3. Confirm actual dispatch times, COD coverage and approved returns terms before adding them beside purchase buttons. Supply approved photos/facts for the two proposed styling guides and stable inventory evidence for a paisley collection.
4. Define analytics destination, consent mode/policy and transaction reporting. Separate placed COD orders from delivered/paid orders; report index coverage, Pakistan non-brand impressions/clicks/CTR, view-to-cart and checkout conversion, delivered COD orders, RTO, returns and acquisition cost. No ranking, traffic or uplift was fabricated.

## Deployment verification and rollback

Before deployment, run the repository typecheck, focused pricing test and Cloudflare build in an apostrophe-free checkout path. After a separately approved deployment, check live HTML canonical/H1, Product Offer price against visible and cart prices for discounted/regular/sold items, sitemap XML, robots, `/shop?page=1` redirect, product OG image, and a safe checkout entry without placing an order. Run Rich Results Test and Search Console URL Inspection; neither is marked passed here. Roll back the frontend Worker version if live checks fail; restore the prior application commit if needed. Recheck any API deployment or migration separately.
