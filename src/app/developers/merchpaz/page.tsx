import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import McpExample from "@/components/McpExample";
import PageChrome from "@/components/PageChrome";
import { ProductLogo } from "@/components/ProductLogo";
import { publicSearch, sandboxExamples, sandboxRecommendation } from "@/lib/first-call.mjs";
import { buildMarketingMetadata, commissionEligibility, developerSandboxPath, routePaths } from "@/lib/marketing";
import { buildBreadcrumbJsonLd } from "@/lib/schema";
import styles from "../../home.module.css";
import OfferDemo from "./OfferDemo";

export const metadata = buildMarketingMetadata({
  title: "MerchPaz | Offer comparison and commission eligibility",
  description: "Compare offers for the same variant, recommend a seller and simulate a referral. Try MerchPaz with a sandbox key and learn how qualifying sales earn commission.",
  path: routePaths.developersMerchPaz,
});

const crumbs = [
  { label: "Home", href: routePaths.home },
  { label: "Agent Integration", href: routePaths.agentIntegration },
  { label: "MerchPaz" },
];

const examples = [
  {
    name: "search_catalog", title: "Find a product", command: sandboxExamples.search,
    body: <>Start with the US serum search. Read <code>products</code> from the parsed result and keep the
      chosen <code>product_id</code>. Use <code>get_alternatives</code> if the shopper wants a different product.</>,
  },
  {
    name: "get_offers", title: "Compare sellers", command: sandboxExamples.offers,
    body: <>Replace <code>PRODUCT_ID</code>. Read <code>best_offer.value</code> and <code>signals[].value</code>.
      Check the same variant, quantity, currency, stock and price. If only one seller matches, say so.
      A referral route alone cannot establish checkout or commission eligibility.</>,
  },
  {
    name: "get_product", title: "Verify the chosen variant", command: sandboxExamples.product,
    body: <>Use the same product and its actual seller ID. Skip <code>external_seed</code> placeholders.
      Recheck the variant ID and price before quoting the item. If delivery or tax is unknown, describe the
      price as an item price. Explain why this offer fits the buyer’s priorities.</>,
  },
  {
    name: "recommend_products", title: "Start with a need instead", command: sandboxRecommendation,
    body: <>For beauty requests, try this optional tool if your key lists it. Set a numeric <code>constraints.price_max</code>.
      Review each match for relevance and price, and keep its <code>recommendation_id</code> if available.
      A recommendation ID alone does not confirm a referral.</>,
  },
];

