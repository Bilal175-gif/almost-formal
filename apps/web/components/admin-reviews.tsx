"use client";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

type Review = { id: string; customerName: string; city: string; rating: number; reviewText: string; productSlug: string | null; photoUrl: string | null; approved: boolean; createdAt: string };
const blank = { customerName: "", city: "", rating: 5, reviewText: "", productSlug: "", photoUrl: "", approved: false };
export function AdminReviews({ csrf }: { csrf: string }) {
  const cache = useQueryClient();
  const reviews = useQuery({ queryKey: ["admin-reviews"], queryFn: () => api<Review[]>("/admin/reviews") });
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState(blank);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(id?: string) {
    setBusy(true); setError("");
    try { await api(id ? `/admin/reviews/${id}` : "/admin/reviews", { method: id ? "PATCH" : "POST", headers: { "x-csrf-token": csrf }, body: JSON.stringify({ ...draft, productSlug: draft.productSlug || null, photoUrl: draft.photoUrl || null }) }); await cache.invalidateQueries({ queryKey: ["admin-reviews"] }); setEditing(null); setDraft(blank); }
    catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }
  async function action(review: Review, operation: "approve" | "hide" | "delete") {
    if (operation === "delete" && !window.confirm("Delete this review permanently?")) return;
    setBusy(true); setError("");
    try { await api(`/admin/reviews/${review.id}`, { method: operation === "delete" ? "DELETE" : "PATCH", headers: { "x-csrf-token": csrf }, body: operation === "delete" ? undefined : JSON.stringify({ approved: operation === "approve" }) }); await cache.invalidateQueries({ queryKey: ["admin-reviews"] }); }
    catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }
  const start = (review?: Review) => { setEditing(review?.id || "new"); setDraft(review ? { customerName: review.customerName, city: review.city, rating: review.rating, reviewText: review.reviewText, productSlug: review.productSlug || "", photoUrl: review.photoUrl || "", approved: review.approved } : blank); setError(""); };
  return <section className="admin-reviews"><div className="admin-reviews-head"><div><h2>Customer reviews</h2><p>Read submissions before publishing. Only approved reviews appear on the store.</p></div><button className="button" onClick={() => start()}>Add review</button></div>{error && <p role="alert" className="error-box">{error}</p>}
    {editing && <form className="review-form admin-review-form" onSubmit={(e) => { e.preventDefault(); void save(editing === "new" ? undefined : editing); }}><h3>{editing === "new" ? "Add a real review" : "Edit review"}</h3><div className="review-form-grid"><label>Customer name<input required minLength={2} maxLength={80} value={draft.customerName} onChange={(e) => setDraft({ ...draft, customerName: e.target.value })} /></label><label>City<input required minLength={2} maxLength={80} value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} /></label></div><div className="review-form-grid"><label>Rating<select value={draft.rating} onChange={(e) => setDraft({ ...draft, rating: Number(e.target.value) })}>{[1,2,3,4,5].map((n) => <option key={n} value={n}>{n} stars</option>)}</select></label><label>Tie slug (optional)<input value={draft.productSlug} onChange={(e) => setDraft({ ...draft, productSlug: e.target.value })} /></label></div><label>Review<textarea required minLength={20} maxLength={1500} rows={5} value={draft.reviewText} onChange={(e) => setDraft({ ...draft, reviewText: e.target.value })} /></label><label>Customer photo URL (optional)<input type="url" value={draft.photoUrl} onChange={(e) => setDraft({ ...draft, photoUrl: e.target.value })} /></label><label><input type="checkbox" checked={draft.approved} onChange={(e) => setDraft({ ...draft, approved: e.target.checked })} /> Approved for publication</label><div className="admin-review-actions"><button className="button" disabled={busy}>Save review</button><button type="button" className="button outline" onClick={() => setEditing(null)}>Cancel</button></div></form>}
    {reviews.isPending ? <p>Loading reviews…</p> : reviews.error ? <p role="alert">{reviews.error.message}</p> : reviews.data?.length ? reviews.data.map((review) => <article className="admin-review-card" key={review.id}><div><strong>{review.customerName}</strong> · {review.city} · {review.rating} ★ · {review.productSlug || "Store review"}<span className={review.approved ? "review-approved" : "review-pending"}>{review.approved ? "Published" : "Pending"}</span></div><p>{review.reviewText}</p>{review.photoUrl && <a href={review.photoUrl} target="_blank" rel="noreferrer">Customer photo ↗</a>}<div className="admin-review-actions"><button className="button outline" disabled={busy} onClick={() => void action(review, review.approved ? "hide" : "approve")}>{review.approved ? "Hide" : "Approve"}</button><button className="button outline" onClick={() => start(review)}>Edit</button><button className="button outline" disabled={busy} onClick={() => void action(review, "delete")}>Delete</button></div></article>) : <p>No reviews submitted yet.</p>}
  </section>;
}
