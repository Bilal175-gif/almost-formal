import assert from "node:assert/strict";
import test from "node:test";
import nextConfig from "../apps/web/next.config.ts";

test("alternate host and HTTP requests have permanent canonical redirects", async () => {
  const redirects = await nextConfig.redirects?.();
  assert.ok(redirects);

  const canonicalRules = redirects.filter(
    (rule) => rule.destination === "https://almostformal.shop/:path*",
  );
  assert.equal(canonicalRules.length, 3);
  assert.ok(canonicalRules.every((rule) => rule.permanent));

  assert.ok(
    canonicalRules.some((rule) =>
      rule.has?.some(
        (condition) =>
          condition.type === "host" &&
          condition.value === "www.almostformal.shop",
      ),
    ),
  );
  assert.ok(
    canonicalRules.some((rule) =>
      rule.has?.some(
        (condition) =>
          condition.type === "header" &&
          condition.key === "x-forwarded-proto" &&
          condition.value === "http",
      ),
    ),
  );
  assert.ok(
    canonicalRules.some((rule) =>
      rule.has?.some(
        (condition) =>
          condition.type === "header" &&
          condition.key === "cf-visitor" &&
          condition.value === '.*"scheme":"http".*',
      ),
    ),
  );
});
