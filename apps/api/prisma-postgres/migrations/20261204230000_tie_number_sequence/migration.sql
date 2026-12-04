ALTER TABLE "StoreSettings" ADD COLUMN "nextTieNumber" INTEGER NOT NULL DEFAULT 1;
UPDATE "StoreSettings" SET "nextTieNumber" = COALESCE((
  SELECT MAX(SUBSTRING("sku" FROM 8)::INTEGER) + 1
  FROM "Product" WHERE "sku" ~ '^AF-TIE-[0-9]+$'
), 1);
