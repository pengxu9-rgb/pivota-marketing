import Link from "next/link";
import { ArrowRight, CreditCard, Database, RefreshCw, Store } from "lucide-react";
import AnswerBlock from "@/components/AnswerBlock";
import ComparisonTable from "@/components/ComparisonTable";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import PageChrome from "@/components/PageChrome";
import { Button } from "@/components/ui/button";
import {
  buildMarketingMetadata,
  comparisonRows,
  developerSignupPath,
  merchantSignupPath,
  productCards,
  routePaths,
} from "@/lib/marketing";
import { buildBreadcrumbJsonLd, buildServiceJsonLd } from "@/lib/schema";

const executionLayerFunctions = [
  {
    icon: Database,
    title: "Compare merchant offers with MerchPaz",
    body: "MerchPaz is Pivota’s commerce graph and decision layer. It connects each product variant to merchant offers, prices, availability, and promotions so agents can quickly choose which offer to recommend.",
  },
  {
    icon: Store,
    title: "Earn a commission on eligible sales",
    body: "With MerchPaz’s cost-per-sale (CPS) model, agent platforms earn a commission directly on each eligible sale attributed to their recommendations.",
  },
  {
    icon: CreditCard,
    title: "Connect payment options through AgenPaz",
    body: "One integration brings together agentic payment tokens from Visa Intelligent Commerce and Mastercard Agent Pay. Buyers can also fund purchases with supported digital wallets around the world, depending on the market and provider.",
  },
  {
    icon: RefreshCw,
    title: "Automate checkout after approval",
    body: "The buyer reviews the store, item, quantity, shipping address, and maximum charge for each purchase. Once the buyer approves, AgenPaz automates order placement within that limit. Pivota syncs payment and order updates with the store.",
  },
] as const;

const heroCapabilityCards = [
  {
    icon: Database,
    label: "MerchPaz · Offer selection",
    desc: "Agents compare the same item across stores. Their platforms can earn a commission on eligible sales.",
    iconStyle: "text-primary bg-primary/15 border-primary/30",
    cardStyle: "border-primary/25 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent",
    glow: "shadow-[0_0_24px_rgba(22,163,184,0.12)]",
  },
  {
    icon: Store,
    label: "AgenPaz · Automated checkout",
    desc: "Buyers approve each purchase and its spending limit. AgenPaz places the order through a payment partner.",
    iconStyle: "text-accent bg-accent/15 border-accent/30",
    cardStyle: "border-accent/25 bg-gradient-to-br from-accent/10 via-accent/5 to-transparent",
    glow: "shadow-[0_0_24px_rgba(99,102,241,0.10)]",
  },
  {
    icon: CreditCard,
    label: "Merchant control",
    desc: "The store keeps its payment providers, receives order updates, and handles fulfillment and returns.",
    iconStyle: "text-lime-100 bg-lime-200/10 border-lime-200/20",
    cardStyle: "border-white/20 bg-white/[0.055]",
    glow: "shadow-[0_0_24px_rgba(190,242,100,0.08)]",
  },
] as const;

const boundaries = [
  "Not a marketplace",
  "Not an inventory holder",
  "Not a warehousing or logistics operator",
  "Not a checkout-only tool",
  "Not a service business disguised as infrastructure",
] as const;

export const metadata = buildMarketingMetadata({
  title: "MerchPaz and AgenPaz | Pivota Gateway",
  description:
    "MerchPaz helps AI agents compare offers. Their platforms earn commissions on eligible sales. AgenPaz automates checkout with buyer approval.",
  path: routePaths.merchantGateway,
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: routePaths.home },
  { name: "Pivota Gateway", path: routePaths.merchantGateway },
]);
const serviceJsonLd = buildServiceJsonLd({
  name: "Pivota Gateway",
  path: routePaths.merchantGateway,
  serviceType: "Commerce decision and order execution layer for AI agents",
});

