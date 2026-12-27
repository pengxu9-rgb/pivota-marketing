import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const guide = read("content/agents.md");
const index = read("public/llms.txt");
const firstCall = read("src/app/developers/first-call/page.tsx");

test("the starting points cover all three guides and retain the detailed developer docs", () => {
  const start = index.split("## Products and access")[0];
  for (const host of ["pivota.cc", "merchant.pivota.cc", "developer.pivota.cc"]) {
    assert.ok(start.includes(`(https://${host}/agents.md)`), host);
  }
  for (const link of ["https://developer.pivota.cc/llms.txt", "https://pivota.cc/#contact",
    "https://pivota.cc/developers/first-call#product-link"]) {
    for (const document of [index, guide]) assert.ok(document.includes(link), link);
  }
});

test("integration choices link to both public portals and the guide list offers their Markdown", () => {
  const lines = guide.split("\n");
  const choices = lines.filter(line => line.startsWith("| "));
  const resources = lines.filter(line => line.startsWith("- "));
  for (const host of ["developer.pivota.cc", "merchant.pivota.cc"]) {
    const url = `https://${host}/agents`;
    assert.ok(choices.some(row => row.includes(`](${url})`)), url);
    assert.ok(resources.some(item => item.includes(`](${url}.md)`)), url + ".md");
  }
});

test("guide links use public portal destinations and existing local pages and sections", () => {
  const portalLinks = new Set([
    "https://developer.pivota.cc/agents", "https://developer.pivota.cc/agents.md", "https://developer.pivota.cc/llms.txt",
    "https://merchant.pivota.cc/agents", "https://merchant.pivota.cc/agents.md", "https://merchant.pivota.cc/signup",
  ]);
  const pages = new Map([
    ["/", read("src/components/ContactSection.tsx")],
    ["/developers/first-call", firstCall],
    ["/developers/merchpaz", read("src/app/developers/merchpaz/page.tsx") + read("src/app/developers/merchpaz/OfferDemo.tsx")],
  ]);
  const links = [...guide.matchAll(/\]\(([^)]+)\)/g)];
  assert.ok(links.length > 0);
  for (const [, href] of links) {
    const url = new URL(href);
    if (href === "mailto:contact@pivota.cc" || portalLinks.has(href)) continue;
    assert.equal(url.origin, "https://pivota.cc", href);
    assert.ok(!url.username && !url.password && !url.search, href);
    assert.doesNotMatch(url.pathname, /^\/(dashboard|share|orders|api-keys)\b/);
    if (url.pathname === "/llms.txt") continue;
    const page = pages.get(url.pathname) ?? read("src/app" + url.pathname + "/page.tsx");
    if (url.hash) assert.ok(page.includes(`id="${url.hash.slice(1)}"`), href);
  }
});

test("guide states buyer approval, order confirmation and the same markets as go-live", () => {
  assert.match(guide, /Only the buyer can approve/);
  assert.match(guide, /`completed` from `get_order`/);
  assert.match(guide, /Sandbox orders earn nothing/);
  const markets = [...firstCall.matchAll(/name: "([^"]+)", country: "([A-Z]{2})", currency:/g)];
  assert.ok(markets.length > 0);
  for (const [, name, code] of markets) assert.ok(guide.includes(code === "US" ? "the US" : name));
  assert.doesNotMatch(read("src/lib/schema.ts"), /"Worldwide"/);
});

test("UCP storefront and agentic pilot credentials are distinguished", () => {
  for (const text of [index, firstCall, read("src/app/developers/protocols/page.tsx")]) {
    assert.match(text, /OAuth bearer token alone where supported/);
    assert.match(text, /agentic[ _]checkout.{0,30}pilot[\s\S]{0,200}X-Agent-User-JWT/);
    assert.doesNotMatch(text, /(?:requires|needs) OAuth buyer identity/);
  }
  const ucp = firstCall.split('id="protocol-merchants"')[1].split("</details>")[0];
  assert.match(ucp, /X-Agent-User-JWT[\s\S]{0,100}<code>sid<\/code>/);
  assert.match(ucp, /OAuth token has no session claim[\s\S]{0,100}Mcp-Session-Id/);
});

const offers = read("src/app/developers/merchpaz/page.tsx");
const simulator = read("src/app/developers/merchpaz/OfferDemo.tsx");
const section = (source, id) => {
  const start = source.indexOf(`<section id="${id}"`);
  assert.notEqual(start, -1, id);
  return source.slice(start, source.indexOf("</section>", start))
    .replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
};

test("the guide and index point to all four public answers", () => {
  for (const path of ["/developers/first-call#product-link", "/developers/merchpaz#api",
    "/merchant-onboarding", "/developers/merchpaz#cps"]) {
    for (const text of [guide, index]) assert.ok(text.includes(`(https://pivota.cc${path})`), path);
  }
});

test("product-link checkout distinguishes the store fallback from following a pending order", () => {
  const answer = section(firstCall, "product-link");
  assert.match(answer, /\.example\/products\/[^ ]+\?variant=901.*prepare_purchase.*variant 901/);
  assert.match(answer, /ineligible.*store page.*start_purchase.*buyer can approve.*get_order.*completed.*pending/i);
  assert.match(answer, /fictional.*sandbox.*verified test item/i);
  assert.doesNotMatch(firstCall, /href="https?:\/\/[^"]+\.example\//);
});

