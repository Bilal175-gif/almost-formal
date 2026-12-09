"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { api } from "@/lib/api";
import { Modal } from "./ui";

type Review = { id: string; customerName: string; city: string; rating: number; reviewText: string; productSlug: string | null; productTitle: string | null; photoUrl: string | null; createdAt: string };
type ReviewResponse = { reviews: Review[]; total: number; average: number | null; distribution: number[] };
const empty: ReviewResponse = { reviews: [], total: 0, average: null, distribution: [0, 0, 0, 0, 0] };
const stars = (rating: number) => <span className="review-stars" aria-label={`${rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, i) => i < rating ? "★" : "☆").join("")}</span>;

export function ReviewsWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<ReviewResponse>(empty);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState(0);
  const [sort, setSort] = useState("newest");
  const [writing, setWriting] = useState(false);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [rating, setRating] = useState(5);
  const slug = pathname.startsWith("/product/") ? decodeURIComponent(pathname.split("/")[2] || "") : "";
  useEffect(() => { if (!open) return; let active = true; setLoading(true); setError(""); api<ReviewResponse>(`/reviews${slug ? `?productSlug=${encodeURIComponent(slug)}` : ""}`).then((result) => { if (active) setData(result); }).catch((e) => { if (active) setError((e as Error).message); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, [open, slug]);
  const shown = data.reviews.filter((review) => !filter || review.rating === filter).sort((a, b) => sort === "highest" ? b.rating - a.rating : sort === "lowest" ? a.rating - b.rating : b.createdAt.localeCompare(a.createdAt));
  return <>
    <button type="button" className="reviews-tab" onClick={() => { setOpen(true); setWriting(false); setSent(false); setFilter(0); }} aria-label="Open customer reviews"><span aria-hidden="true">★</span> Reviews</button>
    <Modal open={open} onClose={() => setOpen(false)} label="Customer reviews" className="reviews-dialog">
      <div className="reviews-head"><div><p className="reviews-eyebrow">ALMOST FORMAL</p><h2>{slug ? "Tie reviews" : "Customer reviews"}</h2><p>Real words from our customers.</p></div><button className="button" type="button" onClick={() => { setWriting(true); setSent(false); }}>Write a review</button></div>
      {loading ? <p>Loading reviews…</p> : error ? <p role="alert">{error}</p> : <div className="reviews-layout">
        <aside className="reviews-summary"><div className={`reviews-score ${data.average === null ? "reviews-score-empty" : ""}`}>{data.average === null ? "No rating yet" : data.average.toFixed(1)}</div>{data.average !== null && stars(Math.round(data.average))}<p>{data.total} {data.total === 1 ? "review" : "reviews"}</p>{[5,4,3,2,1].map((n) => <button key={n} type="button" className={`review-bar ${filter === n ? "active" : ""}`} onClick={() => setFilter(filter === n ? 0 : n)} aria-label={`Show ${n} star reviews`}><span>{n} ★</span><span className="review-track"><i style={{ width: `${data.total ? data.distribution[n-1] / data.total * 100 : 0}%` }} /></span><span>{data.distribution[n-1]}</span></button>)}<p className="reviews-note">Reviews are published after moderation. Ratings reflect approved submissions only.</p></aside>
        <div className="reviews-list"><div className="reviews-toolbar"><strong>{filter ? `${filter}-star reviews` : "All reviews"}</strong><select aria-label="Sort reviews" value={sort} onChange={(e) => setSort(e.target.value)}><option value="newest">Newest first</option><option value="highest">Highest rated</option><option value="lowest">Lowest rated</option></select></div>{shown.length ? shown.map((review) => <article className="review-card" key={review.id}>{stars(review.rating)}<h3>{review.customerName}</h3><p className="review-meta">{review.city} · {new Date(review.createdAt).toLocaleDateString("en-PK", { year: "numeric", month: "short", day: "numeric" })}{review.productTitle ? ` · ${review.productTitle}` : ""}</p><p>{review.reviewText}</p>{review.photoUrl && <img src={review.photoUrl} alt={`Photo shared by ${review.customerName}`} loading="lazy" />}</article>) : <div className="reviews-empty"><span aria-hidden="true">✦</span><h3>{filter ? "No reviews at this rating yet" : "Your story could be the first"}</h3><p>{filter ? "Choose another rating to see customer stories." : "Bought an Almost Formal tie? Tell us what you think."}</p><button className="button outline" type="button" onClick={() => { setWriting(true); setSent(false); }}>Write a review</button></div>}</div>
      </div>}
      {writing && <div className="review-form-wrap"><h3>Write your review</h3>{sent ? <p role="status">Thank you. Your review was submitted and will appear after approval.</p> : <form className="review-form" onSubmit={async (e) => { e.preventDefault(); const form = e.currentTarget; const values = new FormData(form); setBusy(true); setError(""); try { await api("/reviews", { method: "POST", body: JSON.stringify({ customerName: values.get("name"), city: values.get("city"), rating, reviewText: values.get("reviewText"), productSlug: slug || null }) }); setSent(true); form.reset(); } catch (err) { setError((err as Error).message); } finally { setBusy(false); } }}><div className="review-form-grid"><label>Your name<input name="name" minLength={2} maxLength={80} required /></label><label>City<input name="city" minLength={2} maxLength={80} required /></label></div><fieldset><legend>Your rating</legend><div className="review-rating-picker">{[1,2,3,4,5].map((n) => <button key={n} type="button" aria-label={`${n} stars`} aria-pressed={rating === n} onClick={() => setRating(n)}>{n <= rating ? "★" : "☆"}</button>)}</div></fieldset><label>Your review<textarea name="reviewText" minLength={20} maxLength={1500} rows={5} required placeholder="Tell us about the tie, how it looked, or the occasion…" /></label><p className="reviews-note">Please share your genuine experience. Your name, city and review will be public after approval.</p>{error && <p role="alert">{error}</p>}<button className="button" disabled={busy}>{busy ? "Submitting…" : "Submit review"}</button></form>}</div>}
    </Modal>
  </>;
}
