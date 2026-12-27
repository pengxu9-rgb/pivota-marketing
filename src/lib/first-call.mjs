// Static shell examples only. Never interpolate application data or real credentials.
const search = { name: "search_catalog", arguments: { query: "niacinamide serum", market: "US" } };

function rpc(id, params = undefined) {
  return params
    ? { jsonrpc: "2.0", id, method: "tools/call", params }
    : { jsonrpc: "2.0", id, method: "tools/list" };
}

function example(endpoint, headers, body) {
  return [
    `curl -sS https://${endpoint}/mcp`,
    '-H "Content-Type: application/json"',
    ...headers.map(header => `-H "${header}"`),
    `--data '${JSON.stringify(body, null, 2).replaceAll("\n", "\n  ")}'`,
  ].join(" \\\n  ");
}

// Illustrative native MCP request only. The fictional URL cannot place a live
// order. Sandbox purchases use the verified IDs in sandboxRequests instead.
export const productLinkRequest = JSON.stringify(rpc(1, {
  name: "prepare_purchase",
  arguments: {
    merchant_domain: "stride.example",
    product_url: "https://stride.example/products/retro-runner?variant=901",
    variant_id: "901",
    quantity: 1,
    market_country: "US",
  },
}), null, 2);

export const publicSearch = example("mcp.pivota.cc", ["Accept: application/json, text/event-stream"], rpc(1, search));
export const portalSearch = example("commerce.mcp.pivota.cc", ["X-Agent-API-Key: $PIVOTA_API_KEY"], rpc(1, search));

const sandbox = "sandbox.mcp.pivota.cc";
const agent = ["X-Agent-API-Key: $SANDBOX_AGENT_KEY"];
const buyer = [...agent, "X-Agent-User-JWT: $PIVOTA_BUYER_JWT"];
const offer = { merchant_id: "SELLER_ID", product_id: "PRODUCT_ID" };

export const sandboxItems = [
  "curl -fsS https://sandbox.mcp.pivota.cc/sandbox/checkout-examples",
  '-H "X-Agent-API-Key: $SANDBOX_AGENT_KEY"',
].join(" \\\n  ");

export const recommendation = rpc(1, {
  name: "recommend_products",
  arguments: {
    need: "A lightweight serum for oily skin",
    constraints: { price_max: 30, currency: "USD" },
    limit: 3,
  },
});

export const sandboxRequests = {
  search: rpc(1, search),
  list: rpc(2),
  offers: rpc(3, {
    name: "get_offers",
    arguments: { product_id: offer.product_id, market: "US" },
  }),
  product: rpc(4, { name: "get_product", arguments: offer }),
  purchase: rpc(5, {
    name: "start_purchase",
    arguments: {
      idempotency_key: "UNIQUE_PURCHASE_KEY",
      ...offer,
      variant_id: "VARIANT_ID",
      quantity: 1,
      expected_unit_price_minor: 1999,
      expected_currency: "USD",
      consent_version: "ACCEPTED_TERMS_VERSION",
      customer_email: "buyer@example.com",
      shipping_address: {
        name: "Alex Sample",
        phone: "+14155550123",
        address_line1: "123 Example St",
        city: "San Francisco",
        state: "CA",
        postal_code: "94105",
        country: "US",
      },
    },
  }),
  order: rpc(6, {
    name: "get_order",
    arguments: { order_id: "ORDER_ID" },
  }),
};

export const sandboxRecommendation = example(sandbox, agent, recommendation);
export const sandboxExamples = Object.fromEntries(
  Object.entries(sandboxRequests).map(([key, request]) => [
    key, example(sandbox, ["purchase", "order"].includes(key) ? buyer : agent, request),
  ]),
);
