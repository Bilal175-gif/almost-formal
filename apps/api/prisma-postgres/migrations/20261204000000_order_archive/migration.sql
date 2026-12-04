ALTER TABLE "Order" ADD COLUMN "archivedAt" TIMESTAMP(3);
CREATE INDEX "Order_archivedAt_createdAt_idx" ON "Order"("archivedAt", "createdAt");