export default function MerchPazGuide() {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <JsonLd id="merchpaz-breadcrumb-jsonld" data={buildBreadcrumbJsonLd(
        crumbs.map(({ label, href }) => ({ name: label, path: href ?? routePaths.developersMerchPaz })),
      )} />
      <main id="main-content" className="portal-width max-w-[66rem] py-8 lg:py-12">
        <PageChrome items={crumbs} />
        <div className="mt-9 grid items-end gap-5 pb-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
          <div>
            <ProductLogo product="MerchPaz" height={30} />
            <h1 className="portal-heading mt-5">Which offer fits the buyer?</h1>
          </div>
          <div className="leading-7 text-zinc-600">
            <p>Change the shopper’s priority, then simulate a sale to see who gets credit.
              These two stores and their offers are fictional.</p>
            <nav className="mt-3 flex flex-wrap gap-x-5 gap-y-3 font-medium text-primary" aria-label="MerchPaz guide">
              <a className="inline-flex items-center gap-2 hover:underline" href="#cps">
                Check commission rules <ArrowRight size={16} aria-hidden />
              </a>
              <a className="hover:underline" href="#api">Try the sandbox API</a>
            </nav>
          </div>
        </div>
        <OfferDemo />

        <section id="api" className="grid gap-8 py-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16 lg:py-16">
          <div>
            <p className={styles.eyebrow}>Sandbox API</p>
            <h2 className="text-3xl font-semibold tracking-tight">How can a shopping agent compare the same item across stores?</h2>
            <div className="mt-4 space-y-4 leading-7 text-zinc-600">
              <p>Use <code>get_offers</code> with an authorized MCP key to compare sellers of the same product.
                Check each offer against the shopper’s exact variant. Public <code>search_catalog</code> and
                {" "}<code>get_alternatives</code> need no key.</p>
              <div className="rounded-xl bg-zinc-50 p-5 text-[15px] leading-6">
                <h3 className="font-semibold text-foreground">Example · Retro Runner, Orange / Cream, US 9</h3>
                <p className="mt-2">Both fictional sellers have this size. Stride Supply offers it for $22 with delivery in four days.
                  City Sport offers it for $26 with delivery in two days. Choose Stride for price or City for a three-day deadline, even though only Stride pays commission in this example.
                  If Stride sells out, exclude its $22 offer.</p>
                <p className="mt-2">A $19 Sprint Lite is a different shoe. Show it separately with
                  {" "}<code>get_alternatives</code> if the shopper wants other models.</p>
              </div>
              <p><Link className="font-medium text-primary hover:underline" href={routePaths.developersFirstCall + "#sandbox"}>Get a test key</Link> and
                set <code>SANDBOX_AGENT_KEY</code> locally. These requests need no buyer token.
                Use <code>tools/list</code> to check tool access.</p>
              <p>Stop on a JSON-RPC error, <code>result.isError</code> or a missing
                {" "}<code>result._meta.sandbox</code> flag. Require the flag to be <code>true</code>.
                Parse the JSON in <code>result.content[0].text</code>.</p>
              <p>For a simulated purchase, use a verified sandbox item. Never open an
                {" "}<code>affiliate_outbound</code> link during a test. It can take the buyer to a real store.</p>
              <details className="group">
                <summary className="cursor-pointer font-medium text-primary">Search without a key</summary>
                <p className="my-3 text-sm">Public search returns <code>result.structuredContent.products</code>.
                  To compare sellers, repeat the search in the sandbox with your test key.</p>
                <McpExample name="Public search_catalog" command={publicSearch} />
              </details>
            </div>
          </div>
          <ol className="divide-y divide-border border-y border-border">
            {examples.map(({ name, title, body, command }) => (
              <li key={name} className="py-5">
                <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
                <p className="mb-3 mt-1.5 text-[15px] leading-6 text-zinc-600">{body}</p>
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-2 font-mono text-sm font-medium text-primary">
                    {name} <ChevronDown className="size-4 group-open:rotate-180" aria-hidden />
                  </summary>
                  <div className="mt-3"><McpExample name={name} command={command} /></div>
                </details>
              </li>
            ))}
          </ol>
        </section>

        <section id="cps" className="border-t border-border py-10 [overflow-wrap:anywhere]">
          <p className={styles.eyebrow}>Cost per sale (CPS) · Early access</p>
          <h2 className="text-3xl font-semibold tracking-tight">Can a shopping assistant earn a commission?</h2>
          <p className="mt-4 max-w-3xl leading-7 text-zinc-600">Yes. {commissionEligibility}</p>

          <table className="my-7 w-full table-fixed text-left text-sm leading-6 text-zinc-600 md:text-base">
            <caption className="pb-3 text-left text-lg font-semibold text-foreground">Choose a route before starting a purchase</caption>
            <thead className="border-y border-border bg-[var(--pv-primary-50)] text-foreground">
              <tr>
                <th scope="col" className="w-[29%] p-2 md:p-4">Route</th>
                <th scope="col" className="p-2 md:p-4">What to send</th>
                <th scope="col" className="p-2 md:p-4">When credit applies</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border border-b border-border align-top">
              <tr>
                <th scope="row" className="p-2 font-medium text-foreground md:p-4">Your own product link</th>
                <td className="p-2 md:p-4">
                  Send the final <Link className="text-primary underline" href={routePaths.developersFirstCall + "#product-link"}>merchant product URL to AgenPaz</Link>.
                  Your app can supply a link it already found.
                </td>
                <td className="p-2 md:p-4">
                  Pivota verifies a qualifying sale from your integration. Order confirmation alone does not establish credit.
                  Standard AgenPaz checkout removes third-party affiliate tracking.
                </td>
              </tr>
              <tr>
                <th scope="row" className="p-2 font-medium text-foreground md:p-4">Referral to store checkout</th>
                <td className="p-2 md:p-4">Pass the returned <code>affiliate_url</code> unchanged. Keep all tracking parameters.</td>
                <td className="p-2 md:p-4">The buyer completes a qualifying sale at the store and Pivota verifies attribution. A click alone earns nothing.</td>
              </tr>
            </tbody>
          </table>

          <div className="grid gap-6 lg:grid-cols-2 lg:gap-14">
            <div className="space-y-4 leading-7 text-zinc-600">
              <h3 className="text-xl font-semibold text-foreground">What does the agreement cover?</h3>
              <p>Confirm your share of net commission, attribution window, approval period, payout timing and any minimum
                for each route. A store referral agreement can have different terms from a direct AgenPaz purchase.</p>
              <p>For live purchases and referrals, use your own production key. Record the agent, time, seller,
                product and variant alongside any recommendation and order references. Keep secrets and buyer
                tokens out of attribution records.</p>
              <p>Resolve overlapping claims with Pivota and count each qualifying sale once.
                Rank offers by shopper needs even when the best offer pays no commission.
                Disclose any commission relationship beside the offer.</p>
            </div>
            <div className="space-y-4 leading-7 text-zinc-600">
              <h3 className="text-xl font-semibold text-foreground">Which sales qualify?</h3>
              <p>Suppose your app already has the link for the $22 shoes at Stride Supply.
                If the program covers your AgenPaz route and Pivota verifies the sale and attribution,
                the order can earn commission. If only store referrals are covered, that AgenPaz order earns nothing.</p>
              <p>In the <a className="font-medium text-primary underline" href="#attribution">fictional referral example</a>,
                a qualifying Stride Supply sale through the original link earns pending credit. A return reverses it.
                Cancellations can also reverse credit. City Sport has no active program. Sandbox orders earn no commission.</p>
              <p>Review <a className="font-medium text-primary underline" href="https://developer.pivota.cc/earnings">Earnings (sign in)</a> or{" "}
                <Link className="font-medium text-primary underline" href="/#contact">request terms for your route</Link>.
                Choose “Channel partner” and share a public product URL, market and checkout route.</p>
            </div>
          </div>
          <div className={styles.actions}>
            <Link className={styles.primary} href={routePaths.developersFirstCall + "#checkout"}>
              Try AgenPaz checkout <ArrowRight aria-hidden />
            </Link>
            <a href={developerSandboxPath}>Open sandbox</a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
