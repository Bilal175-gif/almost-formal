"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Heart, Plus, ArrowRight, Search, Eye, Minus } from "lucide-react";
import type { Product } from "../../../packages/shared";
import { money, salePrice } from "../../../packages/shared";
import { api } from "@/lib/api";
import { productImageUrl, productImageSrcSet, useUnavailableImage } from "@/lib/cloudinary-image";
import { useStore } from "@/lib/store";
import { Star, Smile } from "./doodles";
import { ErrorBox, Modal } from "./ui";
type ProductList = {
  products: Product[];
  total: number;
  pages: number;
  page: number;
};
export function ProductCard({
  product: p,
  index = 0,
  eagerImage = index < 2,
}: {
  product: Product;
  index?: number;
  eagerImage?: boolean;
}) {
  const s = useStore();
  const [quick, setQuick] = useState(false);
  const wished = s.wishlist.includes(p.id);
  const imageUrl = p.images[0]?.url.startsWith("/images/instagram/")
    ? p.images[0].url.replace("-0.webp", "-thumb.webp")
    : p.images[0]?.url;
  return (
    <>
      <article className={`product-card ${p.stock === 0 ? "sold" : ""}`}>
        <div className="product-image">
          <Link href={`/product/${p.slug}`}>
            <img
              src={productImageUrl(imageUrl, 640)}
              srcSet={productImageSrcSet(imageUrl, [240, 400, 640, 800])}
              onError={useUnavailableImage}
              sizes="(max-width: 600px) calc(50vw - 24px), (max-width: 850px) calc(50vw - 40px), (max-width: 1200px) 30vw, 380px"
              alt={p.images[0]?.alt || p.title}
              loading={eagerImage ? "eager" : "lazy"}
              decoding="async"
              width={384}
              height={512}
            />
          </Link>
          <button
            className={`wish-button ${wished ? "wished" : ""}`}
            onClick={() => s.toggleWish(p.id)}
            aria-label={`${wished ? "Remove" : "Save"} ${p.title} ${wished ? "from" : "to"} wishlist`}
            aria-pressed={wished}
          >
            <Heart size={21} fill={wished ? "currentColor" : "none"} />
          </button>
          {p.stock === 0 && <span className="sold-label">Sold</span>}
          {p.stock === 1 && <span className="stock-label">Only 1</span>}
          {p.discountPercent > 0 && <span className="discount-label">{p.discountPercent}% OFF</span>}
          <button
            className="quick-view"
            onClick={() => setQuick(true)}
            aria-label={`Quick view ${p.title}`}
          >
            <Eye size={16} /> Quick look
          </button>
        </div>
        <div className="product-info">
          <Link href={`/product/${p.slug}`}>{p.title}</Link>
          <div>
            <strong>{p.discountPercent > 0 && <del>{money(p.price)}</del>} {money(salePrice(p))}</strong>
            <button
              className="add-button"
              aria-label={`Add ${p.title} to bag`}
              onClick={() => s.add(p)}
              disabled={!p.stock}
            >
              {p.stock ? "Add to Bag" : "Sold"}
            </button>
          </div>
        </div>
      </article>
      <Modal
        open={quick}
        onClose={() => setQuick(false)}
        label={p.title}
        className="quick-modal"
      >
        <img
          src={productImageUrl(p.images[0]?.url, 960)}
          srcSet={productImageSrcSet(p.images[0]?.url, [480, 960, 1280])}
          onError={useUnavailableImage}
          sizes="(max-width: 600px) 90vw, 480px"
          alt={p.title}
        />
        <div>
          <span className="eyebrow">
            CURATED FIND
          </span>
          <h2>{p.title}</h2>
          <h3>{p.discountPercent > 0 && <del>{money(p.price)}</del>} {money(salePrice(p))}</h3>
          <p>{p.description}</p>
          <p>{p.conditionNote}</p>
          <button
            className="button full"
            disabled={!p.stock}
            onClick={() => {
              setQuick(false);
              s.add(p);
            }}
          >
            {p.stock ? "Add to Bag" : "Sold"}
            <Plus size={19} />
          </button>
          <Link
            className="text-link"
            href={`/product/${p.slug}`}
            onClick={() => setQuick(false)}
          >
            All the little details <ArrowRight size={16} />
          </Link>
        </div>
      </Modal>
    </>
  );
}
export function ProductSkeletons() {
  return (
    <div className="product-grid" role="status" aria-label="Loading products">
      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="product-skeleton">
          <div />
          <span />
          <span />
        </div>
      ))}
    </div>
  );
}
export function Featured({ initial }: { initial?: ProductList }) {
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ["featured"],
    queryFn: () => api<ProductList>("/products?limit=16&inStock=true"),
    initialData: initial,
    initialDataUpdatedAt: 0,
    staleTime: 300000,
  });
  return (
    <section className="featured paper">
      <div className="section-heading">
        <div>
          <span className="eyebrow">HANDPICKED. NEVER ORDINARY.</span>
          <h2>
            Featured finds
            <Star />
          </h2>
        </div>
        <Link className="text-link" href="/shop">
          Shop all ties <ArrowRight size={18} />
        </Link>
      </div>
      {isPending ? (
        <ProductSkeletons />
      ) : error && !data ? (
        <ErrorBox message={error.message} retry={() => void refetch()} />
      ) : (
        <div className="product-grid">
          {data?.products.slice(0, 16).map((p, i) => (
            <ProductCard
              key={p.id}
              product={p}
              index={i}
              eagerImage={i === 0}
            />
          ))}
        </div>
      )}
      <div className="featured-bottom">
        <span className="handwriting">
          Here today. Someone else’s tomorrow.
        </span>
        <Link className="button outline" href={data && data.pages > 1 ? "/shop?page=2" : "/shop"}>
          See more ties <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  );
}
export function MobileDiscovery() {
  return (
    <div className="mobile-discovery">
      <Link className="search-input" href="/shop">
        <Search size={18} />
        <span>Search ties…</span>
      </Link>
    </div>
  );
}
export function Collection({ wishlist = false, initial, initialPage = 1 }: { wishlist?: boolean; initial?: ProductList; initialPage?: number }) {
  const params = useSearchParams();
  const router = useRouter();
  const s = useStore();
  const [search, setSearch] = useState(params.get("search") || "");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const sort = params.get("sort") || "newest";
  const page = Math.max(1, Number(params.get("page") || initialPage) || 1);
  const filters = useQuery({
    queryKey: ["product-filters"],
    queryFn: () => api<{ colors: string[]; patterns: string[] }>("/product-filters"),
    enabled: !wishlist,
  });
  const searchMounted = useRef(false);
  useEffect(() => { setSearch(params.get("search") || ""); }, [params]);
  const setFilter = useCallback((key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value); else next.delete(key);
    next.delete("page");
    router.push(`${wishlist ? "/wishlist" : "/shop"}${next.size ? `?${next}` : ""}`);
  }, [params, router, wishlist]);
  const pageUrl = (number: number) => {
    const next = new URLSearchParams(params.toString());
    if (number > 1) next.set("page", String(number)); else next.delete("page");
    return `/shop${next.size ? `?${next}` : ""}`;
  };
  useEffect(() => {
    if (!searchMounted.current) {
      searchMounted.current = true;
      return;
    }
    const t = setTimeout(() => {
      if (search !== (params.get("search") || "")) setFilter("search", search);
    }, 300);
    return () => clearTimeout(t);
  }, [search, params, setFilter]);
  const query = new URLSearchParams(params.toString());
  query.set("page", String(page));
  query.set("limit", wishlist ? "100" : "16");
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["products", query.toString()],
    queryFn: () => api<ProductList>(`/products?${query}`),
    initialData: !wishlist && page === initialPage && !params.toString() ? initial : undefined,
  });
  const products = wishlist
    ? data?.products.filter((p) => s.wishlist.includes(p.id))
    : data?.products;
  return (
    <section
      className={`collection paper ${wishlist ? "wishlist-collection" : ""}`}
    >
      <div className="collection-main">
        <div className="collection-heading">
          <div>
            {!wishlist && <span className="collection-kicker">ONE OF ONE</span>}
            <h1>
              {wishlist
                ? "Saved for your next story."
                : "Shop Patterned Neckties"}
              <Star />
            </h1>
            <p>
              {wishlist
                ? "The pieces that caught your eye."
                : "Standout ties. When it’s gone, it’s gone."}
            </p>
          </div>
        </div>
        <div className="shop-toolbar">
          <label className="search-input">
            <Search size={17} />
            <input
              aria-label="Search collection"
              placeholder="Search the good stuff…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button aria-label="Clear search" onClick={() => setSearch("")}>
                <Minus size={17} />
              </button>
            )}
          </label>
          <label className="sort-label">
            <span className="sr-only">Sort products</span>
            <select
              value={sort}
              onChange={(e) => setFilter("sort", e.target.value === "newest" ? "" : e.target.value)}
            >
              <option value="newest">Sort by: Featured</option>
              <option value="price-asc">Price: Low to high</option>
              <option value="price-desc">Price: High to low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </label>
        </div>
        {!wishlist && <>
          <div className="occasion-chips" aria-label="Shop by occasion">
            {(["Wedding", "Office", "Gift", "Statement"] as const).map((label) => <button key={label} type="button" className={params.get("occasion") === label.toLowerCase() ? "active" : ""} onClick={() => setFilter("occasion", params.get("occasion") === label.toLowerCase() ? "" : label.toLowerCase())}>{label}</button>)}
          </div>
          <button className="mobile-filter-button button outline" type="button" onClick={() => setFiltersOpen(true)}>Filters {Array.from(["color", "pattern", "priceRange", "inStock"]).filter((key) => params.has(key)).length || ""}</button>
          <div className={`shop-filters ${filtersOpen ? "open" : ""}`} role="region" aria-label="Shop filters">
            <div className="shop-filters-head"><strong>Find your tie</strong><button type="button" onClick={() => setFiltersOpen(false)} aria-label="Close filters">Close</button></div>
            <label>Colour family<select value={params.get("color") || ""} onChange={(e) => setFilter("color", e.target.value)}><option value="">All colours</option>{filters.data?.colors.map((color) => <option key={color} value={color}>{color}</option>)}</select></label>
            <label>Pattern<select value={params.get("pattern") || ""} onChange={(e) => setFilter("pattern", e.target.value)}><option value="">All patterns</option>{filters.data?.patterns.map((pattern) => <option key={pattern} value={pattern}>{pattern}</option>)}</select></label>
            <label>Price<select value={params.get("priceRange") || ""} onChange={(e) => setFilter("priceRange", e.target.value)}><option value="">Any price</option><option value="under-750">Under Rs. 750</option><option value="750-1000">Rs. 750–1,000</option><option value="over-1000">Over Rs. 1,000</option></select></label>
            <label className="shop-stock-toggle"><input type="checkbox" checked={params.get("inStock") === "true"} onChange={(e) => setFilter("inStock", e.target.checked ? "true" : "")} /> Hide sold out</label>
            <button type="button" className="text-link" onClick={() => { setSearch(""); router.push("/shop"); }}>Clear filters</button>
            <button type="button" className="button mobile-show-ties" onClick={() => setFiltersOpen(false)}>Show {data?.total ?? ""} ties</button>
          </div>
        </>}
        {isPending ? (
          <ProductSkeletons />
        ) : error ? (
          <ErrorBox message={error.message} retry={() => void refetch()} />
        ) : products?.length ? (
          <>
            <div className="product-grid">
              {products.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
            <div className="pagination">
              {data && data.pages > 1 && (
                <div>
                  {page === 1 ? <span className="page-button disabled">Previous</span> : <Link className="page-button" href={pageUrl(page - 1)}>Previous</Link>}
                  <span>
                    {page} / {data.pages}
                  </span>
                  {page === data.pages ? <span className="page-button disabled">Next</span> : <Link className="page-button" href={pageUrl(page + 1)}>Next</Link>}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="empty-state">
            <Smile />
            <h2>
              {wishlist
                ? "Your next favourite is out there."
                : "No finds this time."}
            </h2>
            <p>
              {wishlist
                ? "Tap the heart on any piece to save it here."
                : "Try another search to find your next tie."}
            </p>
            {wishlist ? (
              <Link className="button" href="/shop">
                Explore the drop
              </Link>
            ) : (
              <button className="button" onClick={() => { setSearch(""); router.push("/shop"); }}>
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
