import assert from "node:assert/strict";
import { test } from "node:test";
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
    assert.match(command, /X-Agent-API-Key: \$PIVOTA_SANDBOX_KEY"/);
    assert.doesNotMatch(command, /X-API-Key|PIVOTA_API_KEY|ak_live_/);
    const { method, params } = parse(command);
    const name = method === "tools/call" ? params.name : method;
    const needsBuyer = ["start_purchase", "get_order"].includes(name);
    assert.equal(command.includes("X-Agent-User-JWT: $PIVOTA_BUYER_JWT"), needsBuyer);
    methods.push(name);
  }
  assert.deepEqual(methods, ["tools/list", "search_catalog", "get_product", "start_purchase", "get_order"]);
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
