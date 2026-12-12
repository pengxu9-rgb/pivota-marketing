import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PageChrome from "@/components/PageChrome";
import { buildMarketingMetadata, developerSignupPath, routePaths } from "@/lib/marketing";

// The SPEC document for Pivota's UCP vendor capability `cc.pivota.insights`. Its URL is what the seller
// door's /.well-known/ucp profile publishes as the capability's `spec`; the JSON Schema it points at is
// /ucp/schemas/insights.json (a static file in /public). A UCP platform validating our profile dereferences
// both, and the profile builder refuses to advertise the capability unless both live on pivota.cc — so this
// page must stay at this path.

const CAPABILITY_ID = "cc.pivota.insights";
const SPEC_URL = "https://pivota.cc/ucp/insights";
const SCHEMA_URL = "https://pivota.cc/ucp/schemas/insights.json";
const DOOR = "https://commerce.mcp.pivota.cc/ucp/mcp";

export const metadata = buildMarketingMetadata({
  title: "cc.pivota.insights — UCP vendor capability | Pivota",
  description:
    "Use Pivota Insights to compare offers and alternatives with MerchPaz. Read the UCP request fields, response schema and error handling for each tool.",
  path: "/ucp/insights",
});

const tools = [
  {
    name: "get_alternatives",
    summary:
      "Find alternatives and related items for a product. Ask explicitly for dupes (lower-priced lookalikes). Each signal includes the relationship, similarity score, price comparison, rationale, tradeoffs, cautions and graded evidence.",
    request: `{
  "meta": { "ucp-agent": { "profile": "https://your-agent.example/.well-known/ucp-agent" } },
  "insights": {
    "id": "sig_615cde705e4be2ea",
    "relation": "competitive_alternative",
    "include_dupes": false,
    "max_price_ratio": 1.0,
    "limit": 5
  }
}`,
    reads: [
      ["insights.id", "required — the Pivota product id from catalog.search / catalog.lookup"],
      ["insights.relation", "competitive_alternative | niche_specialist | related_product | dupe"],
      ["insights.include_dupes", "boolean; dupes are off unless asked for (or relation = dupe)"],
      ["insights.market", "market / locale hint"],
      ["insights.max_price_ratio", "cap candidate ÷ anchor price; 1.0 = equal or cheaper"],
      ["insights.limit", "1–20 (larger values are capped)"],
    ],
    response: "{ subject, signals[], metadata }",
  },
  {
    name: "get_offers",
    summary:
      "Compare price, availability, seller and attribution links for the same product across stores. If there is just one offer, the response includes best_offer and an empty signals array.",
    request: `{
  "meta": { "ucp-agent": { "profile": "https://your-agent.example/.well-known/ucp-agent" } },
  "insights": { "id": "sig_615cde705e4be2ea", "currency": "USD", "limit": 5 }
}`,
    reads: [
      ["insights.id", "required"],
      ["insights.currency", "ISO 4217 preference for the comparison"],
      ["insights.limit", "1–10 (larger values are capped)"],
    ],
    response: "{ subject, best_offer, signals[], metadata }",
  },
  {
    name: "get_intel",
    summary:
      "Check which shoppers a product suits and why. The response includes one signal with cited, graded claims when reviewed evidence exists. Otherwise the signals array is empty.",
    request: `{
  "meta": { "ucp-agent": { "profile": "https://your-agent.example/.well-known/ucp-agent" } },
  "insights": { "id": "sig_615cde705e4be2ea" }
}`,
    reads: [["insights.id", "required"]],
    response: "{ subject, signals[0..1], metadata }",
  },
] as const;

