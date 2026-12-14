import { recommendation, sandboxRequests } from "@/lib/first-call.mjs";

export const dynamic = "force-static";

// Use the same payloads as the copy controls so the machine and human guides agree.
export function GET() {
  return Response.json({
    environment: "sandbox",
    guide: "https://pivota.cc/developers/first-call",
    setup: "https://developer.pivota.cc/sandbox",
    keyHeader: "X-Agent-API-Key",
    keyEnvironmentVariable: "SANDBOX_AGENT_KEY",
    testItems: {
      method: "GET",
      url: "https://sandbox.mcp.pivota.cc/sandbox/checkout-examples",
      schema: "https://pivota.cc/developers/sandbox-examples.schema.json",
      rule: "Require HTTP 200 and sandbox true. Stop if examples is empty. Keep the same seller, item, variant, quantity and verified USD price together.",
    },
    mcp: {
      method: "POST",
      url: "https://sandbox.mcp.pivota.cc/mcp",
      contentType: "application/json",
      templates: { ...sandboxRequests, recommendation },
      validation: "Check result.tools from tools/list. On tools/call, stop on error, result.isError or result._meta.sandbox !== true. Parse JSON in result.content[0].text.",
      buyerHeader: "X-Agent-User-JWT",
      buyerTools: ["start_purchase", "get_order"],
      purchase: "Use synthetic data. Replace all placeholders, price and consent version. Start only with explicit test consent. Reuse the idempotency key and unchanged body only on a retry.",
      approval: "Send the private next_action.action_url unchanged to the buyer. Only the buyer approves. Never visit an affiliate link in a simulation.",
      confirmation: "Use the same buyer and order_id. Wait poll_after_seconds between checks. Stop on terminal failure. Only status completed confirms success.",
    },
    commission: "Simulated orders earn no commission.",
  });
}
