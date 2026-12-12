import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import McpExample from "@/components/McpExample";
import PageChrome from "@/components/PageChrome";
import { portalSearch, publicSearch, sandboxExamples } from "@/lib/first-call.mjs";
import { buildMarketingMetadata, developerSignupPath, routePaths } from "@/lib/marketing";
import { buildBreadcrumbJsonLd } from "@/lib/schema";
import styles from "../../home.module.css";

export const metadata = buildMarketingMetadata({
  title: "First API call and sandbox checkout | Pivota",
  description:
    "Check your developer key with a read-only catalog search. Use separate sandbox credentials to test AgenPaz approval and order confirmation.",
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
    title: "Check access",
    body: (
      <>
        Look for <code>start_purchase</code> and <code>get_order</code> in <code>result.tools</code>.
        If either is missing, ask Pivota to check your sandbox access.
      </>
    ),
  },
  {
    name: "search_catalog",
    command: sandboxExamples.search,
    title: "Find an eligible offer",
    body: (
      <>
        Search again in the sandbox. Check that <code>result._meta.sandbox</code> is <code>true</code>
        on this search and each subsequent tool call. Stop on an error or a missing marker.
        Use a US store enabled for testing. Skip referral-only
        offers marked <code>affiliate_outbound</code>. Choose a product with a seller ID
        you can verify. The catalog placeholder <code>external_seed</code> cannot identify a seller.
      </>
    ),
  },
  {
    name: "get_product",
    command: sandboxExamples.product,
    title: "Confirm the seller, variant and price",
    body: (
      <>
        Replace <code>SELLER_ID</code> and <code>PRODUCT_ID</code> with the merchant and product IDs
        from the same offer. Use the current price returned here. If there are multiple variants,
        keep the selected variant’s numeric ID as a string.
      </>
    ),
  },
  {
    name: "start_purchase",
    command: sandboxExamples.purchase,
    title: "Request buyer approval",
    body: (
      <>
        Set <code>PIVOTA_BUYER_JWT</code> to a signed test buyer token from your registered issuer.
        Include a signed session ID such as <code>sid</code>. Use the same buyer for order checks.
        Replace the example IDs, shipping details, phone
        and email with test data. Omit <code>variant_id</code> for a single variant.
        Set <code>expected_unit_price_minor</code> in cents ($19.99 is 1999) and
        use the terms version the buyer accepted. Give each purchase a unique idempotency key
        of at least eight printable ASCII characters.
        For a retry, reuse the same key and unchanged request. Keep the returned <code>order_id</code>.
      </>
    ),
  },
  {
    name: "get_order",
    command: sandboxExamples.order,
    title: "Follow buyer actions and confirm the order",
    body: (
      <>
        Replace <code>ORDER_ID</code> with the ID from <code>start_purchase</code>. Pass each{" "}
        <code>next_action.action_url</code> returned by either call unchanged to the buyer for card setup or approval.
        Wait <code>poll_after_seconds</code> between checks. Stop on a terminal error and
        report success only when <code>status</code> is <code>completed</code>.
        The sandbox sends no webhooks and creates no store order.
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

      <main id="main-content" className="portal-width py-9 lg:py-14">
        <PageChrome items={breadcrumbs} />
        <section className="grid items-center gap-8 py-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:py-14">
          <div>
            <p className={styles.eyebrow}>First API call</p>
            <h1 className="portal-heading">Search the catalog with your API key.</h1>
            <p className="mt-5 leading-7 text-muted-foreground">
              Create a key in the developer portal and store it in <code>PIVOTA_API_KEY</code>.
              Run this read-only request from your terminal. It searches the production catalog
              without starting checkout.
            </p>
            <p className="mt-4 leading-7 text-muted-foreground">
              Check for a JSON-RPC error or <code>result.isError</code> even if HTTP returns 200.
              Parse the JSON in <code>result.content[0].text</code> to read the matching products.
            </p>
            <div className={styles.actions}>
              <a className={styles.primary} href={developerSignupPath}>Get an API key <ArrowRight aria-hidden /></a>
              <a href="#sandbox">Test a purchase</a>
            </div>
          </div>
          <div className="space-y-4">
            <McpExample name="search_catalog" command={portalSearch} />
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium text-primary">
                Try a public search without a key
                <ChevronDown className="size-4 group-open:rotate-180" aria-hidden />
              </summary>
              <div className="mt-4">
                <McpExample name="Public search_catalog" command={publicSearch} />
              </div>
            </details>
          </div>
        </section>

        <section id="sandbox" className="grid gap-8 border-y border-border py-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-14">
          <div>
            <p className={styles.eyebrow}>Partner sandbox</p>
            <h2 className="portal-heading">Simulate an AgenPaz purchase.</h2>
            <p className="mt-5 leading-7 text-muted-foreground">
              Ask Pivota for a sandbox agent and an <code>ak_test_</code> key.
              Register your buyer token issuer, JWKS URL and audience with Pivota.
              Portal keys work in production only.
            </p>
            <p className="mt-4 leading-7 text-muted-foreground">
              Store the test key in <code>PIVOTA_SANDBOX_KEY</code>. Send every test request
              to <code>https://sandbox.mcp.pivota.cc/mcp</code> with <code>X-Agent-API-Key</code>.
              Buyer calls also require <code>X-Agent-User-JWT</code>.
              Use test data only. No card is charged.
            </p>
            <div className="mt-6 flex flex-wrap gap-5 text-sm font-medium text-primary">
              <Link className="hover:underline" href="/#contact">Request sandbox access</Link>
              <a className="inline-flex items-center gap-2 hover:underline" href="https://developer.pivota.cc/docs?tab=sandbox">
                Sandbox documentation <ArrowRight className="size-4" aria-hidden />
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
            <h2 className="text-3xl font-semibold tracking-tight">Other production integrations</h2>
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
          <div className="divide-y divide-border border-y border-border text-[15px] leading-7 text-muted-foreground">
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
