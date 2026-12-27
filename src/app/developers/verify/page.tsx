import Link from "next/link";
import { ArrowRight, ChevronRight, Search, Sparkles, ShoppingCart, ShieldAlert } from "lucide-react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import PageChrome from "@/components/PageChrome";
import { Button } from "@/components/ui/button";
import {
  buildMarketingMetadata,
  developerSignupPath,
  developerRestPath,
  developerWebhooksPath,
  routePaths,
} from "@/lib/marketing";
import { buildBreadcrumbJsonLd } from "@/lib/schema";

const profileSnippet = `curl https://commerce.mcp.pivota.cc/.well-known/ucp`;

const toolsSnippet = `curl -sX POST https://mcp.pivota.cc/mcp \\
  -H "content-type: application/json" \\
  -H "accept: application/json, text/event-stream" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`;

const searchSnippet = `{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{
  "name":"search_catalog",
  "arguments":{"query":"niacinamide serum"}}}`;

const intelSnippet = `{"name":"get_intel","arguments":{"product_id":"sig_..."}}

{"name":"get_alternatives","arguments":{"product_id":"sig_...","limit":5}}`;

const orderReadSnippet = `curl https://api.pivota.cc/agent/v2/orders/HOSTED_ORDER_ID \\
  -H "Authorization: Bearer YOUR_API_KEY"`;

type Lane = {
  id: string;
  eyebrow: string;
  title: string;
  auth: string;
  summary: string;
  steps: { call: string; expect: string }[];
};

const lanes: Lane[] = [
  {
    id: "index",
    eyebrow: "Step 1",
    title: "Search the catalog",
    auth: "No authentication",
    summary:
      "List the available tools and search for a product. Keep its product_id for the next step.",
    steps: [
      {
        call: "GET /.well-known/ucp",
        expect:
          "200 with a ucp object listing six capabilities: catalog.search, catalog.lookup, checkout, identity_linking, fulfillment, and the vendor extension cc.pivota.insights.",
      },
      {
        call: "tools/list on mcp.pivota.cc",
        expect:
          "Exactly four tools: search_catalog, get_product, get_alternatives, get_intel. A different count means you are on a different door.",
      },
      {
        call: "search_catalog",
        expect:
          "Read result.structuredContent.products on the public endpoint. Look for product_id, brand, title, price and availability. Some fields can be missing.",
      },
    ],
  },
  {
    id: "decision",
    eyebrow: "Step 2",
    title: "Compare options with MerchPaz",
    auth: "Key for offers and recommendations",
    summary:
      "Check the evidence for a recommendation and compare alternatives against the buyer’s needs and budget.",
    steps: [
      {
        call: "get_intel",
        expect:
          "The review status and any available evidence about who the product suits and why.",
      },
      {
        call: "get_alternatives",
        expect:
          "The original product and alternatives. Each match includes an evidence grade and a price comparison with the original.",
      },
      {
        call: "get_offers",
        expect:
          "With a sandbox key, compare offers for one product. Match the exact variant and currency before comparing price and availability. Use get_alternatives to explore different items.",
      },
      {
        call: "recommend_products",
        expect:
          "A shortlist based on the buyer’s request, with reasons for each choice. A cold call can take up to 30s, so run it outside time-sensitive steps. To enforce a budget, pass a number in constraints.price_max. A top-level price_max or a written budget has no effect.",
      },
    ],
  },
  {
    id: "checkout",
    eyebrow: "Step 3",
    title: "Check the route to payment",
    auth: "API key and a buyer identity",
    summary:
      "This example covers production hosted checkout. A payment link leaves the order awaiting payment. Use the separate partner sandbox to simulate a purchase with AgenPaz.",
    steps: [
      {
        call: "initialize, then tools/list",
        expect:
          "Check the response for errors, then confirm which checkout tools your key can use. The available tools depend on your permissions.",
      },
      {
        call: "get_product",
        expect:
          "The two things checkout needs: a merchant_id, and variants[] carrying real upstream variant ids. Keep both.",
      },
      {
        call: "create_checkout_session",
        expect:
          "status: ready_for_payment and a server-locked quote. Totals are in minor units on this response — a $33.00 order reads {subtotal: 2500, shipping: 800, total: 3300}. The total is authoritative; an agent cannot set it.",
      },
      {
        call: "create_payment_link",
        expect:
          "An order_id, status: awaiting_payment, and a hosted checkout_url carrying a 30-minute token. Supply a complete shipping address — name, address line 1, city, postal code and country together.",
      },
    ],
  },
];

