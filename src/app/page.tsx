import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Network, Plus, ShieldCheck, Store } from "lucide-react";
import globe from "@/assets/shoppable-web.webp";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import ShoppingExample from "@/components/ShoppingExample";
import {
  buildMarketingMetadata,
  developerSignupPath,
  headlineLines,
  homepageFaqItems,
  homepageMetaDescription,
  homepageTitle,
  merchantSignupPath,
  routePaths,
  siteName,
} from "@/lib/marketing";
import { appendSearchParamRecordToPath, type SearchParamRecord } from "@/lib/merchant-signup";
import { buildFaqJsonLd, buildServiceJsonLd } from "@/lib/schema";
import styles from "./home.module.css";

export const metadata = buildMarketingMetadata({
  title: homepageTitle,
  description: homepageMetaDescription,
  path: routePaths.home,
});

const homepageServiceJsonLd = {
  ...buildServiceJsonLd({
    name: siteName,
    path: routePaths.home,
    serviceType: "Product discovery, offer comparison, and merchant checkout for AI agents",
  }),
  description: homepageMetaDescription,
};

const platforms = [
  { name: "Shopify", src: "shopify", width: 130, height: 37 },
  { name: "WooCommerce", src: "woo", width: 90, height: 23 },
  { name: "Wix", src: "wix", width: 72, height: 28 },
  { name: "BigCommerce", src: "bigcommerce", width: 166, height: 37 },
  { name: "SHOPLINE", src: "shopline", width: 125, height: 20 },
  { name: "Shoplazza", src: "shoplazza", width: 120, height: 28, href: "https://www.shoplazza.com/" },
  { name: "DHgate", src: "dhgate", width: 118, height: 22 },
  { name: "Shopee", src: "shopee", width: 110, height: 35 },
  { name: "Cafe24", src: "cafe24", width: 112, height: 20 },
];

export default async function Home({ searchParams }: { searchParams?: Promise<SearchParamRecord> }) {
  const readinessHref = appendSearchParamRecordToPath(routePaths.aiReadiness, await searchParams);

  return (
    <div className="portal-page">
      <Header />
      <JsonLd id="homepage-faq-jsonld" data={buildFaqJsonLd(homepageFaqItems)} />
      <JsonLd id="homepage-service-jsonld" data={homepageServiceJsonLd} />

      <main id="main-content">
        <section className={`portal-width ${styles.hero}`}>
          <div>
            <h1>
              {headlineLines.map((line, index) => (
                <span key={line}>
                  {index > 0 && " "}
                  {line}
                </span>
              ))}
            </h1>
            <p>
              Pivota lets AI agents compare offers across stores, automatically place buyer-approved
              orders, and earn commissions on eligible sales.
            </p>
            <div className={styles.actions}>
              <Link className={styles.primary} href={developerSignupPath}>
                Start building <ArrowRight aria-hidden />
              </Link>
              <Link href={readinessHref}>
                <Store aria-hidden /> Check my store
              </Link>
            </div>
          </div>
          <Image
            priority
            unoptimized
            src={globe}
            className={styles.globe}
            alt=""
          />
        </section>

        <section className={`portal-width ${styles.platforms}`} aria-label="Platforms">
          <p>Store platforms and marketplaces</p>
          <ul>
            {platforms.map(({ name, src, width, height, href }) => {
              const logo = (
                <Image
                  unoptimized
                  src={`/platforms/${src}.svg`}
                  width={width}
                  height={height}
                  alt={name}
                />
              );
              return <li key={src}>{href ? <a href={href}>{logo}</a> : logo}</li>;
            })}
          </ul>
        </section>

        <div className="portal-width grid gap-14 py-16 md:grid-cols-2 md:gap-10 lg:gap-20 lg:py-24">
          <section id="merchpaz" className={styles.product}>
            <h2>
              <Network aria-hidden /> MerchPaz
            </h2>
            <h3 className={styles.subheading}>Recommend the right offer. Earn on the sale.</h3>
            <p>
              MerchPaz is Pivota’s commerce graph and decision layer. It connects products, variants, and
              merchant offers so your agent can quickly compare prices, stock, and promotions for the
              exact item a shopper wants.
            </p>
            <p>
              With cost-per-sale (CPS) revenue sharing, your agent platform earns a commission directly on
              each qualifying sale it drives.
            </p>
            <Link href={routePaths.developersVerify}>
              Try the discovery tools <ArrowRight aria-hidden />
            </Link>
          </section>

          <section id="agenpaz" className={styles.product}>
            <h2>
              <ShieldCheck aria-hidden /> AgenPaz
            </h2>
            <h3 className={styles.subheading}>The buyer approves. AgenPaz checks out.</h3>
            <p>
              The buyer reviews the store, items, shipping details, and spending limit. Once they approve,
              AgenPaz automates checkout with a payment partner and reports the order status to your
              agent.
            </p>
            <p>
              One integration brings together agentic payment tokens from Visa Intelligent Commerce and
              Mastercard Agent Pay. Buyers can also fund purchases with digital wallets around the world,
              depending on the market and payment provider.
            </p>
            <Link href={routePaths.developersProtocols}>
              Explore payment support <ArrowRight aria-hidden />
            </Link>
          </section>
        </div>

        <section className="portal-width border-t border-black/10 py-16 lg:py-24" id="how-it-works">
          <p className={styles.eyebrow}>How it works</p>
          <h2 className={styles.heading}>From a question to an order.</h2>
          <ShoppingExample />
        </section>

        <section id="get-started" className="bg-[#211f37] text-white">
          <div className="portal-width grid items-center gap-10 py-16 md:grid-cols-[1.2fr_1fr] lg:gap-16 lg:py-20">
            <div>
              <h2 className={styles.heading}>Start in one click.</h2>
              <p className="mt-5 max-w-lg leading-7 text-white/80">
                Connect MerchPaz and AgenPaz through one self-service portal. Get an API key and test the
                full shopping flow in the sandbox. Pivota enables live purchases for each partner
                separately.
              </p>
            </div>
            <div className="flex flex-col items-start gap-5 md:justify-self-center">
              <a
                className="inline-flex items-center gap-3 rounded-[10px] bg-white px-6 py-3.5 font-medium text-zinc-950 hover:bg-[var(--pv-primary-50)]"
                href={developerSignupPath}
              >
                Set up your agent <ArrowRight className="size-4" aria-hidden />
              </a>
              <div className={styles.links}>
                <Link href={routePaths.agentIntegration}>
                  Developer docs <ArrowRight aria-hidden />
                </Link>
                <a href={merchantSignupPath}>
                  Connect a store <ArrowRight aria-hidden />
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="portal-width grid gap-10 py-16 lg:grid-cols-[0.8fr_1.2fr] lg:py-28">
          <div>
            <h2 className={`${styles.heading} max-w-sm`}>Frequently asked questions</h2>
            <Link
              href={routePaths.faq}
              className="mt-6 inline-flex items-center gap-2 font-medium text-[var(--pv-primary)] hover:underline"
            >
              Read all FAQs <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
          <div className="divide-y divide-black/10 border-y border-black/10">
            {homepageFaqItems.map(({ question, answer }) => (
              <details key={question} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 text-lg font-medium tracking-tight hover:text-[var(--pv-primary)] [&::-webkit-details-marker]:hidden">
                  {question}
                  <Plus className="size-5 shrink-0 group-open:rotate-45" aria-hidden />
                </summary>
                <p className="pb-6 pr-5 leading-7 text-zinc-600">{answer}</p>
              </details>
            ))}
          </div>
        </section>
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
