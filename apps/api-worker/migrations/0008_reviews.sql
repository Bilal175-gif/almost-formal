CREATE TABLE "Review" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "customer_name" TEXT NOT NULL,
  "city" TEXT NOT NULL,
  "rating" INTEGER NOT NULL CHECK ("rating" BETWEEN 1 AND 5),
  "review_text" TEXT NOT NULL,
  "product_slug" TEXT,
  "photo_url" TEXT,
  "approved" INTEGER NOT NULL DEFAULT 0 CHECK ("approved" IN (0, 1)),
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "Review_approved_created_idx" ON "Review" ("approved", "created_at" DESC);
CREATE INDEX "Review_product_slug_approved_idx" ON "Review" ("product_slug", "approved");
