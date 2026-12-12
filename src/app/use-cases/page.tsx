import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import PageChrome from "@/components/PageChrome";
import { buildMarketingMetadata, routePaths, useCases } from "@/lib/marketing";
import { buildBreadcrumbJsonLd } from "@/lib/schema";
import styles from "../home.module.css";

export const metadata = buildMarketingMetadata({
  title: "AI shopping use cases | Pivota",
  description:
    "Six examples of how merchants and agent builders can use Pivota to match variants, compare offers, check payment options, and confirm an order.",
  path: routePaths.useCases,
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: routePaths.home },
  { name: "Use cases", path: routePaths.useCases },
]);

export default function UseCasesPage() {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <JsonLd id="use-cases-breadcrumb-jsonld" data={breadcrumbJsonLd} />

      <main id="main-content" className="portal-width pb-16 pt-8 lg:pb-24">
        <PageChrome items={[{ label: "Home", href: routePaths.home }, { label: "Use cases" }]} />
        <div className="py-10 lg:py-16">
          <h1 className={`${styles.heading} max-w-3xl text-balance`}>
            Six questions shoppers ask AI agents
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
            These examples show how agents use store data to find the right product, explain
            the price, and help a buyer complete an order.
          </p>
        </div>

        <div className="divide-y divide-black/10 border-y border-black/10">
          {useCases.map(({ slug, title, prompt, summary, link, href }) => (
            <article key={slug} id={slug} className="grid gap-4 py-8 md:grid-cols-2 md:gap-14 md:py-12">
              <div>
                <p className={styles.eyebrow}>{title}</p>
                <h2 className="max-w-lg text-balance text-2xl font-semibold tracking-[-0.04em] lg:text-3xl">
                  “{prompt}”
                </h2>
              </div>
              <div>
                <p className="max-w-xl leading-7 text-muted-foreground">{summary}</p>
                <Link href={href} className="mt-4 inline-flex items-center gap-2 font-medium text-primary hover:underline">
                  {link} <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <section className="pt-14 lg:pt-20">
          <h2 className={styles.heading}>Can agents shop at your store?</h2>
          <p className="mt-5 max-w-2xl leading-7 text-muted-foreground">
            Start with a link to your product page, or share a catalog feed so agents can compare
            your offers. Connect checkout once you’ve tested pricing, payment, and order updates
            with your store.
          </p>
          <div className={styles.actions}>
            <Link href={routePaths.aiReadiness} className={styles.primary}>Check my store <ArrowRight aria-hidden /></Link>
            <Link href="/#contact">Talk to us</Link>
          </div>
          <div className={`mt-6 ${styles.links}`}>
            <Link href={routePaths.startBeforeMerchantNativeCheckout}>Start with discovery <ArrowRight aria-hidden /></Link>
            <Link href={routePaths.merchantOnboarding}>Merchant onboarding <ArrowRight aria-hidden /></Link>
            <Link href={routePaths.agentIntegration}>Developer docs <ArrowRight aria-hidden /></Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
