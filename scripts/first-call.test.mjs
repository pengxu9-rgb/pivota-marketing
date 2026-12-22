import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, readdirSync } from "node:fs";
import { portalSearch, publicSearch, recommendation, sandboxExamples, sandboxItems, sandboxRecommendation, sandboxRequests } from "../src/lib/first-call.mjs";

function parse(command) {
  assert.match(command, /-H "Content-Type: application\/json"/);
  const request = JSON.parse(command.match(/--data '([^']+)'$/)[1]);
  assert.equal(request.jsonrpc, "2.0");
  return request;
}

test("public and portal requests only search the catalog", () => {
  assert.match(publicSearch, /^curl -sS https:\/\/mcp\.pivota\.cc\/mcp /);
  assert.doesNotMatch(publicSearch, /API-Key|JWT|Authorization/);
  assert.match(portalSearch, /^curl -sS https:\/\/commerce\.mcp\.pivota\.cc\/mcp /);
  assert.match(portalSearch, /X-Agent-API-Key: \$PIVOTA_API_KEY"/);
  const request = parse(portalSearch);
  assert.deepEqual(parse(publicSearch), request);
  assert.equal(request.method, "tools/call");
  assert.equal(request.params.name, "search_catalog");
  assert.ok(request.params.arguments.query);
});

test("sandbox examples use isolated credentials and require the buyer for writes and order checks", () => {
  const methods = [];
  for (const command of Object.values(sandboxExamples)) {
    assert.match(command, /^curl -sS https:\/\/sandbox\.mcp\.pivota\.cc\/mcp /);
    assert.match(command, /X-Agent-API-Key: \$SANDBOX_AGENT_KEY"/);
    assert.doesNotMatch(command, /X-API-Key|PIVOTA_API_KEY|ak_live_/);
    const { id, method, params } = parse(command);
    assert.equal(id, methods.length + 1);
    const name = method === "tools/call" ? params.name : method;
    const needsBuyer = ["start_purchase", "get_order"].includes(name);
    assert.equal(command.includes("X-Agent-User-JWT: $PIVOTA_BUYER_JWT"), needsBuyer);
    methods.push(name);
  }
  assert.deepEqual(methods, ["search_catalog", "tools/list", "get_offers", "get_product", "start_purchase", "get_order"]);
});

test("the sandbox purchase uses the selected offer and includes consent, delivery and price", () => {
  const product = parse(sandboxExamples.product).params.arguments;
  const purchase = parse(sandboxExamples.purchase).params.arguments;
  assert.equal(purchase.merchant_id, product.merchant_id);
  assert.equal(purchase.product_id, product.product_id);
  assert.notEqual(purchase.merchant_id, "external_seed");
  assert.ok(purchase.idempotency_key.length >= 8 && purchase.consent_version);
  assert.equal(purchase.expected_currency, "USD");
  assert.ok(Number.isInteger(purchase.expected_unit_price_minor) && purchase.expected_unit_price_minor > 0);
  for (const field of ["name", "phone", "address_line1", "city", "state", "postal_code", "country"]) {
    assert.ok(purchase.shipping_address[field], field);
  }
  assert.deepEqual(parse(sandboxExamples.order).params.arguments, { order_id: "ORDER_ID" });
});

test("the portal test query and offer lookup stay in the same market", () => {
  const search = parse(sandboxExamples.search).params;
  assert.deepEqual(search, { name: "search_catalog", arguments: { query: "niacinamide serum", market: "US" } });
  const offers = parse(sandboxExamples.offers).params.arguments;
  assert.equal(offers.market, search.arguments.market);
  assert.equal(offers.product_id, parse(sandboxExamples.product).params.arguments.product_id);
  assert.doesNotMatch(Object.values(sandboxExamples).join("\n"), /ak_(?:live|test)_[0-9a-f]+|PIVOTA_SANDBOX_KEY/);
});

test("the guide points to self-service setup and distinguishes refusals from confirmed orders", () => {
  const guide = readFileSync(new URL("../src/app/developers/first-call/page.tsx", import.meta.url), "utf8");
  const links = readFileSync(new URL("../src/lib/marketing.ts", import.meta.url), "utf8");
  assert.ok(links.includes('developerSandboxPath = "https://developer.pivota.cc/sandbox"'));
  for (const text of ["href={developerSandboxPath}", "Sign in and set up sandbox", "Run test search",
    "Register buyer issuer", "result.isError", "result._meta.sandbox", "merchant_not_eligible",
    "row_variant_unverified", "status: completed"]) {
    assert.ok(guide.includes(text), text);
  }
  assert.doesNotMatch(guide, /request sandbox access|ask pivota for a sandbox|PIVOTA_SANDBOX_KEY/i);
});

test("live purchases follow the full guide: four markets, automatic checks, field names and the phone format", () => {
  const guide = readFileSync(new URL("../src/app/developers/first-call/page.tsx", import.meta.url), "utf8");
  const links = readFileSync(new URL("../src/lib/marketing.ts", import.meta.url), "utf8");
  assert.ok(links.includes('developerGuidePath = "https://developer.pivota.cc/llms.txt"'));
  assert.ok(links.includes('developerGoLivePath = "https://developer.pivota.cc/go-live"'));
  const markets = [...guide.matchAll(/country: "([A-Z]{2})", currency: "([A-Z]{3})"/g)].map(match => match.slice(1).join(" "));
  assert.deepEqual(markets, ["US USD", "CA CAD", "HK HKD", "JP JPY"]);
  for (const text of ["open on their own once every check passes", "href={developerGuidePath}", "href={developerGoLivePath}",
    "next_action.action_url", "our_price_minor", "shipping_minor", "tax_minor", "quoted_total_minor", "final_total_minor",
    "expected_unit_price_minor", "international format for every country"]) {
    assert.ok(guide.includes(text), text);
  }
  assert.doesNotMatch(guide, /pilot requires approval|supports US shipping|until Pivota approves|request (live|access|activation)|share your target stores|starter limit/i);
  const { phone } = parse(sandboxExamples.purchase).params.arguments.shipping_address;
  assert.match(phone, /^\+[1-9]\d{6,14}$/);
});

test("no page still says live purchases are US only or need Pivota's approval", () => {
  const root = new URL("../", import.meta.url);
  // Dated terms, press and announced case studies are records of their time.
  const files = readdirSync(new URL("src/", root), { recursive: true })
    .map(String).filter(file => /\.(tsx?|mjs)$/.test(file) && !/^app\/(agenpaz|press|case-studies)\/|^lib\/press\.ts$/.test(file))
    .map(file => `src/${file}`);
  assert.ok(files.includes("src/lib/marketing.ts") && files.includes("src/app/page.tsx") && files.length > 50);
  const outdated = /AgenPaz pilot|invitation-only|by invitation|US shipping addresses|US\$30|request (live|access in the portal|activation)|live (checkout )?access|(partner|separate) activation|review activation|Pivota (then )?enables live|approved (agents|integration)|approval for the agent|starter limit/i;
  for (const file of [...files, "public/llms.txt", "public/developers/pivota-sandbox.mjs"]) {
    const text = readFileSync(new URL(file, root), "utf8").replace(/\s+/g, " ");
    // Discovery needs no purchase access: that sentence on the tutorial is still true.
    const found = text.replace("Discovery does not require live checkout access.", "").match(outdated);
    assert.equal(found?.[0], undefined, file);
  }
});

test("agent templates, the public schema and the copy controls match", () => {
  for (const [key, command] of Object.entries(sandboxExamples)) {
    assert.deepEqual(parse(command), sandboxRequests[key]);
  }
  assert.deepEqual(parse(sandboxRecommendation), recommendation);
  assert.equal(recommendation.params.arguments.constraints.price_max, 30);
  assert.equal(recommendation.params.name, "recommend_products");
  assert.match(sandboxItems, /^curl -fsS https:\/\/sandbox\.mcp\.pivota\.cc\/sandbox\/checkout-examples /);
  assert.match(sandboxItems, /X-Agent-API-Key: \$SANDBOX_AGENT_KEY/);
  assert.doesNotMatch(sandboxItems + sandboxRecommendation, /JWT|PIVOTA_API_KEY|ak_live_/);
  const schema = JSON.parse(readFileSync(new URL("../public/developers/sandbox-examples.schema.json", import.meta.url)));
  assert.equal(schema.properties.sandbox.const, true);
  assert.equal(schema.examples[0].reason, "no_verified_examples");
  for (const field of schema.properties.examples.items.required) {
    assert.ok(field in sandboxRequests.purchase.params.arguments, field);
    assert.ok(field in schema.examples[1].examples[0], field);
  }
});