test("the comparison and commission examples agree with the referral simulator", () => {
  const comparison = section(offers, "api");
  const cps = section(offers, "cps");
  const sellers = [...simulator.matchAll(/store: "([^"]+)", price: (\d+), days: \d+, eligible: (true|false)/g)];
  assert.equal(sellers.length, 2);
  for (const [, name, price, eligible] of sellers) {
    assert.ok(comparison.includes(name + " offers it for $" + price), name);
    assert.ok(cps.includes(name + (eligible === "true" ? " sale" : " has no active program")), name);
  }
  for (const text of [comparison, guide, index]) {
    assert.match(text, /get_offers.{0,40}authorized.{0,10}key/i);
    assert.match(text, /get_alternatives/);
  }
  assert.match(comparison, /different shoe/);
  assert.match(cps, /early access.*qualifying sale.*affiliate_url.*unchanged.*pending credit.*return reverses.*sandbox orders earn no commission/i);
});

test("public commission claims provide a direct link to eligibility", () => {
  const story = "agentic-commerce-creators-own-amazon";
  for (const path of ["", "faq/", "press/", `blog/${story}/`]) {
    assert.ok(read(`src/app/${path}page.tsx`).includes('routePaths.developersMerchPaz + "#cps"'), path);
  }
  assert.ok(read(`content/blog/en/${story}.md`).includes("](/developers/merchpaz#cps)"));
});

test("Shopify setup links the corrected variant to store checkout and distinguishes a sync from eligibility", () => {
  const page = read("src/app/merchant-onboarding/page.tsx");
  assert.match(page, /50 mL offer opens the 30 mL bottle at \$24/);
  assert.match(page, /50 mL offer opens \/products\/serum\?variant=501 at \$36/);
  assert.match(page, /keep my Shopify checkout/i);
  assert.match(page, /“Connect your store” and select Shopify.*myshopify\.com.*Settings → Manage store connections.*“Sync products”/);
  assert.doesNotMatch(page, /sales channels/i);
  assert.match(page, /imported catalog data.*cannot guarantee a recommendation or enable automated checkout/);
  assert.ok(page.includes("https://merchant.pivota.cc/agents#shopify-variants"));
});

test("both partner routes distinguish attribution from checkout and external tracking", () => {
  for (const doc of [guide, index]) {
    const intro = doc.split("## ")[0];
    assert.match(intro, /commission.*qualifying sales.*own product URL/i);
    assert.match(intro, /early access.*written agreement.*active merchant program/i);
    assert.doesNotMatch(doc, /draft for review/i);
    const rules = doc.split("## How can partners earn a commission?")[1].split("## ")[0];
    assert.match(rules, /checkout eligibility and commission eligibility are separate/i);
    assert.match(rules, /external affiliate tracking does not carry over/i);
    assert.match(rules, /affiliate_url.*exactly.*click alone earns nothing/i);
    assert.match(rules, /overlapping claims.*count each qualifying sale once/);
    assert.match(rules, /verify.*sale.*disclose.*reverse credit.*sandbox orders earn nothing/i);
  }
  const eligibility = section(offers, "cps");
  assert.match(eligibility, /your own product link.*order confirmation alone does not establish credit/i);
  assert.match(eligibility, /removes third-party affiliate tracking.*referral to store checkout.*affiliate_url.*unchanged/i);
  assert.match(eligibility, /rank offers by shopper needs.*disclose/i);
});

test("public marketing explains the products together and keeps search prerequisites in the technical index", () => {
  const home = read("src/app/page.tsx");
  const faq = read("src/lib/marketing.ts");
  const optionality = /MerchPaz (?:discovery )?is optional|without (?:using )?MerchPaz|skip (?:MerchPaz|seller comparison)/i;
  for (const text of [home, faq, guide, index.split("## ")[0]]) {
    assert.doesNotMatch(text, optionality);
  }
  assert.match(index.split("## How can partners earn a commission?")[1], /MerchPaz discovery is optional/);
  assert.match(faq, /Can I start with a product link from my own catalog/);
  assert.match(faq, /qualifying sales.*own product URL.*written agreement.*active merchant program/);
  assert.match(faq, /answer: commissionEligibility/);
  for (const text of [faq, section(offers, "cps")]) assert.match(text, /overlapping claims.*count each qualifying sale once/);
  assert.match(offers, /\{commissionEligibility\}/);
  for (const product of ["agenpaz", "merchpaz"]) {
    const card = section(home, product);
    assert.ok(card.includes("Check commission eligibility"), product);
  }
  assert.match(section(home, "merchpaz"), /qualifying sales.*own product links.*early access/);
  assert.match(read("src/app/merchants/page.tsx"), /Reward recommendations[^}]*routePaths.developersMerchPaz \+ "#cps"/);
});

test("the example separates merchant confirmation from the partner credit check", () => {
  const demo = read("src/components/ShoppingExample.tsx");
  const receipt = demo.split('id: "confirmation",')[1].split("}")[0];
  assert.match(receipt, /Stride Supply confirms.*\$26\.50.*order number/);
  assert.doesNotMatch(receipt, /credit|commission/);
  assert.match(demo, /may earn a commission if you buy from Stride Supply/);
  assert.match(demo, /separately checks whether the sale qualifies[\s\S]+reverse credit[\s\S]+no order or earnings/);
});
