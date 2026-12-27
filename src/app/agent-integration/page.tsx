import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ProductMark } from "@/components/ProductLogo";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import McpExample from "@/components/McpExample";
import { productLinkRequest } from "@/lib/first-call.mjs";
import {
  buildMarketingMetadata, developerSandboxPath, developerSignupPath, developerLoginPath, routePaths,
  developerRestPath, developerWebhooksPath, developerOpenApiPath, developerEventsJsonPath,
} from "@/lib/marketing";
import { buildBreadcrumbJsonLd, buildSoftwareApplicationJsonLd } from "@/lib/schema";
import styles from "../home.module.css";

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
supported signed events before reporting success.
Without quote_id the call returns 400 QUOTE_REQUIRED_BEFORE_PURCHASE.

Production REST example. IDs are placeholders.
For simulated purchases, use the separate MCP sandbox.`;

export const metadata = buildMarketingMetadata({
  title: "Integrate MerchPaz and AgenPaz | Pivota for developers",
  description:
    "Use AgenPaz to turn a product URL into a buyer-approved order. Compare offers with MerchPaz, test checkout and read the public REST and webhook docs.",
  path: routePaths.agentIntegration,
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: routePaths.home },
  { name: "Agent Integration", path: routePaths.agentIntegration },
]);

const softwareJsonLd = buildSoftwareApplicationJsonLd({
  name: "Pivota Agent Integration",
  description:
    "AgenPaz checks product URLs and tracks buyer-approved orders over MCP. MerchPaz compares offers and attributes qualifying sales. Explore REST and webhooks for supported integrations.",
  path: routePaths.agentIntegration,
  featureList: [
    "Product URL verification and buyer-approved checkout",
    "REST API integration",
    "Hosted remote MCP endpoint and configuration guidance",
    "Webhook delivery and verification",
    "Execution across checkout, payment, and write-back",
  ],
});

const docs = [
  ["AgenPaz product-link example", routePaths.developersFirstCall + "#product-link"],
  ["Agent and partner guide", routePaths.agents],
  ["Developer quickstart", "https://developer.pivota.cc/agents"],
  ["REST API reference", developerRestPath],
  ["Webhook reference", developerWebhooksPath],
  ["OpenAPI JSON", developerOpenApiPath],
  ["Webhook event catalog JSON", developerEventsJsonPath],
  ["MerchPaz offers and referrals", routePaths.developersMerchPaz],
  ["Commission eligibility", routePaths.developersMerchPaz + "#cps"],
  ["AgenPaz sandbox purchase", routePaths.developersFirstCall + "#checkout"],
  ["Go-live steps", routePaths.developersFirstCall + "#go-live"],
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
    product: "AgenPaz",
    heading: "Verify a product link",
    body: "Check the seller, variant, quantity and price with prepare_purchase. Confirm the selection and delivery address with the buyer. If the item is ineligible, offer the store page before starting an order.",
    link: "See the product-link example", href: routePaths.developersFirstCall + "#product-link",
  },
  {
    product: "MerchPaz",
    heading: "Compare sellers when the buyer needs options",
    body: "A $22 pair of shoes arrives in four days. A $26 pair arrives in two. For a three-day deadline, recommend the faster seller after checking the same size, color and stock.",
    link: "Compare offers", href: routePaths.developersMerchPaz,
  },
  {
    product: "AgenPaz",
    heading: "Simulate a purchase",
    body: "Use a verified sandbox item and the Node.js example to sign a test buyer token. Open the buyer approval link, review the total and check the order until it completes. No card is charged.",
    link: "Run the checkout example", href: routePaths.developersFirstCall + "#checkout",
  },
  {
    heading: "Go live",
    body: "After the go-live checks, eligible purchases require a verified buyer and supported seller. AgenPaz supports domestic delivery in the US, Canada, Hong Kong and Japan. Check the seller’s payment options for each route.",
    link: "See the go-live steps", href: routePaths.developersFirstCall + "#go-live",
  },
] as const;

export default function AgentIntegrationPage() {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <JsonLd id="agent-integration-breadcrumb-jsonld" data={breadcrumbJsonLd} />
      <JsonLd id="agent-integration-software-jsonld" data={softwareJsonLd} />
      <main id="main-content" className="portal-width [overflow-wrap:anywhere]">
        <section className="grid items-center gap-10 py-10 lg:grid-cols-[1.06fr_1fr] lg:gap-16 lg:py-16">
          <div>
            <p className={styles.eyebrow}>For developers</p>
            <h1 className="portal-title">Turn a product link into a <span className="text-primary">buyer-approved order.</span></h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-600">
              Already recommending a product? AgenPaz checks the merchant’s link, handles eligible checkout
              with buyer approval and tracks the order. The item can be outside Pivota’s catalog.
            </p>
            <p className="mt-4 max-w-xl leading-7 text-zinc-600">
              Keep Stripe for your existing checkout. Pilot Pivota with a product another store sells.
              If that seller runs out, use MerchPaz to compare offers for the same variant across stores.
            </p>
            <div className={styles.actions}>
              <Link href={routePaths.developersFirstCall + "#product-link"} className={styles.primary}>Start with a link <ArrowRight aria-hidden /></Link>
              <Link href={routePaths.developersFirstCall + "#checkout"}>Simulate checkout</Link>
            </div>
          </div>
          <div className="min-w-0 space-y-4">
            <p className="text-[15px] leading-6 text-zinc-600">
              Example native MCP request with a fictional store. In production, send your agent key
              and verified buyer token to <code>https://commerce.mcp.pivota.cc/mcp</code>.
              This check places no order.
            </p>
            <McpExample name="prepare_purchase · Request body" command={productLinkRequest} />
            <p className="text-sm leading-6 text-zinc-600">
              After consent, call <code>start_purchase</code> once. Whenever <code>next_action.action_url</code> appears,
              share the latest link unchanged with the buyer alone. Poll <code>get_order</code> for the same order
              even without a link, until you reach a final status.
              Only <code>completed</code> confirms placement.
            </p>
            <p className="text-sm leading-6 text-zinc-600">
              To test, <a href={developerSignupPath} className="font-medium text-primary hover:underline">register your agent</a> and
              get a separate <a href={developerSandboxPath} className="font-medium text-primary hover:underline">sandbox key</a>.
              Simulate checkout with a verified test item in place of the fictional link.
            </p>
          </div>
        </section>

        <section className="grid gap-10 border-y border-border py-14 lg:grid-cols-[1fr_1.45fr] lg:gap-20 lg:py-20">
          <div>
            <h2 className="portal-heading max-w-md">Build your first purchase flow.</h2>
            <p className="mt-5 max-w-md leading-7 text-zinc-600">
              Can you earn from links you already have? Yes, if your written agreement and an active merchant
              program cover your seller, market and route. MerchPaz verifies attribution separately from
              AgenPaz order confirmation. <Link className="text-primary underline" href={routePaths.developersMerchPaz + "#cps"}>Check commission eligibility</Link>.
            </p>
            <Link className="mt-7 inline-flex items-center gap-2 font-medium text-primary hover:underline" href={routePaths.developersProtocols}>
              Protocols and payment support <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
          <ol className="space-y-8">
            {steps.map((step, index) => (
              <li key={step.href} className="flex gap-5">
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--pv-primary-50)] font-medium text-primary">{index + 1}</span>
                <div>
                  <h3 className="flex flex-wrap items-center gap-2 text-xl font-semibold leading-9 tracking-tight">
                    {"product" in step && <><ProductMark product={step.product} />{step.product} · </>}{step.heading}
                  </h3>
                  <p className="mt-2 leading-7 text-zinc-600">{step.body}</p>
                  <Link className="mt-3 inline-flex items-center gap-2 font-medium text-primary hover:underline" href={step.href}>
                    {step.link} <ArrowRight size={16} aria-hidden />
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid gap-10 py-14 lg:grid-cols-[1fr_1.25fr] lg:gap-20 lg:py-20">
          <div className="space-y-6 leading-7 text-zinc-600">
            <p className="font-semibold text-primary">Production REST for authorized merchants</p>
            <h2 className="portal-heading text-foreground">Create a hosted checkout link</h2>
            <p>
              This is a separate integration. AgenPaz purchases use native MCP and <code>get_order</code> polling.
              For a REST checkout intent, first request a quote using <code>POST /agent/v1/quotes/preview</code>.
              Pass the returned <code>quote_id</code> when creating a checkout intent.
              The buyer follows the link and pays on the merchant’s page.
            </p>
            <p>
              Use a key authorized for that merchant. Include <code>X-Agent-User-JWT</code> to
              associate the order with a signed-in user. Checkout via MCP or UCP requires a verified buyer.
            </p>
            <p>
              To simulate a purchase, <a href={developerSandboxPath} className="text-primary underline">open the sandbox</a> and generate a test key.
              The unmaintained <code>pivota-agent</code> package on PyPI points to a retired host.
            </p>
            <div className="flex flex-wrap gap-5 text-sm font-medium text-primary">
              <Link href={routePaths.developersFirstCall + "#checkout"} className="inline-flex items-center gap-2 hover:underline">
                Test a sandbox order <ArrowRight size={16} aria-hidden />
              </Link>
              <a href={developerRestPath} className="inline-flex items-center gap-2 hover:underline">
                Public REST reference <ArrowUpRight size={16} aria-hidden />
              </a>
              <a href={developerWebhooksPath} className="inline-flex items-center gap-2 hover:underline">
                Public webhook reference <ArrowUpRight size={16} aria-hidden />
              </a>
            </div>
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
              Read REST and webhook documentation without signing in. Sign in to manage keys,
              configure supported webhook destinations or inspect private delivery attempts.
              AgenPaz purchases send no webhooks in production or sandbox.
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
