import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import {
  buildMarketingMetadata, developerSignupPath, developerLoginPath, routePaths,
} from "@/lib/marketing";
import { buildBreadcrumbJsonLd, buildSoftwareApplicationJsonLd } from "@/lib/schema";
import styles from "../home.module.css";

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
The buyer follows checkout_url to review and pay.
Confirm the order and payment through order reads or
webhooks before reporting success.
Without quote_id the call returns 400 QUOTE_REQUIRED_BEFORE_PURCHASE.

API checked 7 November 2026. Example IDs are placeholders.
Run only with a coordinated sandbox merchant and test credentials.`;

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

const docs = [
  ["First API call", routePaths.developersFirstCall],
  ["Request types", routePaths.developersRequestTypes],
  ["Authentication and webhooks", routePaths.developersAuthWebhooks],
  ["Protocols and payment support", routePaths.developersProtocols],
  ["Test public MCP tools", routePaths.developersVerify],
  ["UCP Insights specification", "/ucp/insights"],
  ["Decisions and execution", "/decisions-and-execution"],
  ["Merchant onboarding", routePaths.merchantOnboarding],
  ["Store readiness", routePaths.aiReadiness],
  ["Merchant-native checkout", routePaths.merchantNativeCheckout],
];

const steps = [
  {
    heading: "Compare offers with MerchPaz",
    body: "Match a product and variant to prices, promotions and stock across stores. The commerce graph connects those offers. Your agent can recommend one that fits the buyer’s request and earn a cost-per-sale commission for your platform on qualifying sales.",
  },
  {
    heading: "Choose the checkout path",
    body: "Some stores support product links or a hosted checkout. For automated orders, AgenPaz asks a verified buyer to review the store, items, quantity, delivery details and maximum charge. Only the buyer can approve each order.",
  },
  {
    heading: "Submit an approved order",
    body: "At eligible stores, AgenPaz automates checkout through a payment partner. One integration supports Visa Intelligent Commerce and Mastercard Agent Pay tokens. Digital wallets can also fund purchases where the market, merchant and provider support them.",
  },
  {
    heading: "Wait for confirmation",
    body: "Use order reads or signed webhooks to confirm payment and order status. Track fulfillment, refunds and cancellations separately. The store and its payment providers handle funds.",
  },
];

export default function AgentIntegrationPage() {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <JsonLd id="agent-integration-breadcrumb-jsonld" data={breadcrumbJsonLd} />
      <JsonLd id="agent-integration-software-jsonld" data={softwareJsonLd} />
      <main id="main-content" className="portal-width">
        <section className="grid items-center gap-10 py-14 lg:grid-cols-[1.06fr_1fr] lg:gap-16 lg:py-24">
          <div>
            <p className={styles.eyebrow}>For developers</p>
            <h1 className="portal-title">Add shopping and checkout to <span className="text-primary">your AI agent.</span></h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-600">
              Compare merchant offers with MerchPaz and automate buyer-approved purchases
              with AgenPaz. Get a test API key through the self-service developer portal.
            </p>
            <div className={styles.actions}>
              <a href={developerSignupPath} className={styles.primary}>Start building <ArrowRight aria-hidden /></a>
              <Link href={routePaths.developersFirstCall}>First API call</Link>
            </div>
          </div>
          <section className="min-w-0 rounded-2xl bg-[#211f37] p-6 text-white sm:p-9">
            <p className="mb-6 font-mono text-sm text-[#c8c2ff]">GET /agent/v1/merchants</p>
            <h2 className="text-3xl font-medium tracking-[-0.04em]">Check your merchant access</h2>
            <pre className="my-6 overflow-x-auto border-y border-white/15 py-6 text-sm leading-7"><code>{publicQuickstartSnippet}</code></pre>
            <p className="leading-7 text-white/80">
              Choose a confirmed sandbox merchant from the response. Use test credentials
              until Pivota activates live purchases for your integration.
            </p>
            <a href="https://api.pivota.cc/agent/docs/openapi.json" className="mt-6 inline-flex items-center gap-2 font-medium hover:underline">
              OpenAPI specification <ArrowUpRight size={16} aria-hidden />
            </a>
          </section>
        </section>

        <section className="grid gap-10 border-y border-border py-14 lg:grid-cols-[1fr_1.45fr] lg:gap-20 lg:py-20">
          <div>
            <h2 className="portal-heading max-w-md">From a product search to a paid order</h2>
            <Link className="mt-7 inline-flex items-center gap-2 font-medium text-primary hover:underline" href={routePaths.developersProtocols}>
              Protocols and payment support <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
          <ol className="space-y-8">
            {steps.map(({ heading, body }, index) => (
              <li key={heading} className="flex gap-5">
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--pv-primary-50)] font-medium text-primary">{index + 1}</span>
                <div>
                  <h3 className="text-xl font-semibold leading-9 tracking-tight">{heading}</h3>
                  <p className="mt-2 leading-7 text-zinc-600">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid gap-10 py-14 lg:grid-cols-[1fr_1.25fr] lg:gap-20 lg:py-20">
          <div className="space-y-6 leading-7 text-zinc-600">
            <p className="font-semibold text-primary">REST API example</p>
            <h2 className="portal-heading text-foreground">Create a hosted checkout link</h2>
            <p>
              First request a quote using <code>POST /agent/v1/quotes/preview</code>.
              Pass the returned <code>quote_id</code> when creating a checkout intent.
              The buyer follows the link and pays on the merchant’s page.
            </p>
            <p>
              For this REST flow an API key is sufficient. Include <code>X-Agent-User-JWT</code> to
              associate the order with a signed-in user. Checkout via MCP or UCP requires a verified buyer.
            </p>
            <p>
              Use REST for production. The unmaintained <code>pivota-agent</code> package on PyPI
              points to a retired host. There is no supported Python SDK today.
            </p>
            <Link href={routePaths.developersFirstCall} className="inline-flex items-center gap-2 font-medium text-primary hover:underline">
              Test a sandbox order <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
          <div className="min-w-0 space-y-5">
            <pre className="overflow-x-auto rounded-2xl bg-[#211f37] p-5 text-[13px] leading-6 text-white sm:p-7"><code>{requestSnippet}</code></pre>
            <pre className="whitespace-pre-wrap rounded-2xl bg-[var(--pv-primary-50)] p-5 text-[13px] leading-6 sm:p-7">{responseSnippet}</pre>
          </div>
        </section>

        <section className="grid gap-12 border-t border-border py-14 lg:grid-cols-2 lg:gap-20 lg:py-20">
          <div className="space-y-5 leading-7">
            <h2 className="portal-heading">Explore the API</h2>
            <p className="text-zinc-600">
              Try four read-only research tools without a key at <code>https://mcp.pivota.cc/mcp</code>.
              For scoped access, use <code>https://commerce.mcp.pivota.cc/mcp</code> with a remote
              MCP client that supports OAuth. Verify tool availability before relying on checkout or order actions.
            </p>
            <p className="text-zinc-600">
              In the developer portal, manage API keys, review usage and order activity,
              configure webhook destinations and inspect delivery attempts.
            </p>
            <div className="flex flex-wrap gap-5 font-medium text-primary">
              <a className="hover:underline" href={developerLoginPath}>Developer login</a>
              <Link className="hover:underline" href="/#contact">Talk to us</Link>
            </div>
          </div>
          <nav className="divide-y divide-border" aria-label="Developer guides">
            {docs.map(([label, href]) => (
              <Link key={href} href={href} className="flex items-center justify-between gap-5 py-3 font-medium hover:text-primary">
                {label} <ArrowRight size={16} aria-hidden />
              </Link>
            ))}
          </nav>
        </section>
      </main>
      <Footer />
    </div>
  );
}
