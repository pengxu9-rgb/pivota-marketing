import Link from "next/link";
import {
  ArrowRight,
  Braces,
  Cable,
  CheckCircle2,
  ChevronRight,
  Package,
} from "lucide-react";
import AnswerBlock from "@/components/AnswerBlock";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import PageChrome from "@/components/PageChrome";
import { Button } from "@/components/ui/button";
import {
  buildMarketingMetadata,
  developerSignupPath,
  routePaths,
} from "@/lib/marketing";
import { buildBreadcrumbJsonLd, buildSoftwareApplicationJsonLd } from "@/lib/schema";

const integrationModes = [
  {
    icon: Braces,
    title: "REST API",
    body: "The primary production path. Use API keys, direct requests, and webhooks for authenticated control-plane operations and execution flow.",
    supporting: "Default production integration path",
  },
  {
    icon: Package,
    title: "SDK",
    body: "The pivota-agent 1.0.0 package on PyPI is not maintained and does not work as published: its default API host is retired and its README names the wrong install package. There is no supported Python SDK today; build against the REST contract.",
    supporting: "Not maintained; use REST",
  },
  {
    icon: Cable,
    title: "MCP",
    body: "A hosted remote MCP server at https://commerce.mcp.pivota.cc/mcp with OAuth, for MCP clients that support remote servers; confirm your client supports remote MCP with OAuth before relying on it. The open door at https://mcp.pivota.cc/mcp exposes four read-only tools. The keyed door adds scoped capabilities; some advertised tools are not wired through. Check the verification page before relying on checkout or order tools.",
    supporting: "Open research tools; scoped authenticated execution",
  },
] as const;

const requestFamilies = [
  {
    title: "Search and recommendation",
    body: "Query merchant data, resolve products and offers, and support downstream shopping workflows without crawling fragmented sites.",
  },
  {
    title: "Cart and checkout intents",
    body: "Validate item paths and create merchant-native checkout flows that carry execution forward.",
  },
  {
    title: "Orders and order status",
    body: "Create, inspect, and manage order flows while keeping merchant systems in control.",
  },
  {
    title: "Order events and execution signals",
    body: "Observe order lifecycle events and operational state instead of guessing from front-end surfaces alone.",
  },
  {
    title: "Webhooks and delivery health",
    body: "Configure destination URLs, subscribe to events, verify signatures, and inspect or retry delivery history.",
  },
  {
    title: "Merchant-native payment flow",
    body: "Route execution into payment-aware flows with write-back and sync rather than isolated checkout fragments.",
  },
] as const;

const firstCallSteps = [
  "Sign up in the self-service developer portal and create a test API key.",
  "List the merchants your key can access and confirm a sandbox merchant for testing.",
  "Request a quote and create a checkout intent with test credentials.",
  "Configure webhooks and verify the order and payment updates before going live.",
] as const;

const executionBoundaries = [
  "Pivota resolves structured commerce requests instead of forcing agents to crawl merchant pages.",
  "Merchant-native checkout begins when the executable checkout path is created or returned.",
  "Checkout hands off to the merchant's own payment providers, which authorize and process the payment; downstream status sync keeps merchant systems current.",
  "Write-back and post-purchase signals continue through APIs and webhooks after execution begins.",
] as const;

const proofPoints = [
  "OpenAPI is live on https://api.pivota.cc/agent/docs/openapi.json",
  "The branded API base is https://api.pivota.cc",
  "The hosted remote MCP endpoint is https://commerce.mcp.pivota.cc/mcp (streamable HTTP + OAuth, RFC 9728 discovery)",
  "The PyPI package pivota-agent 1.0.0 is not maintained; use the REST contract",
  "Verify remote MCP capabilities before selecting a client or local wrapper",
  "Webhook receiver setup is account-scoped; confirm its current contract in the portal",
] as const;

const publicQuickstartSnippet = `curl https://api.pivota.cc/agent/v1/merchants \\
  -H "X-API-Key: YOUR_API_KEY"`;

const requestSnippet = `curl -X POST "https://api.pivota.cc/agent/v1/checkout/intents" \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -d '{
    "quote_id": "q_...",
    "items": [
      {
        "merchant_id": "merch_...",
        "product_id": "prod_...",
        "variant_id": "var_...",
        "quantity": 1,
        "currency": "USD"
      }
    ]
  }'`;

const responseSnippet = `A 200 returns intent_id, checkout_url and expires_at.
Send the buyer to checkout_url; the buyer pays on that page.
An intent is not an order or a payment: confirm the order
through order reads or webhooks before reporting success.
Without quote_id the call returns 400 QUOTE_REQUIRED_BEFORE_PURCHASE.

Checked against the API: 7 November 2026. Example IDs are placeholders.
Run only with a coordinated sandbox merchant and test credentials.`;

