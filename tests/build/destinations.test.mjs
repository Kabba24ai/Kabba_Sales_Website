// Links that leave a page must reach a working destination. Run after the build:
//   npm run build && npm run check:dist
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const dist = fileURLToPath(new URL("../../dist", import.meta.url));
const assets = join(dist, "assets");
const bundle = readdirSync(assets).filter((f) => f.endsWith(".js")).map((f) => readFileSync(join(assets, f), "utf8")).join("\n");

test("the live demo opens Rent 'n King, not the retired Capstone Rentals site", () => {
  assert.ok(!bundle.includes("capstonerentals.kabba.io"), "no link to capstonerentals.kabba.io (no longer resolves)");
  assert.ok(bundle.includes("https://rentnking.com/"), "the live demo opens https://rentnking.com/");
});

test("no page offers the kabba.com address, which cannot receive mail", () => {
  assert.ok(!/@kabba\.com\b/.test(bundle), "no @kabba.com address in the app");
  for (const f of readdirSync(dist).filter((n) => n.endsWith(".html"))) {
    assert.ok(!/@kabba\.com\b/.test(readFileSync(join(dist, f), "utf8")), `${f} has no @kabba.com address`);
  }
});
