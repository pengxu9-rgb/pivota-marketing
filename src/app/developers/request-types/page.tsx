import Link from "next/link";
import { ChevronRight } from "lucide-react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import PageChrome from "@/components/PageChrome";
import { buildMarketingMetadata, routePaths } from "@/lib/marketing";
import { buildBreadcrumbJsonLd } from "@/lib/schema";

const requestFamilies = [
  {
    family: "First authenticated call",
    examples: "search_catalog",
    path: "Commerce MCP with X-Agent-API-Key",
    summary: "Use the production key from the developer portal to run a read-only catalog search.",
  },
  {
    family: "Simulated purchase",
    examples: "tools/list, search_catalog, get_product, start_purchase, get_order",
    path: "Partner sandbox MCP",
    summary: "Use a separate test key and a signed buyer token for checkout. Pass approval links to the buyer and poll get_order for the outcome.",
  },
  {
    family: "Authentication and merchant context",
    examples: "GET /agent/v1/merchants",
    path: "REST with X-API-Key",
    summary: "Validate the key, confirm the branded API base, and list the merchants your key can order from (add ?scope=mine for only those you have ordered from, or ?scope=protocol for merchants reached through a checkout protocol, by domain and market, with their checkout routes).",
  },
  {
    family: "Search and recommendation",
    examples: "MCP search_catalog / get_product / get_alternatives / get_intel",
    path: "REST / MCP",
    summary: "Find the exact product and seller, compare alternatives and check the evidence behind a recommendation.",
  },
  {
    family: "Cart validation",
    examples: "POST /agent/v1/cart/validate",
    path: "Production REST",
    summary: "Check items and quantities before starting checkout.",
  },
  {
    family: "Checkout intents",
    examples: "POST /agent/v1/checkout/intents",
    path: "Production REST",
    summary: "Start checkout with a supported merchant. Check the payment status separately.",
  },
  {
    family: "Orders",
    examples: "POST /agent/v1/orders/create, GET /agent/v1/orders",
    path: "REST",
    summary: "Get a quote from POST /agent/v1/quotes/preview. Keep items and shipping details identical when you submit the order.",
  },
  {
    family: "Order events",
    examples: "GET /agent/v1/orders/events",
    path: "REST",
    summary: "Check the order timeline for payment attempts, confirmation or cancellation.",
  },
  {
    family: "Webhooks",
    examples: "Portal-managed destinations and delivery history (account-scoped contract)",
    path: "REST + portal-managed lifecycle",
    summary: "Subscribe to events, test delivery and verify signatures before updating the order in your app.",
  },
] as const;

export const metadata = buildMarketingMetadata({
  title: "Request Types | Pivota Agent Integration",
  description:
    "Find the REST requests, MCP tools and webhooks your agent needs to compare products, validate a cart, start checkout and track orders.",
  path: routePaths.developersRequestTypes,
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: routePaths.home },
  { name: "Agent Integration", path: routePaths.agentIntegration },
  { name: "Request Types", path: routePaths.developersRequestTypes },
]);

export default function DevelopersRequestTypesPage() {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <JsonLd id="developers-request-types-breadcrumb-jsonld" data={breadcrumbJsonLd} />

      <main id="main-content" className="portal-width py-10 [overflow-wrap:anywhere] lg:py-16">
        <section className="space-y-10">
          <PageChrome
            items={[
              { label: "Home", href: routePaths.home },
              { label: "Agent Integration", href: routePaths.agentIntegration },
              { label: "Request Types" },
            ]}
          />

          <div className="space-y-4">
            <p className="font-semibold text-primary">Request types</p>
            <h1 className="max-w-4xl text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">
              Which request does your agent need?
            </h1>
            <p className="max-w-3xl text-base leading-8 text-muted-foreground">
              Use MerchPaz to compare products and offers. For stores that support AgenPaz,
              confirm the buyer’s approval before placing an order. These examples cover
              the main requests and events at each step.
            </p>
          </div>

          <div className="section-frame overflow-x-auto" tabIndex={0} role="region" aria-label="Request examples">
            <table className="w-full min-w-[52rem] border-collapse text-left">
              <thead className="bg-background/80">
                <tr className="border-b border-border/70">
                  <th className="px-6 py-4 text-sm font-semibold text-foreground">Request family</th>
                  <th className="px-6 py-4 text-sm font-semibold text-foreground">Examples</th>
                  <th className="px-6 py-4 text-sm font-semibold text-foreground">Default path</th>
                  <th className="px-6 py-4 text-sm font-semibold text-foreground">Why it matters</th>
                </tr>
              </thead>
              <tbody>
                {requestFamilies.map((item) => (
                  <tr key={item.family} className="border-b border-border/60 align-top last:border-b-0">
                    <th scope="row" className="px-6 py-5 text-sm font-medium text-foreground">{item.family}</th>
                    <td className="px-6 py-5 text-sm leading-7 text-muted-foreground">{item.examples}</td>
                    <td className="px-6 py-5 text-sm leading-7 text-muted-foreground">{item.path}</td>
                    <td className="px-6 py-5 text-sm leading-7 text-muted-foreground">{item.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap gap-4 text-sm">
            <Link href={routePaths.developersFirstCall} className="text-primary hover:underline">
              First call
            </Link>
            <Link href={routePaths.developersAuthWebhooks} className="text-primary hover:underline">
              Auth & webhooks
            </Link>
            <Link href={routePaths.developersProtocols} className="inline-flex items-center text-primary hover:underline">
              Protocols & compatibility
              <ChevronRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
