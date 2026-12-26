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
