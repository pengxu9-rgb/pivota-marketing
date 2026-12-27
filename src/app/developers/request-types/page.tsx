import Link from "next/link";
import { ChevronRight } from "lucide-react";
import ComparisonTable from "@/components/ComparisonTable";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import PageChrome from "@/components/PageChrome";
import { buildMarketingMetadata, developerRestPath, developerWebhooksPath, routePaths } from "@/lib/marketing";
import { buildBreadcrumbJsonLd } from "@/lib/schema";

const requestFamilies = [
  {
    family: "AgenPaz product URL",
    examples: "prepare_purchase, start_purchase, get_order",
    path: "Production native MCP with X-Agent-API-Key and X-Agent-User-JWT",
    summary: "Verify the merchant link and exact variant. After consent, start one order and poll it. Share each new action link unchanged with the buyer alone. Only completed confirms placement.",
  },
  {
    family: "Test catalog search",
    examples: "search_catalog",
    path: "Sandbox MCP with X-Agent-API-Key",
    summary: "Use the ak_test_ key from Sandbox for a catalog search. No buyer token is needed.",
  },
  {
    family: "Compare seller offers",
    examples: "get_offers, get_product",
    path: "Sandbox MCP",
    summary: "Compare the same variant across sellers. Check price, inventory and route. Verify sandbox eligibility separately.",
  },
  {
    family: "Simulated purchase",
    examples: "GET /sandbox/checkout-examples, start_purchase, get_order",
    path: "sandbox.mcp.pivota.cc",
    summary: "Get an example with a test key. Add a signed test buyer token to both MCP purchase and order calls. Pass approval links to the buyer and poll get_order for the outcome.",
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
    summary: "Subscribe to supported events, test delivery and verify signatures. AgenPaz purchases send no webhooks in production or sandbox.",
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
              Start with a{" "}
              <Link href={routePaths.developersFirstCall + "#product-link"} className="text-primary underline">merchant product URL</Link>{" "}
              and AgenPaz. To choose a seller, compare offers with MerchPaz.
              For other integrations, read the public{" "}
              <a className="text-primary underline" href={developerRestPath}>REST reference</a> and{" "}
              <a className="text-primary underline" href={developerWebhooksPath}>webhook reference</a> before signing in.
            </p>
          </div>

          <ComparisonTable
            label="Request examples"
            heading="h2"
            rows={requestFamilies}
            columns={[
              { field: "family", label: "Request family" },
              { field: "examples", label: "Examples" },
              { field: "path", label: "Default path" },
              { field: "summary", label: "Why it matters" },
            ]}
          />

          <div className="flex flex-wrap gap-4 text-sm">
            <Link href={routePaths.developersMerchPaz} className="text-primary hover:underline">MerchPaz walkthrough</Link>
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