const notFailures = [
  {
    signal: "401 on commerce.mcp.pivota.cc",
    meaning: "This endpoint requires a key. For the four public tools, use mcp.pivota.cc.",
  },
  {
    signal: "USER_AUTH_REQUIRED",
    meaning:
      "An agent key identifies your platform. Checkout also requires a verified buyer.",
  },
  {
    signal: "Refusal on a multi-variant product",
    meaning:
      "Pass the variant_id from get_product to quote the size or shade the buyer selected.",
  },
  {
    signal: "Refusal on a multi-seller cart",
    meaning:
      "Each checkout supports one seller, up to 50 line items and up to 25 products. Follow the response to split the cart by seller.",
  },
  {
    signal: "Result arrives as a JSON string in content[0].text",
    meaning:
      "On the authenticated endpoint, parse the JSON in content[0].text. The result does not use structuredContent.",
  },
  {
    signal: "Prices differ between endpoints",
    meaning:
      "UCP catalog prices use ISO minor units and native catalog prices use major units. Convert using the currency’s exponent, which can vary by currency.",
  },
];

const knownLimits = [
  "Coverage is strongest in beauty and personal care. Other categories can return few matches, irrelevant results or missing prices. Check relevance for your target category and contact us early if you need more coverage.",
  "For a production hosted payment link, check GET /agent/v2/orders/{order_id}. For AgenPaz purchases started with start_purchase in production or sandbox, poll get_order. These purchases send no webhooks.",
  "Use the native MCP endpoint for create_payment_link, recommend_products and variant selection. These are currently unavailable through UCP.",
  "get_alternatives may return fewer matches than requested. If the currency or amount is missing, verify the price before comparing products.",
];

export const metadata = buildMarketingMetadata({
  title: "Test product discovery and checkout | Pivota",
  description:
    "Try the public MCP tools for product research, compare alternatives with MerchPaz and learn which credentials you need to test checkout.",
  path: routePaths.developersVerify,
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: routePaths.home },
  { name: "Agent Integration", path: routePaths.agentIntegration },
  { name: "Verify", path: routePaths.developersVerify },
]);

const laneIcons = [Search, Sparkles, ShoppingCart] as const;

