import Link from "next/link";
import { ArrowRight, ChevronDown, Download } from "lucide-react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import McpExample from "@/components/McpExample";
import { ProductLogo } from "@/components/ProductLogo";
import PageChrome from "@/components/PageChrome";
import { portalSearch, productLinkRequest, publicSearch, sandboxExamples, sandboxItems } from "@/lib/first-call.mjs";
import { buildMarketingMetadata, developerGoLivePath, developerGuidePath, developerRestPath, developerWebhooksPath, developerSandboxPath, developerSignupPath, routePaths } from "@/lib/marketing";
import { buildBreadcrumbJsonLd } from "@/lib/schema";
import styles from "../../home.module.css";

export const metadata = buildMarketingMetadata({
  title: "First API call and sandbox checkout | Pivota",
  description:
    "Turn a store product URL into a buyer-approved order with AgenPaz. Check the variant, handle ineligible items and simulate a purchase with a verified test item.",
  path: routePaths.developersFirstCall,
});

const breadcrumbs = [
  { label: "Home", href: routePaths.home },
  { label: "Agent Integration", href: routePaths.agentIntegration },
  { label: "First Call" },
];

// Same markets as the full guide at developerGuidePath. Change both together.
const liveMarkets = [
  { name: "United States", country: "US", currency: "USD" },
  { name: "Canada", country: "CA", currency: "CAD" },
  { name: "Hong Kong", country: "HK", currency: "HKD" },
  { name: "Japan", country: "JP", currency: "JPY" },
];

