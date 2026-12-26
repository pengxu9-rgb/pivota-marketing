import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ProductMark } from "@/components/ProductLogo";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import McpExample from "@/components/McpExample";
import { sandboxExamples } from "@/lib/first-call.mjs";
import {
  buildMarketingMetadata, developerSandboxPath, developerSignupPath, developerLoginPath, routePaths,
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
webhooks before reporting success.
Without quote_id the call returns 400 QUOTE_REQUIRED_BEFORE_PURCHASE.

Production REST example. IDs are placeholders.
For simulated purchases, use the separate MCP sandbox.`;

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
  ["Agent and partner guide", routePaths.agents],
  ["Developer quickstart", "https://developer.pivota.cc/agents"],
  ["First API call", routePaths.developersFirstCall],
  ["MerchPaz offers and referrals", routePaths.developersMerchPaz],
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
    product: "MerchPaz",
    heading: "Choose an offer",
    body: "Compare sellers for one variant. Try changing the buyer’s priority from price to delivery speed, then see how a referral and a return affect commission in a local example.",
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
    body: "Live purchases open on their own once your agent passes every check. There is no review. AgenPaz buys in the US, Canada, Hong Kong and Japan, in each market’s own currency. Commission programs have separate eligibility.",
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
            <h1 className="portal-title">Add shopping and checkout to <span className="text-primary">your AI agent.</span></h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-600">
              Start with a test key. Compare offers with MerchPaz and simulate a buyer-approved order with AgenPaz.
            </p>
            <div className={styles.actions}>
              <Link href={routePaths.developersFirstCall} className={styles.primary}>Start in the sandbox <ArrowRight aria-hidden /></Link>
              <Link href={routePaths.developersMerchPaz}>Try an example</Link>
            </div>
          </div>
          <div className="space-y-4">
            <p className="text-[15px] leading-6 text-zinc-600">
              <a href={developerSignupPath} className="font-medium text-primary hover:underline">Register your agent</a>,
              then <a href={developerSandboxPath} className="font-medium text-primary hover:underline">open Sandbox</a>.
              Save the separate <code>ak_test_</code> key as <code>SANDBOX_AGENT_KEY</code> in your terminal.
            </p>
            <McpExample name="Sandbox search_catalog" command={sandboxExamples.search} />
            <p className="text-sm leading-6 text-zinc-600">No key yet? <Link className="font-medium text-primary hover:underline" href={routePaths.developersVerify}>Try four public tools</Link> without registering.</p>
          </div>
        </section>

        <section className="grid gap-10 border-y border-border py-14 lg:grid-cols-[1fr_1.45fr] lg:gap-20 lg:py-20">
          <div>
            <h2 className="portal-heading max-w-md">From discovery to checkout.</h2>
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
            <p className="font-semibold text-primary">Production REST example</p>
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
              To simulate a purchase, <a href={developerSandboxPath} className="text-primary underline">open the sandbox</a> and generate a test key.
              The unmaintained <code>pivota-agent</code> package on PyPI points to a retired host.
            </p>
            <div className="flex flex-wrap gap-5 text-sm font-medium text-primary">
              <Link href={routePaths.developersFirstCall + "#checkout"} className="inline-flex items-center gap-2 hover:underline">
                Test a sandbox order <ArrowRight size={16} aria-hidden />
              </Link>
              <a href="https://api.pivota.cc/agent/docs/openapi.json" className="inline-flex items-center gap-2 hover:underline">
                REST reference <ArrowUpRight size={16} aria-hidden />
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