export default function DevelopersVerifyPage() {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <JsonLd id="developers-verify-breadcrumb-jsonld" data={breadcrumbJsonLd} />

      <main id="main-content" className="portal-width py-10 [overflow-wrap:anywhere] lg:py-16">
        <section className="space-y-10">
          <PageChrome
            items={[
              { label: "Home", href: routePaths.home },
              { label: "Agent Integration", href: routePaths.agentIntegration },
              { label: "Verify" },
            ]}
          />

          <div className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
            <div className="min-w-0 space-y-5">
              <p className="font-semibold text-primary">Verify</p>
              <h1 className="max-w-4xl text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">
                Test how your agent finds and buys a product.
              </h1>
              <p className="max-w-3xl text-base leading-8 text-muted-foreground">
                Already have a merchant product URL?{" "}
                <Link href={routePaths.developersFirstCall + "#product-link"} className="text-primary underline">Check it with AgenPaz</Link>.
                To find an item, try the four public research tools without an account.
                To call <code>recommend_products</code> on the native MCP endpoint, use an API key.
                Checkout also requires a verified buyer and a supported merchant.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button asChild className="btn-hero h-11 px-5 text-sm">
                  <a href={developerSignupPath}>
                    Get API access
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </a>
                </Button>
                <Button asChild variant="outline" className="h-11 px-5 text-sm">
                  <Link href={routePaths.developersFirstCall}>First call</Link>
                </Button>
              </div>
            </div>

            <div className="section-frame min-w-0 px-6 py-6 sm:px-7">
              <p className="text-sm font-semibold tracking-tight">Start with no credentials</p>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                The first command reads Pivota’s UCP profile. The second lists the public
                MCP tools available to your agent.
              </p>
              <pre className="mt-5 overflow-x-auto rounded-xl bg-[#211f37] p-4 text-sm leading-6 text-zinc-100">
                <code>{profileSnippet}</code>
              </pre>
              <pre className="mt-3 overflow-x-auto rounded-xl bg-[#211f37] p-4 text-sm leading-6 text-zinc-100">
                <code>{toolsSnippet}</code>
              </pre>
            </div>
          </div>
        </section>

        <section className="py-10">
          <div className="container-max space-y-8">
            {lanes.map((lane, laneIndex) => {
              const Icon = laneIcons[laneIndex] ?? Search;
              return (
                <div key={lane.id} className="section-frame min-w-0 p-5 sm:p-8">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-primary-ink">{lane.eyebrow}</p>
                      <h2 className="text-xl font-semibold tracking-tight">{lane.title}</h2>
                    </div>
                    <span className="ml-auto rounded-full border border-border/70 bg-background/60 px-3 py-1 text-xs text-muted-foreground">
                      {lane.auth}
                    </span>
                  </div>

                  <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">
                    {lane.summary}
                  </p>

                  {lane.id === "decision" && (
                    <Link className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline" href={routePaths.developersMerchPaz}>
                      Compare offers and test attribution <ArrowRight size={16} aria-hidden />
                    </Link>
                  )}
                  <div className="mt-6 space-y-3">
                    {lane.steps.map((step) => (
                      <div
                        key={step.call}
                        className="rounded-xl border border-border/70 bg-background/55 px-4 py-4"
                      >
                        <p className="font-mono text-sm text-foreground">{step.call}</p>
                        <p className="mt-2 text-sm leading-7 text-muted-foreground">
                          <span className="font-semibold text-foreground">Expect: </span>
                          {step.expect}
                        </p>
                      </div>
                    ))}
                  </div>

                  {lane.id === "index" ? (
                    <pre className="mt-5 overflow-x-auto rounded-xl bg-[#211f37] p-4 text-sm leading-6 text-zinc-100">
                      <code>{searchSnippet}</code>
                    </pre>
                  ) : null}
                  {lane.id === "decision" ? (
                    <pre className="mt-5 overflow-x-auto rounded-xl bg-[#211f37] p-4 text-sm leading-6 text-zinc-100">
                      <code>{intelSnippet}</code>
                    </pre>
                  ) : null}
                  {lane.id === "checkout" ? (
                    <>
                      <p className="mt-6 text-sm leading-7 text-muted-foreground">
                        Replace <code>HOSTED_ORDER_ID</code> with the <code>order_id</code> from{" "}
                        <code>create_payment_link</code> for this hosted checkout. For an AgenPaz order from{" "}
                        <code>start_purchase</code>, use <code>get_order</code> on MCP in both production and sandbox.
                      </p>
                      <pre className="mt-3 overflow-x-auto rounded-xl bg-[#211f37] p-4 text-sm leading-6 text-zinc-100">
                        <code>{orderReadSnippet}</code>
                      </pre>
                    </>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        <section className="mb-10">
          <div className="container-max grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
            <div className="section-frame min-w-0 p-5 sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-semibold tracking-tight">
                  How to interpret the response
                </h2>
              </div>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">
                Check the endpoint, buyer credentials and cart details before retrying a request.
              </p>
              <div className="mt-6 space-y-3">
                {notFailures.map((item) => (
                  <div
                    key={item.signal}
                    className="rounded-xl border border-border/70 bg-background/55 px-4 py-4"
                  >
                    <p className="font-mono text-sm text-foreground">{item.signal}</p>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.meaning}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="section-frame min-w-0 p-5 sm:p-8">
              <h2 className="text-xl font-semibold tracking-tight">Current limits</h2>
              <div className="mt-6 space-y-4">
                {knownLimits.map((limit) => (
                  <div key={limit} className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-primary" />
                    <p className="text-sm leading-7 text-muted-foreground">{limit}</p>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-sm leading-7 text-muted-foreground">
                Use a separate sandbox key for simulated purchases. Production checkout can charge a real card.
              </p>
            </div>
          </div>
        </section>

        <section className="mb-10">
          <div className="container-max">
            <div className="section-frame px-6 py-8 sm:px-10 sm:py-10">
              <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight">
                    What does buyer sign-in authorize?
                  </h2>
                  <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">
                    An agent key identifies your platform. To verify a buyer, register your own
                    issuer and issue tokens for your users. Sign-in alone does not authorize
                    spending. Persistent commerce identity requires a separate, explicit opt-in.
                  </p>
                </div>
                <div className="flex flex-wrap gap-4 text-sm">
                  <a className="text-primary underline" href={developerRestPath}>REST reference</a>
                  <a className="text-primary underline" href={developerWebhooksPath}>Webhook reference</a>
                  <Link
                    href={routePaths.developersAuthWebhooks}
                    className="inline-flex items-center text-foreground underline underline-offset-4 hover:decoration-primary"
                  >
                    Auth &amp; webhooks
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Link>
                  <Link
                    href={routePaths.developersProtocols}
                    className="inline-flex items-center text-foreground underline underline-offset-4 hover:decoration-primary"
                  >
                    Protocols
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