export default function UcpInsightsSpecPage() {
  return (
    <div className="portal-page min-h-screen">
      <Header />

      <main id="main-content" className="portal-width py-10 [overflow-wrap:anywhere] lg:py-16">
        <section className="space-y-10">
          <PageChrome
            items={[
              { label: "Home", href: routePaths.home },
              { label: "Agent Integration", href: routePaths.agentIntegration },
              { label: "UCP · cc.pivota.insights" },
            ]}
          />

          <div className="space-y-4">
            <p className="font-semibold text-primary">UCP vendor capability</p>
            <h1 className="max-w-4xl text-2xl font-semibold tracking-[-0.05em] sm:text-5xl">
              <code className="font-mono">{CAPABILITY_ID}</code>
            </h1>
            <p className="max-w-3xl text-base leading-8 text-muted-foreground">
              Pivota Insights gives Universal Commerce Protocol (UCP) platforms read-only
              access to MerchPaz. Agents can compare offers across stores, find alternatives
              and check the evidence behind a recommendation. The three tools run alongside
              the standard <code className="font-mono">dev.ucp.shopping.catalog.*</code> and{" "}
              <code className="font-mono">checkout</code> capabilities.
            </p>
          </div>

          <dl className="section-frame grid gap-3 px-6 py-6 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-8">
            <dt className="text-muted-foreground">Capability ID</dt>
            <dd className="font-mono">{CAPABILITY_ID}</dd>
            <dt className="text-muted-foreground">Version</dt>
            <dd className="font-mono">2026-08-19 (the <code>version</code> field of the JSON Schema)</dd>
            <dt className="text-muted-foreground">Spec</dt>
            <dd className="font-mono break-all">{SPEC_URL}</dd>
            <dt className="text-muted-foreground">Schema</dt>
            <dd className="font-mono break-all">
              <a href={SCHEMA_URL} className="text-primary hover:underline">{SCHEMA_URL}</a>
            </dd>
            <dt className="text-muted-foreground">Transport</dt>
            <dd>
              MCP (JSON-RPC over HTTPS) at <code className="font-mono break-all">{DOOR}</code> — the same
              endpoint as the standard capabilities, negotiated from{" "}
              <code className="font-mono">https://commerce.mcp.pivota.cc/.well-known/ucp</code>.
            </dd>
            <dt className="text-muted-foreground">Extends</dt>
            <dd>
              None. This is a root vendor capability. The tools take a product ID the platform
              already holds and remain available independently of parent capabilities.
            </dd>
            <dt className="text-muted-foreground">Auth</dt>
            <dd>
              Use an agent API key from the Pivota developer portal
              (<code className="font-mono">X-Agent-API-Key</code>) or an OAuth bearer token.
              All three tools work without buyer identity.
            </dd>
          </dl>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight">Request and response format</h2>
            <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
              Every tool takes <code className="font-mono">{"{ meta, insights: { id, … } }"}</code>. Use{" "}
              <code>insights.id</code> for the product ID. Include <code>meta</code> on
              every call. The schema rejects a top-level <code>product_id</code> and
              unknown fields (<code>additionalProperties: false</code>). Responses follow
              the JSON Schema. Prices in signals use major units of the stated currency.
              When displaying these results, credit Pivota Insights.
            </p>
          </div>

          <div className="space-y-6">
            {tools.map((tool) => (
              <article key={tool.name} className="section-frame px-6 py-6">
                <h2 className="text-xl font-semibold tracking-tight">
                  <code className="font-mono">{tool.name}</code>
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-7 text-muted-foreground">{tool.summary}</p>
                <div className="mt-4 grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Request (tools/call arguments)</p>
                    <pre className="mt-2 overflow-x-auto rounded-xl bg-[#211f37] p-4 text-xs leading-6 text-zinc-100">
                      <code>{tool.request}</code>
                    </pre>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Fields read</p>
                    <ul className="mt-2 space-y-2 text-sm">
                      {tool.reads.map(([field, meaning]) => (
                        <li key={field} className="grid gap-1 sm:grid-cols-[auto_1fr] sm:gap-x-4">
                          <code className="font-mono text-foreground">{field}</code>
                          <span className="text-muted-foreground">{meaning}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 text-xs uppercase tracking-[0.16em] text-muted-foreground">Response</p>
                    <p className="mt-1 font-mono text-sm">{tool.response}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Exact shape: <code className="font-mono">$defs/{tool.name}_response</code> in the schema.
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="section-frame px-6 py-8 sm:px-10">
            <h2 className="text-2xl font-semibold tracking-tight">Errors and guarantees</h2>
            <ul className="mt-3 max-w-3xl list-disc space-y-2 pl-5 text-sm leading-7 text-muted-foreground">
              <li>
                Authenticated <code className="font-mono">tools/call</code> requests return HTTP 200.
                Look for tool errors in the JSON-RPC result. The endpoint returns 401 for
                unauthenticated requests and 404 for disabled capabilities.
              </li>
              <li>
                A malformed request — missing <code className="font-mono">meta</code>, an unknown member under{" "}
                <code className="font-mono">insights</code>, a flat <code className="font-mono">product_id</code>,
                an out-of-range <code className="font-mono">relation</code> — is refused with{" "}
                <code className="font-mono">OPERATION_NOT_ALLOWED</code> and a message naming the field to fix.
              </li>
              <li>
                For an unknown product ID, the response includes{" "}
                <code className="font-mono">signals: []</code> and a{" "}
                <code className="font-mono">metadata.reason</code>.
              </li>
              <li>
                <code>get_intel</code> returns <code>signals: []</code> for a product without reviewed information.
                A single offer appears as <code>best_offer</code> without competing signals.
                Dupes appear only on request.
              </li>
              <li>All tools are read-only. They cannot create an order or charge a buyer.</li>
            </ul>
            <div className="mt-6 flex flex-wrap gap-4 text-sm">
              <Link href={routePaths.agentIntegration} className="text-primary hover:underline">
                Agent integration
              </Link>
              <a href={developerSignupPath} className="text-primary hover:underline">
                Developer portal (get an API key)
              </a>
              <a href="https://ucp.dev/" className="text-primary hover:underline">
                Universal Commerce Protocol
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
