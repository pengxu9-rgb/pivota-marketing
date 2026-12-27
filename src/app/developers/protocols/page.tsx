import Link from "next/link";
import { Cable, ChevronRight, CreditCard, Globe2, ShieldCheck, Wallet } from "lucide-react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import PageChrome from "@/components/PageChrome";
import { buildMarketingMetadata, developerSandboxPath, developerSignupPath, routePaths } from "@/lib/marketing";
import { buildBreadcrumbJsonLd } from "@/lib/schema";

const protocolLayers = [
  { title: "MCP (Model Context Protocol)", status: "Public research · Scoped access", availability: "Tool and context interface", body: "MCP connects AI applications to tools. Pivota offers four public research tools. Checkout requires authentication, a verified buyer and an eligible merchant.", icon: Cable },
  {
    title: "UCP (Universal Commerce Protocol)",
    status: "Live · discovery and search",
    availability: "Use a developer portal API key",
    body: "Discover the seller profile at commerce.mcp.pivota.cc/.well-known/ucp and search the catalog. Pivota publishes product insights as cc.pivota.insights. Storefront checkout requires a supported store and a verified buyer. Use your agent key with X-Agent-User-JWT, or an authorized OAuth bearer token alone where supported. The agentic checkout pilot requires an eligible key plus X-Agent-User-JWT, a supported store and market.",
    icon: Globe2,
  },
  {
    title: "ACP (Agentic Commerce Protocol)",
    status: "Internal beta",
    availability: "Selected technical-partner workflows",
    body: "ACP helps agents and merchants coordinate checkout. Use native MCP for AgenPaz purchases. Other integrations may support REST and signed webhooks.",
    icon: Cable,
  },
  {
    title: "AP2 (Agent Payments Protocol)",
    status: "Internal beta",
    availability: "Selected partner and payment workflows",
    body: "AP2 lets partners verify delegated payment instructions. Access is limited to selected integrations.",
    icon: ShieldCheck,
  },
  {
    title: "Agentic payment tokens",
    status: "Integration available",
    availability: "Visa Intelligent Commerce and Mastercard Agent Pay",
    body: "AgenPaz brings agentic tokens from both networks into one integration for buyer-approved purchases. The agent does not receive the card number. Pivota has completed a live agent-initiated transaction with Visa Intelligent Commerce. Visa Trusted Agent Protocol is separate and unsupported.",
    icon: CreditCard,
  },
  {
    title: "Digital wallets",
    status: "Market dependent",
    availability: "Additional funding sources",
    body: "Beyond cards, Pivota can connect digital wallets worldwide as funding sources. Available wallets depend on the buyer’s market, payment provider, and merchant. Check coverage for your integration before offering a wallet.",
    icon: Wallet,
  },
] as const;

export const metadata = buildMarketingMetadata({
  title: "Protocols & Compatibility | Pivota Agent Integration",
  description:
    "Explore Pivota’s MCP, UCP, ACP, and AP2 support, plus Visa Intelligent Commerce, Mastercard Agent Pay, and digital wallet funding for approved orders.",
  path: routePaths.developersProtocols,
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: routePaths.home },
  { name: "Agent Integration", path: routePaths.agentIntegration },
  { name: "Protocols & Compatibility", path: routePaths.developersProtocols },
]);

export default function DevelopersProtocolsPage() {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <JsonLd id="developers-protocols-breadcrumb-jsonld" data={breadcrumbJsonLd} />

      <main id="main-content" className="overflow-hidden">
        <section className="marketing-hero relative">
          <div className="bg-site-grid absolute inset-0 opacity-15" />

          <div className="section-padding relative">
            <div className="container-max space-y-10">
              <PageChrome
                items={[
                  { label: "Home", href: routePaths.home },
                  { label: "Agent Integration", href: routePaths.agentIntegration },
                  { label: "Protocols & Compatibility" },
                ]}
              />

              <div className="space-y-4">
                <p className="text-sm uppercase tracking-[0.18em] text-primary">
                  Protocols & compatibility
                </p>
                <h1 className="max-w-4xl text-4xl font-bold tracking-tight sm:text-5xl">
                  How agents connect, shop, and pay.
                </h1>
                <p className="max-w-3xl text-base leading-8 text-muted-foreground">
                  Search the catalog with public MCP tools. Use the developer portal to set
                  up authenticated access and configure order updates. Generate a test key in the{" "}
                  <a href={developerSandboxPath} className="text-primary underline">sandbox</a> to simulate a purchase.
                  Live purchases open on their own once your agent passes the go-live checks. The buyer approves each one.
                </p>
                <p className="text-sm text-muted-foreground">
                  Updated 26 December 2026. Pivota does not author any of these standards.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {protocolLayers.map((layer) => (
                  <article key={layer.title} className="section-frame px-5 py-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
                      <layer.icon className="h-5 w-5" />
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <h2 className="text-lg font-semibold tracking-tight text-foreground">
                        {layer.title}
                      </h2>
                      <span className="rounded-full border border-border/70 bg-background/70 px-2.5 py-1 text-[11px] uppercase tracking-[0.16em] text-primary">
                        {layer.status}
                      </span>
                    </div>
                    <p className="mt-2 text-xs uppercase tracking-[0.16em] text-muted-foreground">
                      {layer.availability}
                    </p>
                    <p className="mt-3 text-sm leading-7 text-muted-foreground">{layer.body}</p>
                  </article>
                ))}
              </div>

              <div className="section-frame px-6 py-8 sm:px-10 sm:py-10">
                <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight">
                      Start with the developer portal.
                    </h2>
                    <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">
                      Create a sandbox key and try a catalog search. The portal shows which tools
                      your agent can use and how to subscribe to order events.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm">
                    <a href={developerSignupPath} className="font-medium text-primary hover:underline">Start building</a>
                    <Link href={routePaths.developersFirstCall} className="text-primary hover:underline">
                      First call
                    </Link>
                    <Link href={routePaths.developersAuthWebhooks} className="inline-flex items-center text-primary hover:underline">
                      Auth & webhooks
                      <ChevronRight className="ml-1 h-4 w-4" />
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
