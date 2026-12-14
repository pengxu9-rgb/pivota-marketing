import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import McpExample from "@/components/McpExample";
import PageChrome from "@/components/PageChrome";
import { portalSearch, publicSearch, sandboxExamples } from "@/lib/first-call.mjs";
import { buildMarketingMetadata, developerSandboxPath, developerSignupPath, routePaths } from "@/lib/marketing";
import { buildBreadcrumbJsonLd } from "@/lib/schema";
import styles from "../../home.module.css";

export const metadata = buildMarketingMetadata({
  title: "First API call and sandbox checkout | Pivota",
  description:
    "Create a sandbox key in the developer portal, run a catalog search and test buyer approval and order confirmation with AgenPaz.",
  path: routePaths.developersFirstCall,
});

const breadcrumbs = [
  { label: "Home", href: routePaths.home },
  { label: "Agent Integration", href: routePaths.agentIntegration },
  { label: "First Call" },
];

const sandboxSteps = [
  {
    name: "tools/list",
    command: sandboxExamples.list,
    title: "Check the available tools",
    body: (
      <>
        Look for <code>start_purchase</code> and <code>get_order</code> in <code>result.tools</code>.
        If either is missing, check your endpoint and test key before continuing.
      </>
    ),
  },
  {
    name: "get_offers",
    command: sandboxExamples.offers,
    title: "Compare US offers",
    body: (
      <>
        Replace <code>PRODUCT_ID</code> with a search result’s <code>product_id</code>.
        Inspect <code>best_offer.value</code> and <code>signals[].value</code> for price, stock and route.
        An <code>affiliate_outbound</code> link leads to a store. Never follow it for a simulated order.
      </>
    ),
  },
  {
    name: "get_product",
    command: sandboxExamples.product,
    title: "Verify the seller and variant",
    body: (
      <>
        Use the matching <code>merchant_id</code> and <code>product_id</code> for the selected item.
        The placeholder <code>external_seed</code> cannot identify a seller. Check stock and use the
        selected variant’s current price and currency. The search price can differ. An in-stock result alone does not guarantee checkout.
      </>
    ),
  },
  {
    name: "start_purchase",
    command: sandboxExamples.purchase,
    title: "Request a simulated purchase",
    body: (
      <>
        Send the same product and seller IDs. Use the selected numeric <code>variant_id</code> as a string
        for a multi-variant item. Enter the price in minor units ($19.99 is 1999), the terms version
        the buyer accepted and test contact and shipping details. Use a unique <code>idempotency_key</code>
        of at least eight characters. Reuse it only for an identical retry. Save the returned <code>order_id</code>.
      </>
    ),
  },
  {
    name: "get_order",
    command: sandboxExamples.order,
    title: "Follow buyer approval through confirmation",
    body: (
      <>
        Replace <code>ORDER_ID</code> and use the same buyer. Give the buyer the returned{" "}
        <code>next_action.action_url</code> unchanged for card setup or approval. Poll after{" "}
        <code>poll_after_seconds</code> and follow any new action. Stop on a terminal error.
        Only <code>status: completed</code> confirms success. Select <strong>Check status</strong> in
        the portal to verify the simulation. There is no store order or sandbox webhook.
      </>
    ),
  },
];

