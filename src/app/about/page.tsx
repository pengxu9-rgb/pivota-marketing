import Link from "next/link";
import { ArrowRight, Database, ShieldCheck, Target, TrendingUp, Workflow } from "lucide-react";
import AnswerBlock from "@/components/AnswerBlock";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import PageChrome from "@/components/PageChrome";
import { Button } from "@/components/ui/button";
import {
  buildMarketingMetadata,
  routePaths,
  valueProposition,
} from "@/lib/marketing";
import { buildBreadcrumbJsonLd } from "@/lib/schema";

export const metadata = buildMarketingMetadata({
  title: `About Pivota | ${valueProposition}`,
  description:
    "Learn how MerchPaz helps AI agents choose merchant offers and how AgenPaz automates checkout for purchases the buyer approves.",
  path: routePaths.about,
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: routePaths.home },
  { name: "About", path: routePaths.about },
]);

const optimizationPoints = [
  {
    icon: ShieldCheck,
    title: "Merchant control",
  },
  {
    icon: Workflow,
    title: "Reliable execution",
  },
  {
    icon: TrendingUp,
    title: "Better conversion",
  },
  {
    icon: Target,
    title: "Lower mismatch risk",
  },
  {
    icon: Database,
    title: "Searchable offers",
  },
] as const;

export default function AboutPage() {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <JsonLd id="about-breadcrumb-jsonld" data={breadcrumbJsonLd} />

      <main id="main-content" className="overflow-hidden">
        <section className="marketing-hero relative">
          <div className="bg-site-grid absolute inset-0 opacity-15" />

          <div className="section-padding relative">
            <div className="container-max space-y-6">
              <PageChrome
                items={[
                  { label: "Home", href: routePaths.home },
                  { label: "About" },
                ]}
              />

              <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
                <div className="space-y-5">
                  <p className="text-sm uppercase tracking-[0.18em] text-primary">About Pivota</p>
                  <h1 className="max-w-4xl text-4xl font-bold tracking-tight sm:text-5xl">
                    {valueProposition}
                  </h1>
                  <AnswerBlock className="max-w-3xl">
                    <p>
                      We build tools that let the same AI agent help you choose a product
                      and buy it. You decide what to order, where it ships, and how much
                      you’re willing to spend.
                    </p>
                  </AnswerBlock>
                  <div className="flex flex-wrap gap-3">
                    <Button asChild className="btn-hero h-11 px-5 text-sm">
                      <Link href="/#contact">
                        Talk to us
                        <ArrowRight className="ml-1 h-4 w-4" />
                      </Link>
                    </Button>
                    <Button asChild variant="outline" className="h-11 px-5 text-sm">
                      <Link href={routePaths.howPivotaWorks}>How Pivota works</Link>
                    </Button>
                  </div>
                </div>

                <div className="section-frame px-6 py-6 sm:px-7">
                  <h2 className="text-xl font-semibold tracking-tight text-foreground">
                    Pivota at a glance
                  </h2>
                  <div className="mt-4 grid gap-3 text-sm">
                    <div className="rounded-2xl border border-border/70 bg-background/55 px-4 py-3">
                      <strong>MerchPaz</strong> helps agents compare offers across stores
                      and recommend one that fits the shopper’s needs.
                    </div>
                    <div className="rounded-2xl border border-border/70 bg-background/55 px-4 py-3">
                      <strong>AgenPaz</strong> automates checkout at supported stores after
                      the buyer approves each purchase and its maximum charge.
                    </div>
                    <div className="rounded-2xl border border-border/70 bg-background/55 px-4 py-3">
                      The merchant sells the product, collects payment through its providers,
                      and fulfills the order.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section-padding bg-gradient-to-b from-card to-background">
          <div className="container-max grid gap-6 lg:grid-cols-2">
            <div className="section-frame p-6 sm:p-8">
              <p className="text-sm uppercase tracking-[0.22em] text-primary-ink">What we believe</p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                A recommendation should lead to the right item.
              </h2>
              <p className="mt-4 text-base leading-8 text-muted-foreground">
                If a shopper asks for a particular shade of lipstick, a link to a page with
                twenty shades leaves them searching all over again. An agent should be able
                to identify the shade, check its price and availability, and take the shopper
                to the store that sells it.
              </p>
            </div>

            <div className="section-frame p-6 sm:p-8">
              <p className="text-sm uppercase tracking-[0.22em] text-primary-ink">What we are building</p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Shopping tools for agent developers.
              </h2>
              <p className="mt-4 text-base leading-8 text-muted-foreground">
                MerchPaz brings together a commerce graph and a decision layer that match
                products to merchant offers. Agent platforms can earn commissions on eligible
                sales attributed to their recommendations. Through AgenPaz, a payment partner
                places the approved order using the store’s own checkout.
              </p>
            </div>
          </div>
        </section>

        <section className="section-padding bg-gradient-to-b from-background to-card">
          <div className="container-max">
            <div className="section-frame px-6 py-8 sm:px-10 sm:py-10">
              <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
                <div className="space-y-4">
                  <p className="text-sm uppercase tracking-[0.22em] text-primary-ink">
                    What we optimize for
                  </p>
                  <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
                    The operating priorities behind the gateway.
                  </h2>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {optimizationPoints.map((item) => (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-border/70 bg-background/55 p-5"
                    >
                      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
                        <item.icon className="h-6 w-6" />
                      </div>
                      <p className="text-sm font-semibold text-foreground">{item.title}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section-padding bg-gradient-to-b from-card to-background">
          <div className="container-max">
            <div className="section-frame px-6 py-8 sm:px-10 sm:py-10">
              <div className="flex flex-wrap gap-4 text-sm">
                <Link href={routePaths.merchantGateway} className="text-foreground underline underline-offset-4 hover:decoration-primary">
                  Explore Pivota Gateway
                </Link>
                <Link href={routePaths.howPivotaWorks} className="text-foreground underline underline-offset-4 hover:decoration-primary">
                  How Pivota works
                </Link>
                <Link href={routePaths.agentIntegration} className="text-foreground underline underline-offset-4 hover:decoration-primary">
                  Agent Integration
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
