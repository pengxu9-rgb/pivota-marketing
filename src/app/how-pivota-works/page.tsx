import Link from "next/link";
import { ArrowRight, Store } from "lucide-react";
import { ProductLogo } from "@/components/ProductLogo";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import PageChrome from "@/components/PageChrome";
import ShoppingExample from "@/components/ShoppingExample";
import {
  buildMarketingMetadata,
  developerSandboxPath,
  developerSignupPath,
  merchantSignupPath,
  routePaths,
} from "@/lib/marketing";
import { buildBreadcrumbJsonLd, buildServiceJsonLd } from "@/lib/schema";
import styles from "../home.module.css";

export const metadata = buildMarketingMetadata({
  title: "How Pivota works | Pivota",
  description:
    "Follow an AI shopping agent as it compares offers with MerchPaz, requests the buyer’s approval and places an order through AgenPaz.",
  path: routePaths.howPivotaWorks,
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: routePaths.home },
  { name: "How Pivota works", path: routePaths.howPivotaWorks },
]);

const serviceJsonLd = buildServiceJsonLd({
  name: "Pivota",
  path: routePaths.howPivotaWorks,
  serviceType: "Product discovery, offer comparison, and buyer-approved checkout for AI agents",
});

const roles = [
  {
    label: <ProductLogo product="MerchPaz" height={28} />,
    title: "Which store has the right pair?",
    body: "MerchPaz connects each size and color to the stores that carry it. The agent can compare offers for that exact pair, including prices, promotions, and stock. On qualifying purchases, MerchPaz credits the referring agent platform with a cost-per-sale (CPS) commission.",
    link: "Explore more shopping examples",
    href: routePaths.useCases,
  },
  {
    label: <ProductLogo product="AgenPaz" height={28} />,
    title: "How much can the store charge?",
    body: "The buyer approves one order at one store, including a maximum charge for the item, tax, and shipping. AgenPaz then automates checkout through a payment partner. Here the buyer approves up to $28 and the store charges $26.50.",
    link: "See supported cards and wallets",
    href: routePaths.developersProtocols,
  },
  {
    label: <><Store className="size-5" aria-hidden /> The merchant</>,
    title: "Who handles the order?",
    body: "The store sets the final price, processes payment through its providers, and handles delivery and returns. The agent can check the order status and tell the buyer when the store confirms the purchase.",
    link: "Learn about merchant checkout",
    href: routePaths.merchantNativeCheckout,
  },
] as const;

export default function HowPivotaWorksPage() {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <JsonLd id="how-pivota-works-breadcrumb-jsonld" data={breadcrumbJsonLd} />
      <JsonLd id="how-pivota-works-service-jsonld" data={serviceJsonLd} />

      <main id="main-content" className="portal-width pb-16 pt-8 lg:pb-24">
        <PageChrome items={[{ label: "Home", href: routePaths.home }, { label: "How Pivota works" }]} />
        <section className="py-10 lg:py-16">
          <h1 className={styles.heading}>How Pivota works</h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-muted-foreground">
            Follow an AI agent shopping for a pair of sneakers. MerchPaz helps it find the right
            offer. Once the buyer approves, AgenPaz places the order at a participating store.
          </p>
          <div className="mt-8">
            <ShoppingExample />
          </div>
        </section>

        <section aria-label="How the purchase works" className="grid gap-10 border-y border-black/10 py-14 lg:grid-cols-3 lg:gap-12 lg:py-20">
          {roles.map(({ label, title, body, link, href }) => (
            <div key={href} className="flex flex-col items-start">
              <p className="flex items-center gap-2 text-lg font-semibold text-primary">
                {label}
              </p>
              <h2 className="my-4 text-balance text-2xl font-semibold tracking-tight lg:text-3xl">{title}</h2>
              <p className="mb-5 max-w-2xl leading-7 text-muted-foreground">{body}</p>
              <Link href={href} className="mt-auto inline-flex items-center gap-2 font-medium text-primary hover:underline">
                {link} <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          ))}
        </section>

        <section className="pt-14 lg:pt-20">
          <h2 className={styles.heading}>Try it with your agent or store.</h2>
          <p className="mt-5 max-w-2xl leading-7 text-muted-foreground">
            Developers can get a catalog API key and test checkout in the{" "}
            <a href={developerSandboxPath} className="text-primary underline">sandbox</a> with a separate test key. Merchants
            can start with a product feed or a link to their store. Live purchases open
            on their own once an agent passes the go-live checks.
          </p>
          <div className={styles.actions}>
            <a href={developerSignupPath} className={styles.primary}>Start building <ArrowRight aria-hidden /></a>
            <a href={merchantSignupPath}>Connect a store</a>
          </div>
          <div className={`mt-6 ${styles.links}`}>
            <Link href={routePaths.agentIntegration}>Developer docs <ArrowRight aria-hidden /></Link>
            <Link href={routePaths.skincareBeautyMerchants}>Skincare and beauty stores <ArrowRight aria-hidden /></Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
