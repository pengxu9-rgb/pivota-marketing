import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import runner from "@/assets/runner.webp";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PlatformList from "@/components/PlatformList";
import { buildMarketingMetadata, merchantSignupPath, routePaths } from "@/lib/marketing";
import styles from "../home.module.css";

const merchantStages = [
  {
    title: "Share your offers",
    body: "Connect your catalog so MerchPaz can match a shopper’s request to the right size, color and price. Start by sending shoppers to your product pages.",
    path: routePaths.merchantOnboarding,
    link: "Connect a catalog",
  },
  {
    title: "Reward recommendations",
    body: "Under an active cost-per-sale program, partners can earn commission on qualifying sales they bring to your store, including orders that start with their own product links.",
    path: routePaths.developersMerchPaz + "#cps",
    link: "Check commission eligibility",
  },
  {
    title: "Accept approved orders",
    body: "At supported stores, AgenPaz automates checkout after the buyer reviews the item, store, shipping details and maximum charge, then approves the purchase.",
    path: routePaths.merchantNativeCheckout,
    link: "Explore checkout",
  },
];

export const metadata = buildMarketingMetadata({
  title: "Make your store shoppable for AI agents | Pivota",
  description:
    "Share offers with AI agents through MerchPaz and accept buyer-approved orders with AgenPaz. Keep your storefront, payment providers, and fulfillment systems.",
  path: routePaths.merchants,
});

export default function MerchantsPage() {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <main id="main-content">
        <section className="portal-width grid items-center gap-10 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-20">
          <div>
            <p className={styles.eyebrow}>For merchants</p>
            <h1 className="portal-title">Make your store shoppable for <span className="text-primary">AI agents.</span></h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-zinc-600">
              Help agents find the exact item a buyer wants, recommend your offer and send the order to your store.
            </p>
            <div className={styles.actions}>
              <a className={styles.primary} href={merchantSignupPath}>Connect your store <ArrowRight aria-hidden /></a>
              <Link href={routePaths.aiReadiness}>Check my store</Link>
            </div>
          </div>
          <figure className="rounded-2xl bg-[var(--pv-primary-50)] p-5 sm:p-9">
            <figcaption className="mb-4 text-sm font-medium text-primary">Example product match</figcaption>
            <p className="max-w-sm text-balance text-2xl font-medium tracking-tight sm:text-3xl">
              “Find orange running shoes in size 9 for under $30.”
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4 rounded-xl bg-white p-5">
              <Image src={runner} priority unoptimized className="w-36 max-w-full sm:w-44" alt="Orange and cream running shoe" />
              <div className="space-y-1">
                <p className="font-semibold">Stride Supply · $22</p>
                <p className="text-sm text-zinc-600">Orange / Cream · US 9</p>
                <p className="flex items-center gap-1 text-sm font-medium text-emerald-800"><Check size={16} aria-hidden /> In stock</p>
              </div>
            </div>
            <Link href="/#how-it-works" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
              See how the order works <ArrowRight size={16} aria-hidden />
            </Link>
          </figure>
        </section>
        <PlatformList />
        <section className="portal-width py-14 lg:py-20">
          <h2 className="portal-heading">How agents bring you sales</h2>
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            {merchantStages.map(({ title, body, link, path }) => (
              <div key={title} className="flex flex-col items-start">
                <h3 className="text-2xl font-semibold tracking-[-0.035em]">{title}</h3>
                <p className="mb-6 mt-4 leading-7 text-zinc-600">{body}</p>
                <Link className="mt-auto inline-flex items-center gap-2 text-[15px] font-medium text-primary hover:underline" href={path}>
                  {link} <ArrowRight size={16} aria-hidden />
                </Link>
              </div>
            ))}
          </div>
        </section>
        <section className="portal-width grid gap-6 border-t border-border py-14 md:grid-cols-2 lg:py-20">
          <h2 className="portal-heading">You run the store.</h2>
          <div className="space-y-5 leading-7 text-zinc-600">
            <p>
              Keep your storefront and payment providers. Pivota sends order and payment updates back to your store.
              Your team manages inventory, fulfillment, customer service and returns.
            </p>
            <p>
              Sellers on these platforms serve buyers around the world. Connect Shopify, WooCommerce, Wix or
              BigCommerce directly in the merchant portal.
              For SHOPLINE, Shoplazza or Cafe24, <Link href="/#contact" className="text-primary underline">ask about catalog setup</Link>.
              For DHgate or Shopee listings, <Link href="/#contact" className="text-primary underline">ask us about coverage</Link>.
            </p>
            <p>
              Catalog access is separate from checkout eligibility. To{" "}
              <Link href={routePaths.developersFirstCall + "#product-link"} className="text-primary underline">check a product link with AgenPaz</Link>,
              use the store’s own product page. Marketplace listings are unsupported for this flow.
              Availability depends on the store, item and buyer’s market.
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 font-medium text-primary">
              <a href="https://merchant.pivota.cc/agents" className="hover:underline">Store connection guide</a>
              <Link href={routePaths.agents} className="hover:underline">Agent and partner guide</Link>
              <Link href={routePaths.merchantGateway} className="hover:underline">Platform overview</Link>
              <Link href={routePaths.howPivotaWorks} className="hover:underline">How Pivota works</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
