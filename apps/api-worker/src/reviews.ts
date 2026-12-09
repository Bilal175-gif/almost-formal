import { z } from "zod";
import { all, ApiError, first, id, json, run, type D1Database } from "./db";

const reviewInput = z.object({
  customerName: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(80),
  rating: z.number().int().min(1).max(5),
  reviewText: z.string().trim().min(20).max(1500),
  productSlug: z.string().regex(/^[a-z0-9-]+$/).nullable().optional(),
});
const adminInput = reviewInput.extend({
  approved: z.boolean(),
  photoUrl: z.url().refine((value) => new URL(value).protocol === "https:", "Use an HTTPS image URL.").nullable().optional(),
});

type ReviewRow = {
  id: string; customer_name: string; city: string; rating: number; review_text: string;
  product_slug: string | null; photo_url: string | null; approved: number; created_at: string;
  product_title: string | null;
};

const present = (row: ReviewRow) => ({
  id: row.id,
  customerName: row.customer_name,
  city: row.city,
  rating: row.rating,
  reviewText: row.review_text,
  productSlug: row.product_slug,
  productTitle: row.product_title,
  photoUrl: row.photo_url,
  approved: Boolean(row.approved),
  createdAt: row.created_at,
});

const select = 'SELECT r.*, p."title" AS product_title FROM "Review" r LEFT JOIN "Product" p ON p."slug" = r."product_slug"';

async function ensureProduct(db: D1Database, slug: string | null | undefined) {
  if (!slug) return;
  const product = await first<{ id: string }>(db, 'SELECT "id" FROM "Product" WHERE "slug" = ? AND "archived" = 0', slug);
  if (!product) throw new ApiError(400, "Choose a tie from the store.");
}

export async function publicReviews(db: D1Database, url: URL) {
  const slug = url.searchParams.get("productSlug");
  if (slug && !/^[a-z0-9-]+$/.test(slug)) throw new ApiError(400, "Invalid product.");
  const rows = await all<ReviewRow>(db, `${select} WHERE r."approved" = 1${slug ? ' AND r."product_slug" = ?' : ""} ORDER BY r."created_at" DESC LIMIT 200`, ...(slug ? [slug] : []));
  const distribution = [1, 2, 3, 4, 5].map((rating) => rows.filter((row) => row.rating === rating).length);
  const average = rows.length ? Number((rows.reduce((sum, row) => sum + row.rating, 0) / rows.length).toFixed(1)) : null;
  return json({ reviews: rows.map(present), total: rows.length, average, distribution });
}

export async function submitReview(db: D1Database, input: unknown) {
  const data = reviewInput.parse(input);
  await ensureProduct(db, data.productSlug);
  await run(db, 'INSERT INTO "Review" ("id", "customer_name", "city", "rating", "review_text", "product_slug", "photo_url", "approved", "created_at") VALUES (?, ?, ?, ?, ?, ?, NULL, 0, ?)', id(), data.customerName, data.city, data.rating, data.reviewText, data.productSlug || null, new Date().toISOString());
  return json({ message: "Thank you. Your review is awaiting approval." }, 201);
}

export async function adminReviews(db: D1Database) {
  return json((await all<ReviewRow>(db, `${select} ORDER BY r."created_at" DESC LIMIT 500`)).map(present));
}

export async function addAdminReview(db: D1Database, adminId: string, input: unknown) {
  const data = adminInput.parse(input);
  await ensureProduct(db, data.productSlug);
  const reviewId = id();
  const now = new Date().toISOString();
  await db.batch([
    db.prepare('INSERT INTO "Review" ("id", "customer_name", "city", "rating", "review_text", "product_slug", "photo_url", "approved", "created_at") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(reviewId, data.customerName, data.city, data.rating, data.reviewText, data.productSlug || null, data.photoUrl || null, Number(data.approved), now),
    db.prepare('INSERT INTO "AuditLog" ("id", "adminId", "action", "target", "createdAt") VALUES (?, ?, ?, ?, ?)').bind(id(), adminId, "review.create", reviewId, now),
  ]);
  return json({ id: reviewId }, 201);
}

export async function updateAdminReview(db: D1Database, adminId: string, reviewId: string, input: unknown) {
  const data = adminInput.partial().parse(input);
  const before = await first<{ id: string }>(db, 'SELECT "id" FROM "Review" WHERE "id" = ?', reviewId);
  if (!before) throw new ApiError(404, "Review not found.");
  await ensureProduct(db, data.productSlug);
  const mapping = { customerName: "customer_name", city: "city", rating: "rating", reviewText: "review_text", productSlug: "product_slug", photoUrl: "photo_url", approved: "approved" } as const;
  const entries = Object.entries(data) as Array<[keyof typeof mapping, unknown]>;
  if (!entries.length) return json({ ok: true });
  const now = new Date().toISOString();
  await db.batch([
    db.prepare(`UPDATE "Review" SET ${entries.map(([key]) => `"${mapping[key]}" = ?`).join(", ")} WHERE "id" = ?`).bind(...entries.map(([key, value]) => key === "approved" ? Number(value) : value), reviewId),
    db.prepare('INSERT INTO "AuditLog" ("id", "adminId", "action", "target", "createdAt") VALUES (?, ?, ?, ?, ?)').bind(id(), adminId, "review.update", reviewId, now),
  ]);
  return json({ ok: true });
}

export async function deleteAdminReview(db: D1Database, adminId: string, reviewId: string) {
  const now = new Date().toISOString();
  const result = await run(db, 'DELETE FROM "Review" WHERE "id" = ?', reviewId);
  if (result.meta.changes !== 1) throw new ApiError(404, "Review not found.");
  await run(db, 'INSERT INTO "AuditLog" ("id", "adminId", "action", "target", "createdAt") VALUES (?, ?, ?, ?, ?)', id(), adminId, "review.delete", reviewId, now);
  return json({ ok: true });
}