const publicDocsItems = [
  "First call quickstart and branded API base",
  "Request families and example request shapes",
  "Auth model, webhook model, and execution boundaries",
  "Protocol positioning and merchant-onboarding dependency",
] as const;

const consoleItems = [
  "Create and revoke API keys",
  "Inspect usage, delivery history, and retries",
  "Manage webhook destinations and signing secrets",
  "Review order activity and account-specific operational state",
] as const;

export const metadata = buildMarketingMetadata({
  title: "Integrate MerchPaz and AgenPaz | Pivota for developers",
  description:
    "Add offer recommendations, sales commissions, and buyer-approved checkout to your AI agent. Sign up with Pivota and test the integration in a sandbox.",
  path: routePaths.agentIntegration,
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: routePaths.home },
  { name: "Agent Integration", path: routePaths.agentIntegration },
]);

const softwareJsonLd = buildSoftwareApplicationJsonLd({
  name: "Pivota Agent Integration",
  description:
    "Integrate MerchPaz for offer selection and AgenPaz for buyer-approved orders. Explore Pivota’s MCP tools, REST APIs, and webhooks.",
  path: routePaths.agentIntegration,
  featureList: [
    "REST API integration",
    "Hosted remote MCP endpoint and configuration guidance",
    "Webhook delivery and verification",
    "Execution across checkout, payment, and write-back",
  ],
});

