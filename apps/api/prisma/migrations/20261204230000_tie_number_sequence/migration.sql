ALTER TABLE "StoreSettings" ADD COLUMN "nextTieNumber" INTEGER NOT NULL DEFAULT 1;
UPDATE "StoreSettings" SET "nextTieNumber" = COALESCE((
  SELECT MAX(CAST(SUBSTR("sku", 8) AS INTEGER)) + 1
  FROM "Product" WHERE "sku" GLOB 'AF-TIE-[0-9]*'
), 1);
