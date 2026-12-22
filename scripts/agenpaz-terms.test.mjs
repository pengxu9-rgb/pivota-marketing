import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// The service left its pilot with the 2026-12-22 versions: no "pilot" in the address, the version name or the text.
const slug = date => (date < "2026-12-22" ? `pilot-${date}` : date);
const page = (kind, date) => readFileSync(
  new URL(`../src/app/agenpaz/${kind}/${slug(date)}/page.tsx`, import.meta.url),
  "utf8",
);
const terms = date => page("terms", date);
const privacy = date => page("privacy", date);

test("each consent version points to its own permanent, non-indexed page", () => {
  for (const date of ["2026-11-29", "2026-12-12", "2026-12-17", "2026-12-22"]) {
    const page = terms(date);
    assert.ok(page.includes(`<code>terms-${slug(date)}</code>`));
    assert.ok(page.includes(`canonical: "https://pivota.cc/agenpaz/terms/${slug(date)}"`));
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

// Every line of a page's list: the innermost items, so a changed line never hides behind its parent.
const lines = page => [...page.matchAll(/<li>((?:(?!<li>)[\s\S])*?)<\/li>/g)]
  .map(([, text]) => text.replace(/\{" "\}/g, " ").replace(/\s+/g, " ").trim());

test("each privacy version points to its own permanent, non-indexed page", () => {
  for (const date of ["2026-11-29", "2026-12-22"]) {
    const page = privacy(date);
    assert.ok(page.includes(`<code>privacy-${slug(date)}</code>`));
    assert.ok(page.includes(`canonical: "https://pivota.cc/agenpaz/privacy/${slug(date)}"`));
    assert.match(page, /robots: \{ index: false, follow: false \}/);
  }
});

test("the 2026-12-22 terms change only the pilot wording and the saved-card sentence", () => {
  const before = lines(terms("2026-12-17"));
  const after = lines(terms("2026-12-22"));
  const heading = line => line.match(/<strong>(.*?)<\/strong>/)[1];
  assert.doesNotMatch(terms("2026-12-22"), /pilot|\btest\b|\binvite/i);
  assert.equal(after.length, before.length);
  assert.deepEqual(
    after.flatMap((line, i) => (line === before[i] ? [] : [heading(line)])),
    ["Who we are.", "Your card.", "Where it works.", "Changes and limits."],
  );
  const at = name => after.findIndex(line => heading(line) === name);
  const undo = (name, now, then) => assert.equal(after[at(name)].replace(now, then), before[at(name)]);
  undo("Your card.", ", and by your other agents in the same browser if you let it remember your card", "");
  undo("Where it works.", "we have enabled.", "we have enabled for the pilot.");
  undo("Changes and limits.", "Changes and limits.</strong> The service", "Pilot terms.</strong> This is a test: the service");
  assert.ok(before[at("Who we are.")].endsWith(after[at("Who we are.")].split("(“we”). ")[1]));
});

test("the 2026-12-22 privacy notice changes only the lines about the saved card", () => {
  const old = lines(privacy("2026-11-29"));
  const current = lines(privacy("2026-12-22"));
  assert.doesNotMatch(privacy("2026-12-22"), /pilot/i);
  assert.deepEqual(
    old.filter(line => !current.includes(line)).map(line => line.slice(0, 32)),
    ["Which agent started the purchase"],
  );
  const news = current.filter(line => !old.includes(line));
  assert.equal(news.length, 3);
  assert.match(news[0], /^Your card’s brand and last four digits/);
  assert.match(news[1], /^Which agent started the purchase, .* or to this browser if you let it remember your card\./);
  assert.match(news[2], /^A random code in a cookie, .* 180 days .* “Don’t remember” or “Not you\?”/);
});