export default function DevelopersFirstCallPage() {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <JsonLd
        id="developers-first-call-breadcrumb-jsonld"
        data={buildBreadcrumbJsonLd(breadcrumbs.map(({ label, href }) => ({ name: label, path: href ?? routePaths.developersFirstCall })))}
      />

      <main id="main-content" className="portal-width py-9 [overflow-wrap:anywhere] lg:py-14">
        <PageChrome items={breadcrumbs} />
        <section id="sandbox" className="grid scroll-mt-20 items-center gap-8 py-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:py-14">
          <div className="min-w-0">
            <p className={styles.eyebrow}>First API call</p>
            <h1 className="portal-heading">Search the sandbox catalog.</h1>
            <ol className="mt-6 list-decimal space-y-3 pl-5 leading-7 text-muted-foreground marker:text-primary">
              <li>
                <a className="font-medium text-primary hover:underline" href={developerSignupPath}>Register your agent</a>{" "}
                and save the production key separately. Choose <strong>Sign in and set up sandbox</strong>.
                Already signed in? Open the sandbox and choose <strong>Set up sandbox</strong>.
              </li>
              <li>
                Save the separate <code>ak_test_</code> key when it appears. You can only see it once.
                If you lose it, create a <strong>New test key</strong> and revoke the old one.
              </li>
              <li>
                Choose <strong>Run test search</strong> to find “niacinamide serum” in the US catalog.
                You’ll see the product count and first match. No buyer token is needed.
              </li>
            </ol>
            <div className={styles.actions}>
              <a className={styles.primary} href={developerSandboxPath}>Open sandbox <ArrowRight aria-hidden /></a>
              <a href="#checkout">Test a purchase</a>
            </div>
          </div>
          <div className="min-w-0 space-y-4">
            <p className="leading-7 text-muted-foreground">
              To run the same search in your terminal, set <code>SANDBOX_AGENT_KEY</code> locally to your test key.
              Use it only at <code className="inline-block max-w-full break-all text-[13px] sm:text-sm">https://sandbox.mcp.pivota.cc/mcp</code>.
            </p>
            <McpExample name="Sandbox search_catalog" command={sandboxExamples.search} />
            <p className="text-sm leading-6 text-muted-foreground">
              Even on HTTP 200, stop if <code>error</code> is present or <code>result.isError</code> is true.
              Check <code>result._meta.sandbox</code> is <code>true</code> on each tool call.
              Parse the JSON in <code>result.content[0].text</code> to read <code>products</code>.
            </p>
          </div>
        </section>

        <section id="checkout" className="grid scroll-mt-20 gap-8 border-y border-border py-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-14">
          <div className="min-w-0">
            <p className={styles.eyebrow}>Sandbox checkout</p>
            <h2 className="portal-heading">Simulate an AgenPaz purchase.</h2>
            <p className="mt-5 leading-7 text-muted-foreground">
              In the <a className="font-medium text-primary hover:underline" href={developerSandboxPath}>sandbox</a>,
              choose <strong>Register buyer issuer</strong>. Enter the issuer, a public HTTPS URL for your
              verification keys (JWKS) and the audience. Select <strong>Save issuer</strong>.
            </p>
            <p className="mt-4 leading-7 text-muted-foreground">
              Sign a short-lived test buyer JWT with the corresponding private key. Match <code>iss</code> and{" "}
              <code>aud</code> to your registration. Include a stable buyer <code>sub</code>, session <code>sid</code>,{" "}
              <code>iat</code> and <code>exp</code>. Use a matching <code>kid</code> in the header.
            </p>
            <p className="mt-4 leading-7 text-muted-foreground">
              Set <code>PIVOTA_BUYER_JWT</code> locally. Only the purchase and order calls below need{" "}
              <code>X-Agent-User-JWT</code> alongside your test key. Use test data and a sandbox card only.
              The buyer may need a passkey or one-time code. No card is charged.
            </p>
            <aside className="mt-6 space-y-2 rounded-xl border border-border bg-muted/40 p-5 text-sm leading-6 text-muted-foreground [overflow-wrap:anywhere]">
              <h3 className="font-semibold text-foreground">If checkout stops before approval</h3>
              <p>
                Check <code>error.detail.refusal_code</code> in the tool response.
                For <code>merchant_not_eligible</code>, choose a different US store.
                For <code>row_variant_unverified</code>, the sandbox could not verify that variant.
              </p>
              <p>
                Stop on a refusal. If it persists, share the product and variant IDs with{" "}
                <a className="font-medium text-primary hover:underline" href="mailto:contact@pivota.cc?subject=Sandbox%20checkout%20refusal">Pivota support</a>.
                Keep keys and buyer tokens private.
              </p>
            </aside>
            <div className="mt-6 flex flex-wrap gap-5 text-sm font-medium text-primary">
              <a className="inline-flex items-center gap-2 hover:underline" href="https://developer.pivota.cc/docs?tab=sandbox">
                Sandbox documentation <ArrowRight className="size-4" aria-hidden />
              </a>
              <a className="hover:underline" href="mailto:contact@pivota.cc?subject=Sandbox%20test%20card%20guide">
                Request the test card guide
              </a>
            </div>
          </div>

          <ol className="min-w-0 divide-y divide-border">
            {sandboxSteps.map(({ title, body, name, command }, index) => (
              <li key={name} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 py-6 first:pt-0 last:pb-0 sm:gap-x-5">
                <span className="grid size-8 place-items-center rounded-full bg-accent text-sm font-semibold text-primary" aria-hidden>{index + 1}</span>
                <div>
                  <h3 className="text-lg font-semibold leading-8 tracking-tight">{title}</h3>
                  <p className="mt-1.5 text-[15px] leading-6 text-muted-foreground">{body}</p>
                </div>
                <details className="group col-span-2 mt-3">
                  <summary className="ml-11 flex cursor-pointer list-none items-center gap-2 font-mono text-sm font-medium text-primary sm:ml-[3.25rem]">
                    {name} <ChevronDown className="size-4 group-open:rotate-180" aria-hidden />
                  </summary>
                  <div className="mt-3">
                    <McpExample name={name} command={command} />
                  </div>
                </details>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid gap-8 py-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-14">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight">Production integrations</h2>
            <p className="mt-4 max-w-md leading-7 text-muted-foreground">
              These routes depend on the merchant and your permissions. Keep production orders
              separate from sandbox tests.
            </p>
            <div className="mt-5 flex flex-wrap gap-5 text-sm font-medium text-primary">
              <Link href={routePaths.developersRequestTypes}>Request types</Link>
              <Link href={routePaths.developersAuthWebhooks}>Auth & webhooks</Link>
              <a href="https://api.pivota.cc/agent/docs/openapi.json">REST reference</a>
            </div>
          </div>
          <div className="min-w-0 divide-y divide-border border-y border-border text-[15px] leading-7 text-muted-foreground">
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-semibold text-foreground">
                Search with a production key <ChevronDown className="size-4 group-open:rotate-180" aria-hidden />
              </summary>
              <p className="my-4">
                Set <code>PIVOTA_API_KEY</code> to the production key you saved at signup. This read-only search
                uses <code>commerce.mcp.pivota.cc</code>. Live purchases require separate activation.
              </p>
              <McpExample name="Production search_catalog" command={portalSearch} />
            </details>
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-semibold text-foreground">
                Try a public search without a key <ChevronDown className="size-4 group-open:rotate-180" aria-hidden />
              </summary>
              <div className="mt-4">
                <McpExample name="Public search_catalog" command={publicSearch} />
              </div>
            </details>
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-semibold text-foreground">
                REST for integrated merchants <ChevronDown className="size-4 group-open:rotate-180" aria-hidden />
              </summary>
              <p className="mt-4">
                On <code>https://api.pivota.cc</code>, send <code>X-API-Key</code> with
                <code> GET /agent/v1/merchants</code>. A new account may have no merchants.
                Use <code>?scope=mine</code> for stores with prior orders. Match a merchant ID
                from your authorized list to a <code>GET /agent/v1/products/search?query=...</code> result.
              </p>
              <p className="mt-3">
                For an authorized live purchase, request <code>POST /agent/v1/quotes/preview</code>
                with the selected variant and shipping address. Pass the returned <code>quote_id</code>
                to <code>POST /agent/v1/orders/create</code>. Keep the merchant, items, discounts,
                shipping address and delivery selection identical. If any change, request a fresh
                quote to avoid <code>409 QUOTE_MISMATCH</code>.
              </p>
            </details>
            <details id="protocol-merchants" className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-semibold text-foreground">
                UCP for protocol merchants <ChevronDown className="size-4 group-open:rotate-180" aria-hidden />
              </summary>
              <p className="mt-4">
                Use <code>GET /agent/v1/merchants?scope=protocol&amp;market=US</code> with
                your REST key. Each row lists a <code>merchant_domain</code>, market and
                <code> checkout_routes</code>. These merchants use
                <code> https://commerce.mcp.pivota.cc/ucp/mcp</code>. Respect <code>Retry-After</code>
                if the list is rebuilding.
              </p>
              <p className="mt-3">
                For <code>storefront_checkout</code>, use <code>search_catalog</code> and
                <code> create_checkout</code> with a verified buyer and the buyer’s country
                in <code>checkout.context.address_country</code>. When the status is
                <code> requires_escalation</code>, send the buyer to the returned <code>continue_url</code>
                to review the final price and complete checkout at the store.
              </p>
              <p className="mt-3">
                The <code>agentic_checkout</code> pilot requires an eligible key, store and market,
                plus a verified buyer token. Follow the buyer approval URL and poll
                <code> get_checkout</code> for confirmation.
              </p>
            </details>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
