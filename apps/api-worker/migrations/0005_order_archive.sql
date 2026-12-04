ALTER TABLE "Order" ADD COLUMN "archivedAt" DATETIME;
CREATE INDEX "Order_archivedAt_createdAt_idx" ON "Order"("archivedAt", "createdAt");
