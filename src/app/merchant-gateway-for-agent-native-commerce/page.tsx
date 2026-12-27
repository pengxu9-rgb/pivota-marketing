import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ComparisonTable from "@/components/ComparisonTable";
import { ProductLogo } from "@/components/ProductLogo";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import {
  buildMarketingMetadata,
  comparisonRows,
  developerSandboxPath,
  developerSignupPath,
  merchantSignupPath,
  routePaths,
} from "@/lib/marketing";
import { buildBreadcrumbJsonLd, buildServiceJsonLd } from "@/lib/schema";
import styles from "../home.module.css";

export const metadata = buildMarketingMetadata({
  title: "MerchPaz and AgenPaz | Pivota platform",
  description:
    "MerchPaz helps AI agents compare offers. Partners can earn commissions on qualifying sales. AgenPaz automates checkout with buyer approval.",
  path: routePaths.merchantGateway,
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: routePaths.home },
  { name: "Platform overview", path: routePaths.merchantGateway },
]);
const serviceJsonLd = buildServiceJsonLd({
  name: "Pivota Gateway",
  path: routePaths.merchantGateway,
  serviceType: "Commerce decision and order execution layer for AI agents",
});

const products = [
  {
    label: <ProductLogo product="MerchPaz" />,
    heading: "Choose an offer for the exact item.",
    details: [
      "MerchPaz connects products, variants and merchant offers in a commerce graph. Its decision layer lets your agent compare current prices, stock and promotions across stores.",
      "MerchPaz attributes qualifying sales to the partner who brought the buyer. Partners can earn cost-per-sale (CPS) commissions under an active program and written agreement, including on eligible orders from their own product links.",
    ],
    link: "Try product discovery",
    path: routePaths.developersVerify,
  },
  {
    label: <ProductLogo product="AgenPaz" />,
    heading: "Place the order the buyer approved.",
    details: [
      "The buyer confirms the store, items, quantity, delivery details and maximum charge. At participating stores, AgenPaz then places the order through a payment partner and reports its status.",
      "One integration brings together agentic payment tokens from Visa Intelligent Commerce and Mastercard Agent Pay. Buyers can also fund purchases with digital wallets, depending on the market, merchant and payment provider.",
    ],
    link: "Check payment support",
    path: routePaths.developersProtocols,
  },
];

export default function MerchantGatewayCategoryPage() {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <JsonLd id="merchant-gateway-breadcrumb-jsonld" data={breadcrumbJsonLd} />
      <JsonLd id="merchant-gateway-service-jsonld" data={serviceJsonLd} />
      <main id="main-content" className="portal-width">
        <section className="grid items-center gap-12 py-14 lg:grid-cols-[1.06fr_1fr] lg:gap-20 lg:py-24">
          <div>
            <p className={styles.eyebrow}>Platform overview</p>
            <h1 className="portal-title">From the right offer to an <span className="text-primary">approved order.</span></h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-600">
              Connect your AI agent to MerchPaz and AgenPaz through one self-service portal.
              <a href={developerSandboxPath} className="text-primary underline">Set up your sandbox</a> to test a purchase.
              Live purchases open on their own once your agent passes the go-live checks.
            </p>
            <div className={styles.actions}>
              <a href={developerSignupPath} className={styles.primary}>Start building <ArrowRight aria-hidden /></a>
              <a href={merchantSignupPath}>Connect a store</a>
            </div>
          </div>
          <aside className="rounded-2xl bg-[var(--pv-primary-50)] p-6 sm:p-10">
            <p className="text-sm font-semibold text-primary">Example order</p>
            <h2 className="mt-3 text-3xl font-medium tracking-[-0.04em]">Orange sneakers, size 9</h2>
            <dl className="mb-6 mt-7 divide-y divide-black/10 border-y border-black/10">
              {[
                ["MerchPaz compares", "$22 at Stride Supply, $26 at City Sport"],
                ["Buyer approves", "Up to $28 at Stride Supply"],
                ["AgenPaz checks out", "$26.50 including shipping and tax"],
              ].map(([label, value]) => (
                <div key={label} className="grid gap-2 py-4 text-[15px] sm:grid-cols-[10rem_1fr]">
                  <dt className="text-zinc-600">{label}</dt><dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <Link className="inline-flex items-center gap-2 font-medium text-primary hover:underline" href="/#how-it-works">
              Step through the order <ArrowRight size={16} aria-hidden />
            </Link>
          </aside>
        </section>
        <div id="pivota-gateway-details" className="grid gap-14 border-y border-border py-14 md:grid-cols-2 lg:gap-20 lg:py-20">
          {products.map(({ label, heading, details, link, path }) => (
            <section key={path} className={styles.product}>
              <h2>{label}</h2>
              <h3 className={styles.subheading}>{heading}</h3>
              {details.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              <Link href={path}>{link} <ArrowRight aria-hidden /></Link>
            </section>
          ))}
        </div>
        <section className="space-y-8 py-14 lg:py-20">
          <h2 className="portal-heading">How Pivota fits into your store</h2>
          <p className="max-w-3xl text-lg leading-8 text-zinc-600">
            Start with product links or connect checkout. You remain the merchant of record and
            keep your existing payment providers, inventory, fulfillment and customer service.
          </p>
          <ComparisonTable
            label="Store integration comparison"
            heading="h3"
            rows={comparisonRows}
            columns={[
              { field: "label", label: "Comparison" },
              { field: "pivota", label: "Pivota" },
              { field: "alternative", label: "Alternative" },
            ]}
          />
          <div className="flex flex-wrap gap-x-8 gap-y-4 font-medium text-primary">
            <Link href={routePaths.pivotaVsShopify} className="hover:underline">Pivota and Shopify</Link>
            <Link href={routePaths.howPivotaWorks} className="hover:underline">How it works</Link>
            <Link href={routePaths.useCases} className="hover:underline">Use cases</Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
