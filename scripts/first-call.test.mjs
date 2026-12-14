import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { portalSearch, publicSearch, sandboxExamples } from "../src/lib/first-call.mjs";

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
