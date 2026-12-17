import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const terms = date => readFileSync(
  new URL(`../src/app/agenpaz/terms/pilot-${date}/page.tsx`, import.meta.url),
  "utf8",
);

test("each consent version points to its own permanent, non-indexed page", () => {
  for (const date of ["2026-11-29", "2026-12-12", "2026-12-17"]) {
    const page = terms(date);
    assert.ok(page.includes(`<code>terms-pilot-${date}</code>`));
    assert.ok(page.includes(`canonical: "https://pivota.cc/agenpaz/terms/pilot-${date}"`));
    assert.match(page, /robots: \{ index: false, follow: false \}/);
  }
});

test("the new pilot terms change only the maximum clause, preserving prior approvals", () => {
  const clauses = date => [...terms(date).matchAll(/<li>([\s\S]*?)<\/li>/g)]
    .map(([, text]) => text.replace(/\s+/g, " ").trim());
  const original = clauses("2026-11-29");
  const current = clauses("2026-12-12");
  const maximum = original.findIndex(text => text.includes("The maximum amount."));
  assert.ok(maximum >= 0);
  assert.match(original[maximum], /US\$30/);
  assert.doesNotMatch(terms("2026-12-12"), /\$\s*30\b/);
  assert.match(current[maximum], /maximum for each purchase before you approve/);
  assert.match(current[maximum], /limited to the maximum you approve/);
  assert.deepEqual(current.filter((_, i) => i !== maximum), original.filter((_, i) => i !== maximum));
});

test("the all-markets terms change only the rights, currency and market clauses", () => {
  const clauses = date => [...terms(date).matchAll(/<li>([\s\S]*?)<\/li>/g)]
    .map(([, text]) => text.replace(/\s+/g, " ").trim());
  const before = clauses("2026-12-12");
  const after = clauses("2026-12-17");
  const page = terms("2026-12-17");
  assert.doesNotMatch(page, /US dollars only|US stores|US addresses/);
  assert.match(page, /markets we have enabled for the pilot/);
  assert.match(page, /consumer protection law/);
  const changed = ["Your approval.", "Where it works."];
  const keep = list => list.filter(text => !changed.some(c => text.includes(c)) && !text.includes("<strong>Currency.</strong>"));
  assert.equal(after.length, before.length + 1);
  assert.equal(after.filter(text => text.includes("<strong>Currency.</strong>")).length, 1);
  assert.deepEqual(keep(after), keep(before));
});