export default function AgentIntegrationPage() {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <JsonLd id="agent-integration-breadcrumb-jsonld" data={breadcrumbJsonLd} />
      <JsonLd id="agent-integration-software-jsonld" data={softwareJsonLd} />

      <main id="main-content" className="overflow-hidden">
        <section className="marketing-hero relative">
          <div className="bg-site-grid absolute inset-0 opacity-15" />

          <div className="section-padding relative">
            <div className="container-max space-y-6">
              <PageChrome
                items={[
                  { label: "Home", href: routePaths.home },
                  { label: "Agent Integration" },
                ]}
              />

              <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
                <div className="space-y-5">
                  <p className="text-sm uppercase tracking-[0.18em] text-primary">
                    Agent integration
                  </p>
                  <h1 className="max-w-4xl text-4xl font-bold tracking-tight sm:text-5xl">
                    Add shopping and checkout to your AI agent.
                  </h1>
                  <AnswerBlock className="max-w-3xl">
                    <p>
                      MerchPaz helps your agent compare merchant offers and recommend the
                      right one. AgenPaz automates order placement at supported stores
                      after the buyer approves each purchase.
                    </p>
                  </AnswerBlock>
                  <div className="flex flex-wrap gap-3">
                    <Button asChild className="btn-hero h-11 px-5 text-sm">
                      <a href={developerSignupPath}>
                        Start building
                        <ArrowRight className="ml-1 h-4 w-4" />
                      </a>
                    </Button>
                    <Button asChild variant="outline" className="h-11 px-5 text-sm">
                      <Link href={routePaths.developersFirstCall}>View first call</Link>
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm">
                    <Link href={routePaths.developersAuthWebhooks} className="text-primary hover:underline">
                      Auth & webhooks
                    </Link>
                    <Link href="/#contact" className="text-primary hover:underline">
                      Talk to us
                    </Link>
                  </div>
                </div>

                <div className="section-frame px-6 py-6 sm:px-7">
                  <p className="text-sm uppercase tracking-[0.18em] text-primary">
                    How your platform earns
                  </p>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    MerchPaz connects product variants, prices, promotions, and availability
                    in a commerce graph. Its decision layer helps your agent quickly select
                    an offer that fits the buyer’s request. Your platform earns a direct
                    cost-per-sale (CPS) commission on eligible sales attributed to it.
                  </p>
                  <p className="mt-5 text-sm uppercase tracking-[0.18em] text-primary">
                    How the buyer pays
                  </p>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    One AgenPaz integration supports agentic payment tokens from Visa Intelligent
                    Commerce and Mastercard Agent Pay. Buyers can also fund purchases with
                    supported digital wallets worldwide. Options vary by market and provider.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-4 text-sm">
                    <Link href={routePaths.merchantOnboarding} className="text-primary hover:underline">
                      Merchant onboarding
                    </Link>
                    <Link href={routePaths.aiReadiness} className="text-primary hover:underline">
                      See what to fix first
                    </Link>
                    <Link href={routePaths.merchantNativeCheckout} className="text-primary hover:underline">
                      Merchant-native checkout
                    </Link>
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <p className="text-sm uppercase tracking-[0.18em] text-primary">
                    Start in 4 steps
                  </p>
                  <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    From self-service signup to a sandbox checkout
                  </h2>
                </div>
                <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
                  <div className="section-frame px-6 py-6 sm:px-7">
                    <div className="space-y-3">
                      {firstCallSteps.map((step, index) => (
                        <div
                          key={step}
                          className="rounded-2xl border border-border/70 bg-background/55 px-4 py-4"
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-sm font-semibold text-primary">
                              {index + 1}
                            </div>
                            <p className="text-sm leading-7 text-muted-foreground">{step}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-5 rounded-2xl border border-primary/20 bg-primary/[0.08] px-4 py-4 text-sm leading-7 text-foreground">
                      Pivota enables production access for each partner separately. Use a test
                      key and a confirmed sandbox merchant until your integration is ready.
                    </div>
                  </div>

                  <div className="section-frame p-6 sm:p-7">
                    <p className="text-sm uppercase tracking-[0.18em] text-primary">
                      Public quickstart
                    </p>
                    <h3 className="mt-3 text-2xl font-semibold tracking-tight">
                      Check which stores your key can access
                    </h3>
                    <p className="mt-4 text-sm leading-7 text-muted-foreground">
                      Use the public API base and the
                      {" "}
                      <code className="rounded bg-background px-1.5 py-1 font-mono text-xs text-foreground">
                        X-API-Key
                      </code>
                      {" "}
                      header to validate access before building deeper order or checkout flows.
                      The response lists the merchants your key can order from.
                    </p>
                    <pre className="mt-5 overflow-x-auto rounded-2xl border border-border/70 bg-background/80 p-4 text-sm text-foreground">
                      <code>{publicQuickstartSnippet}</code>
                    </pre>
                    <div className="mt-5 flex flex-wrap gap-4 text-sm">
                      <a href={developerSignupPath} className="text-primary hover:underline">
                        Get API access
                      </a>
                      <Link href={routePaths.developersFirstCall} className="text-primary hover:underline">
                        View first call
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <p className="text-sm uppercase tracking-[0.18em] text-primary">
                    Choose your integration mode
                  </p>
                  <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    Start with the REST API or explore MCP tools
                  </h2>
                  <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
                    Try product research without an API key using Pivota’s four public,
                    read-only MCP tools. Use authenticated REST calls for production workflows.
                  </p>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                  {integrationModes.map((mode) => (
                    <article key={mode.title} className="section-frame px-5 py-5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
                        <mode.icon className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 text-lg font-semibold tracking-tight">{mode.title}</h3>
                      <p className="mt-2 text-sm leading-7 text-muted-foreground">{mode.body}</p>
                      <p className="mt-3 text-xs uppercase tracking-[0.16em] text-primary">
                        {mode.supporting}
                      </p>
                    </article>
                  ))}
                </div>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <p className="text-sm uppercase tracking-[0.18em] text-primary">
                    What can be called today
                  </p>
                  <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    What can your agent do?
                  </h2>
                  <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
                    Some merchants share a catalog and product links. Others support hosted
                    checkout, where the buyer follows a link and pays on the merchant’s page.
                  </p>
                  <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
                    Automated orders through AgenPaz require scoped access, a verified buyer,
                    and a supported store. The buyer reviews the merchant, item, quantity,
                    shipping address, and maximum charge for each purchase. Only after approval
                    can the payment partner place the order within that limit.
                  </p>
                </div>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {requestFamilies.map((family) => (
                    <article key={family.title} className="section-frame px-5 py-5">
                      <h3 className="text-lg font-semibold tracking-tight text-foreground">
                        {family.title}
                      </h3>
                      <p className="mt-3 text-sm leading-7 text-muted-foreground">
                        {family.body}
                      </p>
                    </article>
                  ))}
                </div>
              </div>

              <div className="section-frame p-6 text-sm leading-7">
                <Link href="/developers/verify" className="text-foreground underline underline-offset-4">Verify the public read-only tools</Link>{" · "}
                <Link href="/ucp/insights" className="text-foreground underline underline-offset-4">UCP Insights specification</Link>{" · "}
                <Link href="/decisions-and-execution" className="text-foreground underline underline-offset-4">Capability and funds-flow boundaries</Link>
              </div>
              <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
                <div className="space-y-4">
                  <p className="text-sm uppercase tracking-[0.18em] text-primary">
                    Sandbox request and response limits
                  </p>
                  <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    Create a hosted checkout link
                  </h2>
                  <p className="max-w-2xl text-base leading-8 text-muted-foreground">
                    This REST example returns a link for the buyer to review and pay.
                    Check the order status or wait for a webhook before reporting a successful purchase.
                  </p>
                </div>

                <div className="grid gap-4">
                  <div className="section-frame p-6 sm:p-7">
                    <p className="text-sm font-semibold text-foreground">Request example</p>
                    <pre className="mt-4 overflow-x-auto rounded-2xl border border-border/70 bg-background/80 p-4 text-sm text-foreground">
                      <code>{requestSnippet}</code>
                    </pre>
                    <p className="mt-3 text-sm leading-7 text-muted-foreground">
                      The <code className="font-mono text-foreground">quote_id</code> comes from{" "}
                      <code className="font-mono text-foreground">POST /agent/v1/quotes/preview</code>{" "}
                      (see{" "}
                      <Link href={routePaths.developersFirstCall} className="text-foreground underline underline-offset-4">
                        First call
                      </Link>
                      ). On this REST lane the API key is enough to quote and create the checkout; the
                      buyer pays on the hosted page.{" "}
                      <code className="font-mono text-foreground">X-Agent-User-JWT</code> is optional:
                      send it to tie the order to your signed-in end user. Checkout on the MCP and UCP
                      doors is different: it requires a verified buyer. The{" "}
                      <a href="https://api.pivota.cc/agent/docs/openapi.json" className="text-foreground underline underline-offset-4">
                        OpenAPI
                      </a>{" "}
                      lists the headers each endpoint accepts.
                    </p>
                  </div>
                  <div className="section-frame p-6 sm:p-7">
                    <p className="text-sm font-semibold text-foreground">Response contract limits</p>
                    <pre className="mt-4 overflow-x-auto rounded-2xl border border-border/70 bg-background/80 p-4 text-sm text-foreground">
                      <code>{responseSnippet}</code>
                    </pre>
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <p className="text-sm uppercase tracking-[0.18em] text-primary">
                    Execution boundaries
                  </p>
                  <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    Make the handoff and execution model explicit.
                  </h2>
                </div>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  {executionBoundaries.map((item) => (
                    <div key={item} className="section-frame px-5 py-5 text-sm leading-7 text-muted-foreground">
                      <CheckCircle2 className="mb-3 h-5 w-5 text-primary" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              <div className="section-frame px-6 py-8 sm:px-10 sm:py-10">
                <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
                  <div className="space-y-4">
                    <p className="text-sm uppercase tracking-[0.18em] text-primary">
                      What stays public vs what is in the console
                    </p>
                    <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                      Public docs for activation. Console for operational control.
                    </h2>
                    <p className="text-base leading-8 text-muted-foreground">
                      Builders should be able to understand the contract, auth, and execution model
                      without login. Account-specific controls and telemetry stay in the developer
                      console.
                    </p>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-border/70 bg-background/55 p-5">
                      <p className="text-sm font-semibold text-foreground">Visible without login</p>
                      <div className="mt-4 space-y-3">
                        {publicDocsItems.map((item) => (
                          <div key={item} className="text-sm leading-6 text-muted-foreground">
                            {item}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-border/70 bg-background/55 p-5">
                      <p className="text-sm font-semibold text-foreground">Inside the developer console</p>
                      <div className="mt-4 space-y-3">
                        {consoleItems.map((item) => (
                          <div key={item} className="text-sm leading-6 text-muted-foreground">
                            {item}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="section-frame px-6 py-8 sm:px-10 sm:py-10">
                <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
                  <div className="space-y-4">
                    <p className="text-sm uppercase tracking-[0.18em] text-primary">
                      Trust and proof
                    </p>
                    <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                      Public contract, not just conceptual positioning.
                    </h2>
                    <p className="text-base leading-8 text-muted-foreground">
                      The public API schema and MCP discovery describe available interfaces. Their
                      publication does not establish paid orders, fulfillment, or SDK compatibility.
                    </p>
                  </div>

                  <div className="grid gap-3">
                    {proofPoints.map((item) => (
                      <div key={item} className="rounded-2xl border border-border/70 bg-background/55 px-4 py-4 text-sm leading-7 text-muted-foreground">
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap gap-4 text-sm">
                  <Link href={routePaths.developersProtocols} className="text-primary hover:underline">
                    Protocols & compatibility
                  </Link>
                  <Link href={routePaths.developersRequestTypes} className="text-primary hover:underline">
                    Request types
                  </Link>
                </div>
              </div>

              <div className="section-frame px-6 py-8 sm:px-10 sm:py-10">
                <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight">
                      Ready to evaluate the callable surface directly?
                    </h2>
                    <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">
                      Start with API access and the first call, then move into request types, auth,
                      webhooks, and protocol positioning as the integration deepens.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm">
                    <a href={developerSignupPath} className="text-primary hover:underline">
                      Get API access
                    </a>
                    <Link href={routePaths.developersFirstCall} className="inline-flex items-center text-primary hover:underline">
                      View first call
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </Link>
                    <Link href="/#contact" className="text-primary hover:underline">
                      Talk to us
                    </Link>
                  </div>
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
