# Almost Formal SEO — keyword map and audit notes (18 December 2026)

## Evidence used
- Live crawl of almostformal.shop (98 sitemap URLs: 9 static, 8 collections, 66 products, 15 blog posts).
- Live catalogue API: 66 ties, 51 in stock, 15 sold, sale prices Rs 400–1,600; patterns: geometric 19, striped 14, paisley 11, novelty 11, floral 8; colours: black 15 (+1 black in title), red 16, blue 12.
- Google autocomplete (Pakistan, en) public-demand signals — what people actually type:
  "ties in pakistan" → imported / branded / best / online ties in pakistan, ties price in pakistan, men ties, silk ties;
  "black tie pakistan" → plain black tie, black tie online, black tie price;
  "maroon tie pakistan" → burgundy tie, maroon tie price;
  "best tie pakistan" → best tie brands / shops in pakistan, tie price, tie manufacturers;
  "vintage ties pakistan" → no further suggestions (real but low-volume niche);
  "wedding tie pakistan" / "formal tie pakistan" → no suggestions (weak exact demand; wedding intent shows inside paisley/colour searches instead).
- Competitor SERPs: NeckTies.pk (exact-match domain, huge catalogue, colour/pattern collection pages with long copy + FAQs, COD), Eminent (Rs 1,499 flat, 180 reviews), Threaditionz (Rs 2,500–2,800, Lahore), Ubuy (import marketplace).
- No Ahrefs/SEMrush account is connected, so no search-volume or keyword-difficulty numbers are claimed anywhere. Autocomplete + SERP evidence only.

## Keyword → URL map (one intent per page)
| Intent | URL | Notes |
|---|---|---|
| vintage ties in Pakistan / one-of-one neckties | `/` | Brand + niche head term; low volume, low competition, ownable |
| buy men's ties online in Pakistan / ties price in Pakistan | `/shop` | Transactional head term; price/condition/COD visible |
| paisley ties Pakistan | `/shop/paisley` | Competitor-proven; 11 in catalogue |
| black ties for men in Pakistan / black tie price | `/shop/black-ties` | NEW 18 Dec — 16 ties, strong autocomplete demand, page was missing |
| burgundy / maroon tie Pakistan | `/shop/burgundy` | Title now covers maroon (autocomplete synonym) |
| wedding ties Pakistan | `/shop/wedding-ties` | Barat/Walima angle in copy |
| office ties / interview tie | `/shop/office-ties` | |
| striped / floral / geometric / navy ties Pakistan | `/shop/striped` etc. | |
| novelty / fun ties Pakistan | `/shop/novelty-ties` | NEW 18 Dec — 11 ties, no page before |
| specific colour+pattern tie | `/product/[slug]` | Title/description now carry live price, width, length, COD |
| necktie price in Pakistan | `/blog/necktie-price-guide-pakistan` | Already indexed; keep prices refreshed |
| which tie colour with navy/black suit, how to tie a knot | `/blog/*` guides | Thin (~300 words); expand to 800+ with product links |
| best tie brands in Pakistan | future guide | Do NOT claim "#1/top brand" in titles until reviews + rankings support it; publish an honest comparison guide after indexing is healthy |

## Fixes shipped in this branch
- Keyword-first titles/meta descriptions on home, shop, all collections, blog index and every static page (4 pages had no meta description at all).
- Collection intros rewritten from 45–66 character poetic lines to full keyword/COD descriptions; visible FAQ + FAQPage schema on every collection.
- New collections: black ties, novelty ties (sitemap picks them up automatically).
- Internal linking: footer had zero links — now shop/help/brand columns sitewide; homepage shop-by-style section; collection cross-links; blog articles link to shop/collections.
- Schema: Organization+WebSite graph with contact point; CollectionPage/ItemList on /shop; Product schema gains brand, sku, colour, UsedCondition, seller; FAQPage on /faq from shared data.
- `public/llms.txt` for AI search engines with verified brand facts (no silk claim — material is unverified for all 66 ties).
- Product meta descriptions now include the live sale price.

## Blockers outside this repo (owner/account actions)
1. **www.almostformal.shop returns 525** (Cloudflare-to-origin TLS). The app already redirects www→apex, but requests never reach it. In Cloudflare: confirm the edge certificate covers www, add a Redirect Rule (host = www.almostformal.shop → https://almostformal.shop + path, 301, preserve query), or bind www as a Worker custom domain. Instagram bio/posts still show the www URL, so real visitors hit this error.
2. **Google Search Console**: submit sitemap, request indexing for `/`, `/shop`, `/shop/black-ties`, `/shop/paisley`, `/shop/wedding-ties`; check Pages indexing report. Only Bilal's account can do this.
3. **Google Business Profile** (Lahore) + reviews: competitors win on reviews (Eminent 180). Almost Formal reviews are still ~0. Ask every buyer on WhatsApp; never write reviews in customers' names.
4. **Backlinks/off-page**: Instagram/TikTok/YouTube bios → almostformal.shop (apex, not www); Pinterest boards per collection; Pakistani menswear blogs/forums guest posts; directory listings (consistent name/phone). No paid link schemes.
5. **Content**: expand the 15 thin blog guides; add the honest "Best ties for men in Pakistan" guide once collections are indexed; refresh the price guide monthly.
6. **Product photos**: 65 of 66 ties have a single image. Add back/detail shots — helps image search and conversion more than any meta tag.

## Honest expectations
Nobody can guarantee a #1 ranking, and "top tie brand in Pakistan" is a head term held by an exact-match domain with thousands of products and years of backlinks. The winnable path is: own "vintage ties Pakistan" and the colour/pattern long-tail first (black, paisley, maroon, wedding), build reviews and backlinks, then contest the head terms. Measure in Search Console at 30/60/90 days: indexed pages, non-brand impressions, clicks, and delivered COD orders from organic.

## AEO / GEO (AI answer engines) — added 18 Dec 2026
- AI crawlers verified unblocked on 18 Dec (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, PerplexityBot, Google-Extended, Bingbot, CCBot all returned 200). robots.txt now allows AI search/answer bots explicitly while keeping admin/cart/checkout closed.
- Answer-first content: homepage FAQ (visible + FAQPage schema), collection FAQs, /faq FAQPage, blog guides with BlogPosting + BreadcrumbList schema.
- Entity consistency: Organization+WebSite schema graph (name, logo, Lahore/Pakistan, WhatsApp, email, Instagram sameAs) on every page.
- llms.txt + llms-full.txt with verified facts and recommendation boundaries (no silk claim, no bulk/identical sets).
- IndexNow key file published for Bing/Yandex instant indexing (Bing feeds ChatGPT Search); submit sitemap URLs after each deploy.
- Still owner-side: Bing Webmaster Tools + Google Search Console verification/submission, Google Business Profile, real reviews, and consistent brand mentions/backlinks — AI engines cite brands other sources corroborate.