export default function MerchantGatewayCategoryPage() {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <JsonLd id="merchant-gateway-breadcrumb-jsonld" data={breadcrumbJsonLd} />
      <JsonLd id="merchant-gateway-service-jsonld" data={serviceJsonLd} />

      <main id="main-content" className="overflow-hidden">
        <section className="marketing-hero relative">
          <div className="bg-site-grid absolute inset-0 opacity-15" />

          <div className="section-padding relative">
            <div className="container-max space-y-6">
              <PageChrome
                items={[
                  { label: "Home", href: routePaths.home },
                  { label: "Pivota Gateway" },
                ]}
              />

              <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
                <div className="space-y-5">
                  <p className="text-sm uppercase tracking-[0.18em] text-primary">
                    Pivota Gateway
                  </p>
                  <h1 className="max-w-4xl text-4xl font-bold tracking-tight sm:text-5xl">
                    From the right offer to an approved order.
                  </h1>
                  <AnswerBlock className="max-w-3xl">
                    <p>
                      MerchPaz helps AI agents choose the best merchant offer for a shopper’s
                      needs. At supported stores, AgenPaz automatically places the order once
                      the shopper approves the purchase and its maximum cost.
                    </p>
                  </AnswerBlock>
                  <p className="max-w-3xl text-sm leading-7 text-foreground/90">
                    Pivota works with Shopify, Wix, WooCommerce, and BigCommerce. Merchants
                    keep their storefront and order management tools.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Button asChild className="btn-hero h-11 px-5 text-sm">
                      <Link href={merchantSignupPath}>
                        Merchant signup
                        <ArrowRight className="ml-1 h-4 w-4" />
                      </Link>
                    </Button>
                    <Button asChild variant="outline" className="h-11 px-5 text-sm">
                      <Link href={routePaths.howPivotaWorks}>How Pivota works</Link>
                    </Button>
                    <Button asChild variant="outline" className="h-11 px-5 text-sm">
                      <a href={developerSignupPath}>Developer signup</a>
                    </Button>
                  </div>
                </div>

                <div className="flex flex-col gap-3 lg:pt-2">
                  {heroCapabilityCards.map((card) => (
                    <div
                      key={card.label}
                      className={`flex items-start gap-4 rounded-2xl border px-5 py-4 ${card.cardStyle} ${card.glow}`}
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${card.iconStyle}`}
                      >
                        <card.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{card.label}</p>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">{card.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="section-frame px-6 py-6 sm:px-7">
                <div className="grid gap-4 lg:grid-cols-[1fr_1fr] lg:items-start">
                  <div>
                    <p className="text-sm uppercase tracking-[0.18em] text-primary">
                      How it works
                    </p>
                    <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                      The right offer depends on the details.
                    </h2>
                  </div>
                  <div className="space-y-3 text-sm leading-7 text-muted-foreground">
                    <p>
                      A store might discount a single size or color. A shopper who asks for
                      another variant needs the price that actually applies to it.
                    </p>
                    <p className="text-foreground/90">
                      MerchPaz uses the Commerce Index to match each store’s price and
                      promotion to the exact variant the shopper requested.
                    </p>
                    <p>
                      If the store only supports product links, the shopper can review the
                      offer and finish the purchase on the merchant’s site.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <p className="text-sm uppercase tracking-[0.18em] text-primary">Products</p>
                  <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    Build with Pivota or try a shopping agent
                  </h2>
                  <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
                    Explore the gateway, see how a shopping agent works, or discover how
                    creators can share product recommendations.
                  </p>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                  {productCards.map((card) => {
                    const href = card.href;
                    const isExternal = href.startsWith("https://");

                    return (
                      <article key={card.title} className="section-frame px-5 py-5">
                        {card.eyebrow ? (
                          <p className="text-xs uppercase tracking-[0.16em] text-primary">
                            {card.eyebrow}
                          </p>
                        ) : null}
                        <h2 className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                          {card.title}
                        </h2>
                        {card.body ? (
                          <p className="mt-3 text-sm leading-7 text-muted-foreground">
                            {card.body}
                          </p>
                        ) : null}
                        {"urlLabel" in card && card.urlLabel ? (
                          <p className="mt-3 break-all rounded-md border border-border/70 bg-background/55 px-3 py-2 font-mono text-xs text-muted-foreground">
                            {card.urlLabel}
                          </p>
                        ) : null}
                        <Button asChild variant="outline" className="mt-5 h-10 px-4 text-sm">
                          {isExternal ? (
                            <a href={href}>
                              {card.ctaLabel}
                              <ArrowRight className="ml-1 h-4 w-4" />
                            </a>
                          ) : (
                            <Link href={href}>
                              {card.ctaLabel}
                              <ArrowRight className="ml-1 h-4 w-4" />
                            </Link>
                          )}
                        </Button>
                      </article>
                    );
                  })}
                </div>
                <Link href={routePaths.pivotaVsShopify} className="inline-flex text-sm text-primary hover:underline">
                  Pivota with Shopify and other store platforms
                </Link>
              </div>

              <div id="pivota-gateway-details" className="space-y-5">
                <div className="space-y-2">
                  <p className="text-sm uppercase tracking-[0.18em] text-primary">What Pivota does</p>
                  <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    How MerchPaz and AgenPaz work together
                  </h2>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {executionLayerFunctions.map((item) => (
                    <article key={item.title} className="section-frame px-5 py-5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
                        <item.icon className="h-5 w-5" />
                      </div>
                      <h2 className="mt-4 text-lg font-semibold tracking-tight">{item.title}</h2>
                      <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.body}</p>
                    </article>
                  ))}
                </div>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <p className="text-sm uppercase tracking-[0.18em] text-primary">Comparison</p>
                  <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    What makes an execution layer different
                  </h2>
                </div>
                <ComparisonTable rows={comparisonRows} />
              </div>

              <div className="section-frame px-6 py-6 sm:px-7">
                <p className="text-sm uppercase tracking-[0.18em] text-primary">What Pivota is not</p>
                <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {boundaries.map((item) => (
                    <div
                      key={item}
                      className="rounded-2xl border border-border/70 bg-background/55 px-4 py-3 text-sm text-foreground"
                    >
                      {item}
                    </div>
                  ))}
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
