"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Heart,
  Ruler,
  ScanLine,
  Layers,
  BadgeCheck,
  ArrowLeft,
  Plus,
  Package,
  ChevronLeft,
  ChevronRight,
  Minus,
} from "lucide-react";
import { api } from "@/lib/api";
import { productImageUrl, productImageSrcSet, useUnavailableImage } from "@/lib/cloudinary-image";
import { useStore } from "@/lib/store";
import { type Product, money, salePrice } from "../../../packages/shared";
import { ErrorBox, Modal } from "./ui";
import { ArrowDoodle } from "./doodles";
import { ProductCard, ProductSkeletons } from "./products";
export function ProductDetail({ slug, initial }: { slug: string; initial: Product }) {
  const s = useStore();
  const router = useRouter();
  const [selected, setSelected] = useState(0);
  const [zoom, setZoom] = useState(false);
  const touchX = useRef<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const {
    data: p,
    error,
    isPending,
    refetch,
  } = useQuery({
    queryKey: ["product", slug],
    queryFn: () => api<Product>(`/products/${slug}`),
    initialData: initial,
  });
  const { data: related } = useQuery({
    queryKey: ["related", slug],
    queryFn: () => api<{ products: Product[] }>("/products?limit=100"),
  });
  if (isPending)
    return (
      <section className="product-page paper">
        <ProductSkeletons />
      </section>
    );
  if (error || !p)
    return (
      <section className="product-page paper">
        <ErrorBox
          message={error?.message || "Product not found."}
          retry={() => void refetch()}
        />
        <Link href="/shop" className="text-link">
          Back to shop
        </Link>
      </section>
    );
  return (
    <section className="product-page paper">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/shop">
          <ArrowLeft size={14} />
        </Link>
        <Link href="/shop">The good finds</Link>
        <span>/</span>
        <span>{p.title}</span>
      </nav>
      <div className="product-detail">
        <div className="product-gallery">
          <div className="product-mobile-badge">{p.stock > 0 ? p.stock === 1 ? "Only one available" : `${p.stock} available` : "Sold out"}</div>
          <div className="thumbnails">
            {p.images.map((img, i) => (
              <button
                key={img.id}
                className={selected === i ? "active" : ""}
                onClick={() => setSelected(i)}
                aria-label={`View photo ${i + 1}`}
                aria-pressed={selected === i}
              >
                <img src={productImageUrl(img.url, 160)} alt={img.alt} onError={useUnavailableImage} />
              </button>
            ))}
          </div>
          <div className="product-main-image" onTouchStart={(event) => { touchX.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={(event) => {
            if (p.images.length < 2 || touchX.current === null) return;
            const endX = event.changedTouches[0]?.clientX;
            if (endX === undefined) return;
            const delta = endX - touchX.current;
            if (Math.abs(delta) > 50) setSelected((current) => (current + (delta < 0 ? 1 : p.images.length - 1)) % p.images.length);
            touchX.current = null;
          }}>
            <button type="button" className="product-zoom-trigger" aria-label={`Zoom photo ${selected + 1} of ${p.title}`} onClick={() => setZoom(true)}><img
              src={productImageUrl(p.images[selected]?.url || p.images[0]?.url, 1200)}
              srcSet={productImageSrcSet(p.images[selected]?.url || p.images[0]?.url, [480, 800, 1200, 1600])}
              onError={useUnavailableImage}
              sizes="(max-width: 850px) 90vw, 50vw"
              alt={p.images[selected]?.alt || p.title}
              width={384}
              height={512}
            /></button>
            <button
              className={`wish-button ${s.wishlist.includes(p.id) ? "wished" : ""}`}
              onClick={() => s.toggleWish(p.id)}
              aria-label={`${s.wishlist.includes(p.id) ? "Unsave" : "Save"} ${p.title}`}
              aria-pressed={s.wishlist.includes(p.id)}
            >
              <Heart
                fill={s.wishlist.includes(p.id) ? "currentColor" : "none"}
              />
            </button>
            {p.stock === 1 && (
              <div className="one-note">
                ONE
                <br />
                OF
                <br />
                ONE
                <ArrowDoodle />
              </div>
            )}
            {p.images.length > 1 && <div className="gallery-controls">
              <button aria-label="Previous photo" onClick={() => setSelected((selected - 1 + p.images.length) % p.images.length)}><ChevronLeft /></button>
              <span>{p.images.map((image, i) => <button key={image.id} className={selected === i ? "active" : ""} aria-label={`View photo ${i + 1}`} aria-pressed={selected === i} onClick={() => setSelected(i)} />)}</span>
              <button aria-label="Next photo" onClick={() => setSelected((selected + 1) % p.images.length)}><ChevronRight /></button>
            </div>}
          </div>
        </div>
        <div className="product-detail-copy">
          <span className="eyebrow">THE DETAIL THAT MAKES THE LOOK.</span>
          <h1>{p.title}</h1>
          {p.stock === 0 && <span className="detail-sold-label">Sold — one of one</span>}
          <p className="product-price">{p.discountPercent > 0 && <><del>{money(p.price)}</del> <span>{p.discountPercent}% off</span> </>}{money(salePrice(p))}</p>
          <p className="subtle">COD available · Delivery charges shown at checkout · 2 ties unlock free delivery</p>
          {p.discountPercent > 0 && <div className="product-sale-strip"><strong>{p.discountPercent}% OFF</strong><span>Special price on this find</span></div>}
          {p.stock > 0 && <div className="product-quantity"><span>Quantity</span><button aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={15} /></button><strong>{Math.min(quantity, p.stock)}</strong><button aria-label="Increase quantity" disabled={quantity >= p.stock} onClick={() => setQuantity(Math.min(p.stock, quantity + 1))}><Plus size={15} /></button></div>}
          <div className="tags">
            <span>Curated find</span>
            <span>{p.condition} Condition</span>
            {p.era && <span>{p.era}</span>}
          </div>
          <div className="product-specs">
            {p.length > 0 && (
              <div>
                <Ruler />
                <span>
                  Length: {p.length} cm ({(p.length / 2.54).toFixed(0)} in)
                </span>
              </div>
            )}
            {p.width > 0 && (
              <div>
                <ScanLine />
                <span>
                  Width: {p.width} cm ({(p.width / 2.54).toFixed(1)} in)
                </span>
              </div>
            )}
            {p.material && <div>
              <Layers />
              <span>Material: {p.material}</span>
            </div>}
            <div>
              <BadgeCheck />
              <span>Condition: {p.conditionNote}</span>
            </div>
            <div>
              <Package />
              <span>
                {p.stock > 0
                  ? "In stock"
                  : "Sold — found a new home"}
              </span>
            </div>
          </div>
          <div className="detail-note">
            TIE
            <br />
            IT
            <br />
            RIGHT.
          </div>
          <p className="product-description">{p.description}</p>
          <div className="product-actions">
            <button
              className="button full"
              disabled={p.stock < 1}
              onClick={() => { for (let i = 0; i < Math.min(quantity, p.stock); i++) s.add(p); }}
            >
              {p.stock ? "Add to Bag" : "Sold"}
              {p.stock > 0 && <Plus size={20} />}
            </button>
            <button
              className="button outline full"
              disabled={p.stock < 1}
              onClick={() => {
                for (let i = 0; i < Math.min(quantity, p.stock); i++) s.add(p);
                s.setCart(false);
                router.push("/checkout");
              }}
            >
              Buy now
            </button>
            <p className="subtle">
              Delivery charge and full total are shown before you place the
              order.
            </p>
          </div>
          <div className="product-details-extra">
            <details>
              <summary>The little details & visible flaws</summary>
              <p>{p.flaws}</p>
              <p>
                {p.era ? `Era: ${p.era}.` : "Curated find, inspected and photographed with care."}
              </p>
            </details>
            <details>
              <summary>Delivery & returns</summary>
              <p>
                Cash on delivery and online payment by bank transfer or wallet
                are available. For bank transfer or wallet, confirm your order
                on WhatsApp at +92 320 8893136 to receive payment details
                privately. Delivery charges are shown before ordering.
              </p>
              <Link className="text-link" href="/shipping-policy">
                Shipping policy
              </Link>{" "}
              ·{" "}
              <Link className="text-link" href="/returns-policy">
                Returns policy
              </Link>
            </details>
            <details>
              <summary>A little care goes a long way</summary>
              <p>
                Untie gently after wearing, roll or hang loosely, and keep away
                from direct sunlight. For delicate fabric, consult a
                professional cleaner.
              </p>
              <Link href="/care-guide" className="text-link">
                Read the care guide
              </Link>
            </details>
          </div>
        </div>
      </div>
      <Modal open={zoom} onClose={() => setZoom(false)} label={`Zoomed photo of ${p.title}`} className="product-zoom-modal"><img src={productImageUrl(p.images[selected]?.url, 1600)} alt={p.images[selected]?.alt || p.title} onError={useUnavailableImage} /></Modal>
      <div className="product-sticky-bar">
        <strong>{money(salePrice(p))}</strong>
        <button className="button" disabled={p.stock < 1} onClick={() => s.add(p)}>{p.stock ? "Add to Bag" : "Sold"}</button>
        <a className="button outline" href={`https://wa.me/923208893136?text=${encodeURIComponent(p.stock ? `Hi Almost Formal, I would like to order ${p.title}: https://almostformal.shop/product/${p.slug}` : `Hi Almost Formal, can you suggest a tie similar to ${p.title}? https://almostformal.shop/product/${p.slug}`)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      </div>
      {related && (
        <section className="related">
          <h2>You may also like</h2>
          <div className="product-grid">
            {related.products
              .filter((x) => x.id !== p.id)
              .sort((a, b) => {
                const score = (x: Product) => (x.stock > 0 ? 4 : 0) + (x.pattern === p.pattern ? 2 : 0) + (x.color === p.color ? 1 : 0);
                return score(b) - score(a);
              })
              .slice(0, 4)
              .map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
          </div>
        </section>
      )}
    </section>
  );
}