const walkthrough = [
  {
    title: "Preview a test item",
    command: "node pivota-sandbox.mjs search",
    body: <>Use Node.js 20 or later. In the download folder, <a href="#sandbox" className="font-medium text-primary hover:underline">set your test key</a> as <code>SANDBOX_AGENT_KEY</code>.
      The example searches for serum, then separately checks for a verified US item. Review the seller,
      variant, item price and demo terms. If none is available, stop and try again later.</>,
  },
  {
    title: "Register a test buyer issuer",
    command: "node pivota-sandbox.mjs init",
    body: <>Run <code>init</code>, then publish only <code>pivota-sandbox.jwks.json</code> at a public HTTPS URL that returns the raw JSON.
      Keep <code>~/.pivota-sandbox</code> private. In{" "}
      <a href={developerSandboxPath} className="font-medium text-primary hover:underline">Sandbox</a>, select{" "}
      <strong>Register buyer issuer</strong>. Paste the printed issuer and audience, enter the public JWKS URL
      and save. The example signs buyer tokens locally.</>,
  },
  {
    title: "Approve one simulation",
    command: "node pivota-sandbox.mjs checkout --confirm",
    body: <>Run this only after reviewing the preview and accepting the demo terms.
      The example rechecks the item and starts one simulation. Open each private buyer link in your regular
      browser, use a sandbox card and approve the final quote yourself. Leave the terminal open until
      the order reports <code>completed</code>.</>,
  },
  {
    title: "Resume if interrupted",
    command: "node pivota-sandbox.mjs resume",
    body: <>If the link was used or the page stalled, check the same order first. Follow any new buyer action.
      After a terminal failure, use <code>node pivota-sandbox.mjs reset</code> and begin again with search.
      After success, select <strong>Check status</strong> in the portal.</>,
  },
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
    name: "GET /sandbox/checkout-examples",
    command: sandboxItems,
    title: "Get a verified test item",
    body: (
      <>
        This read-only endpoint uses your test key alone. Require HTTP 200, <code>sandbox: true</code> and a nonempty{" "}
        <code>examples</code> array. Keep one row’s seller, product, variant and unit price together.
        If the list is empty, stop. A search result or a referral offer cannot substitute for this check.
      </>
    ),
  },
  {
    name: "get_offers",
    command: sandboxExamples.offers,
    title: "Compare US offers",
    body: (
      <>
        Replace <code>PRODUCT_ID</code> with the example’s <code>product_id</code>.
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
        Use the example’s <code>merchant_id</code> and <code>product_id</code>. Stop if its price or variant changed.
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
        Use the current example values in place of the placeholders below, including the unit price. Use the selected numeric <code>variant_id</code> as a string
        for a multi-variant item. Enter <code>expected_unit_price_minor</code> in minor units ($19.99 is 1999), the terms version
        the buyer accepted and test contact and shipping details. Write the phone in international format for every country:{" "}
        <code>+</code>, the country code, then the number, such as <code>+14155550123</code>. Use a unique <code>idempotency_key</code>{" "}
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
        Replace <code>ORDER_ID</code> and use the same buyer. Whenever <code>next_action.action_url</code> is present,
        give it to the buyer unchanged, whatever the <code>kind</code>. Use the newest link for each step. Poll after{" "}
        <code>poll_after_seconds</code> until the status is <code>completed</code>, <code>failed</code>,{" "}
        <code>refused</code> or <code>expired</code>. Only <code>status: completed</code> confirms success.
        Amounts in <code>totals</code> are in minor units: <code>our_price_minor</code>, <code>shipping_minor</code>,{" "}
        <code>tax_minor</code>, <code>quoted_total_minor</code> and <code>final_total_minor</code>. A value is missing or empty until it is known.
        Select <strong>Check status</strong> in the portal to verify the simulation. No order reaches a store,
        and these purchases send no webhooks.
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
        <nav aria-label="Quickstart sections" className="mt-5 flex flex-wrap gap-x-6 gap-y-3 border-b border-border pb-5 text-sm font-medium text-primary">
          <a className="hover:underline" href="#product-link">Start with a product link</a>
          <a className="hover:underline" href="#sandbox">Test search</a>
          <Link className="hover:underline" href={routePaths.developersMerchPaz}>MerchPaz offers</Link>
          <a className="hover:underline" href="#checkout">AgenPaz checkout</a>
          <a className="hover:underline" href="#requests">API requests</a>
          <a className="hover:underline" href="#go-live">Go live</a>
        </nav>
        <header className="border-b border-border py-10 lg:py-14">
          <p className={styles.eyebrow}>First API call</p>
          <h1 className="portal-heading">Start with a product link.</h1>
          <p className="mt-5 max-w-3xl leading-7 text-muted-foreground">
            Check the merchant’s product page with AgenPaz. If you need another seller, compare offers with MerchPaz. Give your coding agent the{" "}
            <a className="font-medium text-primary underline" href={developerGuidePath}>full integration guide</a>.
            It is plain text, needs no sign-in and covers every field, order state and error.
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <section id="product-link" className="min-w-0 rounded-xl border border-border p-6">
              <h2 className="text-xl font-semibold">How can my app buy from a product URL?</h2>
              <p className="mt-3 leading-7 text-muted-foreground">
                Keep your catalog and recommendations. AgenPaz can check the merchant’s product page
                even if the item is outside Pivota’s catalog. The buyer must approve each eligible order.
              </p>
              <p className="mt-4 text-sm font-medium">Example · One Retro Runner, Orange / Cream, US 9</p>
              <code className="mt-1 block break-all text-sm text-muted-foreground">https://stride.example/products/retro-runner?variant=901</code>
              <details className="mt-3">
                <summary className="cursor-pointer font-medium text-primary">View the prepare_purchase request body</summary>
                <p className="my-3 text-sm leading-6 text-zinc-600">
                  For production, replace the fictional store and item with the buyer’s selection.
                  Send the request to <code className="break-all">https://commerce.mcp.pivota.cc/mcp</code> with
                  {" "}<code>X-Agent-API-Key</code> and <code>X-Agent-User-JWT</code>.
                </p>
                <McpExample name="prepare_purchase · Request body" command={productLinkRequest} />
              </details>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-[15px] leading-6 text-muted-foreground">
                <li>In production, use your key and buyer token with <code>prepare_purchase</code>.
                  Check variant 901, quantity 1 and the US market. Suppose the store confirms US 9
                  at $22 before shipping and tax. If the item is ineligible, stop here and offer the store page instead.</li>
                <li>Confirm the selection, price and address with the buyer. After consent, call <code>start_purchase</code> once.
                  Pass the returned <code>consent_version</code> unchanged or use the version of the terms the buyer accepted if none was returned.
                  Save the order ID even if there is no link yet.</li>
                <li>Whenever <code>next_action.action_url</code> appears, share the latest link unchanged with the buyer alone.
                  They may need to add a card first. Only the buyer can approve the maximum charge.</li>
                <li>Poll <code>get_order</code> for the same order, buyer and session even without a link. Respect <code>poll_after_seconds</code> when provided. Report the order as placed only
                  at <code>completed</code>. While it’s pending, keep checking the same order.
                  Don’t send the buyer to another checkout. AgenPaz purchases send no webhooks in production or sandbox.</li>
              </ol>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                This URL is fictional. The sandbox uses a verified test item. In production, your own product
                link can qualify under an active merchant program and written agreement. Check{" "}
                <Link className="text-primary underline" href={routePaths.developersMerchPaz + "#cps"}>commission eligibility</Link>{" "}
                separately from order status.
              </p>
              <div className={styles.actions}>
                <a className={styles.primary} href="#checkout">Simulate a purchase <ArrowRight aria-hidden /></a>
                <a href="#go-live">See how to go live</a>
              </div>
            </section>
            <section className="min-w-0 rounded-xl border border-border p-6">
              <h2 className="text-xl font-semibold">How do I find the right product first?</h2>
              <p className="mt-3 leading-7 text-muted-foreground">
                Use MerchPaz for product discovery and offer comparison. You can search the public
                MCP catalog without an API key. Discovery does not require live checkout access.
              </p>
              <ol className="mt-4 list-decimal space-y-2 pl-5 text-[15px] leading-6 text-muted-foreground">
                <li>Call <code>search_catalog</code> and read <code className="break-all">result.structuredContent.products</code>.
                  Ask the shopper to choose the product and variant.</li>
                <li>For another shoe, try <code>get_alternatives</code>. For another seller
                  of the same shoe, use <code>get_offers</code> with an authorized key.</li>
                <li>Check stock and price for the exact size before recommending a seller.
                  A catalog match alone cannot confirm checkout eligibility.</li>
              </ol>
              <details className="mt-4">
                <summary className="cursor-pointer font-medium text-primary">Try a public search without a key</summary>
                <div className="mt-3"><McpExample name="Public search_catalog" command={publicSearch} /></div>
              </details>
              <div className={styles.actions}>
                <a className={styles.primary} href="#sandbox">Try catalog search <ArrowRight aria-hidden /></a>
                <Link href={routePaths.developersMerchPaz}>Compare offers</Link>
              </div>
            </section>
          </div>
        </header>
        <section id="sandbox" className="grid items-center gap-8 py-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:py-14">
          <div className="min-w-0">
            <h2 className="portal-heading">Search the sandbox catalog.</h2>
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
                You’ll see the product count and first match. No buyer token is needed. If the first search times out, retry the search once.
              </li>
            </ol>
            <div className={styles.actions}>
              <a className={styles.primary} href={developerSandboxPath}>Open sandbox <ArrowRight aria-hidden /></a>
              <a href="#checkout">Test a purchase</a>
            </div>
          </div>
          <div className="min-w-0 space-y-4">
            <p className="leading-7 text-muted-foreground">
              To run the search in your terminal, set <code>SANDBOX_AGENT_KEY</code> locally to your test key.
              Send it only to <code className="break-all text-sm">sandbox.mcp.pivota.cc</code>.
            </p>
            <details className="text-sm leading-6 text-zinc-600">
              <summary className="cursor-pointer font-medium text-primary">Set the test key in Bash or Zsh</summary>
              <p className="my-3">Run the command, paste the test key at the hidden prompt and press Enter. Keep this terminal open for the walkthrough.</p>
              <McpExample name="Read a test key" command="read -rs SANDBOX_AGENT_KEY && export SANDBOX_AGENT_KEY" compact />
            </details>
            <McpExample name="Sandbox search_catalog" command={sandboxExamples.search} />
            <p className="text-sm leading-6 text-muted-foreground">
              Even on HTTP 200, stop if <code>error</code> is present or <code>result.isError</code> is true.
              Check <code>result._meta.sandbox</code> is <code>true</code> on each tool call.
              Parse the JSON in <code>result.content[0].text</code> to read <code>products</code>.
            </p>
          </div>
        </section>

        <section id="checkout" className="grid gap-8 border-t border-border py-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-14">
          <div>
            <ProductLogo product="AgenPaz" height={31} />
            <h2 className="portal-heading mt-5">Simulate a purchase.</h2>
            <p className="mt-5 leading-7 text-zinc-600">
              The sample client creates a test buyer and polls the order for you. You’ll need a test key,
              a place to host a public verification key and a device that supports passkeys.
              No real charge or merchant order is created.
            </p>
            <div className={styles.actions}>
              <a className={styles.primary} download href="/developers/pivota-sandbox.mjs">
                Download example <Download aria-hidden />
              </a>
            </div>
            <p className="mt-3 text-sm leading-6 text-zinc-600">
              Review <code>pivota-sandbox.mjs</code> before running it in a private terminal. No package install is needed.
              For a walkthrough without keys or network access, run <code>node pivota-sandbox.mjs preview</code>.
              This offline example can’t complete the portal test.
            </p>
            <aside className="mt-6 rounded-xl bg-[var(--pv-primary-50)] p-5 text-sm leading-6">
              <h3 className="font-semibold">Before you open a buyer link</h3>
              <p className="mt-2">Sign in for the{" "}
                <a className="font-medium text-primary underline" href={developerSandboxPath + "#test-card"}>test card and verification guide</a>.
                Have your device ready for a passkey or one-time code. Keep the link private and use the newest one.
              </p>
            </aside>
            <a className="mt-6 inline-flex items-center gap-2 font-medium text-primary hover:underline" href="#requests">
              Integrate with your own client <ArrowRight className="size-4" aria-hidden />
            </a>
          </div>
          <ol className="space-y-7">
            {walkthrough.map(({ title, body, command }, index) => (
              <li key={command}>
                <h3 className="flex items-center gap-3 text-lg font-semibold tracking-tight">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-sm text-primary" aria-hidden>{index + 1}</span>
                  {title}
                </h3>
                <div className="my-3"><McpExample name={title} command={command} compact /></div>
                <p className="text-[15px] leading-6 text-muted-foreground">{body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="requests" className="grid gap-8 border-y border-border py-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-14">
          <div className="min-w-0">
            <p className={styles.eyebrow}>API requests</p>
            <h2 className="text-3xl font-semibold tracking-tight">Build your own checkout client.</h2>
            <p className="mt-5 leading-7 text-muted-foreground">
              Use this path if your application already signs buyer tokens. These are the individual API requests.
              Skip the purchase call if you already started the same test with the sample client.
            </p>
            <p className="mt-5 leading-7 text-muted-foreground">
              In the <a className="font-medium text-primary hover:underline" href={developerSandboxPath}>sandbox</a>,
              choose <strong>Register buyer issuer</strong>. Enter the issuer, a public HTTPS URL for your
              verification keys (JWKS) and the audience. Select <strong>Save issuer</strong>.
            </p>
            <p className="mt-4 leading-7 text-muted-foreground">
              Sign a short-lived test buyer JWT with the corresponding private key. Match <code>iss</code> and{" "}
              <code>aud</code> to your registration. Include a stable buyer <code>sub</code>, a <code>sid</code> that
              stays the same for the whole purchase, <code>iat</code> and <code>exp</code>. A token is refused once
              its <code>iat</code> is more than one hour old. Use a matching <code>kid</code> in the header.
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
                For <code>merchant_not_eligible</code>, use an item from the test item list. Most stores in sandbox search cannot be bought from.
                For <code>row_variant_unverified</code>, the sandbox could not verify that variant.
                The <a className="font-medium text-primary hover:underline" href={developerGuidePath}>full guide</a> lists every cause and what to do.
              </p>
              <p>
                If the exact variant cannot be verified, stop. Do not substitute a different size or shade.
              If a purchase is pending or a response timed out, check the original attempt before starting another.
              If a refusal persists, share the product and variant IDs with{" "}
                <a className="font-medium text-primary hover:underline" href="mailto:contact@pivota.cc?subject=Sandbox%20checkout%20refusal">Pivota support</a>.
                Keep keys and buyer tokens private.
              </p>
            </aside>
            <div className="mt-6 flex flex-wrap gap-5 text-sm font-medium text-primary">
              <a className="inline-flex items-center gap-2 hover:underline" href="https://developer.pivota.cc/docs?tab=sandbox">
                Sandbox documentation (sign in) <ArrowRight className="size-4" aria-hidden />
              </a>
              <a className="hover:underline" href="/developers/quickstart.json">Request templates (JSON)</a>
              <a className="hover:underline" href="/developers/sandbox-examples.schema.json">Test item schema</a>
              <a className="hover:underline" href={developerSandboxPath + "#test-card"}>
                Test card instructions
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

        <section id="go-live" className="grid gap-8 py-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-14">
          <div>
            <p className={styles.eyebrow}>Go live</p>
            <h2 className="text-3xl font-semibold tracking-tight">Open live purchases.</h2>
            <p className="mt-4 leading-7 text-muted-foreground">
              Live purchases open on their own once every check passes.
              There is no review. The Go live page in the portal shows what is still missing.
            </p>
            <ol className="my-5 list-decimal space-y-3 pl-5 text-[15px] leading-6 text-zinc-600">
              <li>Complete one sandbox purchase.</li>
              <li>Register your production buyer issuer under <strong>Settings → Buyer identity</strong>. Use a separate signing key for the sandbox.</li>
              <li>Create an <code>ak_live_</code> key on the API keys page.</li>
              <li>On the Go live page, the account owner reads and accepts the partner terms. The checks run again within 30 minutes.</li>
            </ol>
            <a className="inline-flex items-center gap-2 font-medium text-primary hover:underline" href={developerGoLivePath}>
              Open the Go live page <ArrowRight size={16} aria-hidden />
            </a>
            <h3 className="mt-8 text-lg font-semibold">Live markets</h3>
            <table className="mt-3 w-full text-left text-[15px] leading-6 text-zinc-600">
              <thead className="border-b border-border text-sm text-foreground">
                <tr>
                  <th scope="col" className="py-2 pr-3 font-medium">Ships within</th>
                  <th scope="col" className="py-2 pr-3 font-medium"><code>market_country</code></th>
                  <th scope="col" className="py-2 font-medium">Currency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {liveMarkets.map(({ name, country, currency }) => (
                  <tr key={country}>
                    <td className="py-2 pr-3">{name}</td>
                    <td className="py-2 pr-3"><code>{country}</code></td>
                    <td className="py-2">{currency}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-sm leading-6 text-zinc-600">
              Send <code>market_country</code> with <code>prepare_purchase</code>. JPY has no minor unit, so 1200 is ¥1,200.
              The sandbox serves <code>US</code> and USD only. Product URL rules and every field are in the{" "}
              <a className="font-medium text-primary underline" href={developerGuidePath}>full guide</a>.
            </p>
            <p className="mt-3 text-sm leading-6 text-zinc-600">
              Commission programs are separate. Check{" "}
              <Link className="text-primary underline" href={routePaths.developersMerchPaz + "#cps"}>CPS eligibility</Link> for each one.
            </p>
            <div className="mt-5 flex flex-wrap gap-5 text-sm font-medium text-primary">
              <Link href={routePaths.developersRequestTypes}>Request types</Link>
              <Link href={routePaths.developersAuthWebhooks}>Auth & webhooks</Link>
              <a href={developerRestPath}>Public REST reference</a>
              <a href={developerWebhooksPath}>Public webhook reference</a>
            </div>
          </div>
          <div className="min-w-0 divide-y divide-border border-y border-border text-[15px] leading-7 text-muted-foreground">
            <h3 className="py-4 text-lg font-semibold text-foreground">Other integration options</h3>
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-semibold text-foreground">
                Search with a production key <ChevronDown className="size-4 group-open:rotate-180" aria-hidden />
              </summary>
              <p className="my-4">
                Set <code>PIVOTA_API_KEY</code> to the production key you saved at signup. This read-only search
                uses <code>commerce.mcp.pivota.cc</code>. Live purchases open after the go-live checks above.
              </p>
              <McpExample name="Production search_catalog" command={portalSearch} />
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
                AgenPaz purchases are MCP calls only. To order from an integrated merchant you are
                authorized for, request <code>POST /agent/v1/quotes/preview</code>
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
                in <code>checkout.context.address_country</code>. Use <code>X-Agent-API-Key</code> with
                <code> X-Agent-User-JWT</code> from your registered issuer, or an authorized Pivota
                OAuth bearer token alone where supported. When the status is
                <code> requires_escalation</code>, send the buyer to the returned <code>continue_url</code>
                to review the final price and complete checkout at the store.
              </p>
              <p className="mt-3">
                The <code>agentic_checkout</code> pilot requires a supported store and market,
                an eligible <code>X-Agent-API-Key</code> and <code>X-Agent-User-JWT</code>.
                OAuth alone cannot start this pilot. Follow the buyer approval URL and poll
                <code> get_checkout</code> for confirmation.
              </p>
              <p className="mt-3">
                Keep the same session ID throughout checkout. With <code>X-Agent-User-JWT</code>,
                sign it in the <code>sid</code> claim. If your OAuth token has no session claim,
                send the ID in the <code>Mcp-Session-Id</code> header on every checkout call.
              </p>
            </details>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
