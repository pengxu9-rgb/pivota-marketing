import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Plus, Store } from "lucide-react";
import globe from "@/assets/shoppable-web.webp";
import ContactSection from "@/components/ContactSection";
import { ProductLogo } from "@/components/ProductLogo";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import PlatformList from "@/components/PlatformList";
import ShoppingExample from "@/components/ShoppingExample";
import {
  buildMarketingMetadata,
  developerSandboxPath,
  developerSignupPath,
  headlineLines,
  homepageFaqItems,
  homepageMetaDescription,
  homepageTitle,
  merchantSignupPath,
  routePaths,
  shoppingJourney,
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
              Already recommending a product? Give AgenPaz the merchant’s product link.
              It checks the exact item, handles eligible checkout with the buyer’s approval
              and tracks the order through merchant confirmation.
            </p>
            <div className={styles.actions}>
              <Link className={styles.primary} href={routePaths.developersFirstCall + "#product-link"}>
                Start with a product link <ArrowRight aria-hidden />
              </Link>
              <Link href={routePaths.developersFirstCall + "#checkout"}>Simulate a purchase</Link>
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

        <PlatformList />

        <div className="portal-width grid gap-14 py-16 md:grid-cols-2 md:gap-10 lg:gap-20 lg:py-24">
          <section id="agenpaz" className={styles.product}>
            <h2><ProductLogo product="AgenPaz" /></h2>
            <h3 className={styles.subheading}>The buyer approves. AgenPaz checks out.</h3>
            <p>
              Start with a product link from your app or an offer your agent found with MerchPaz.
              The buyer reviews the store, items, shipping details and spending limit. Once they approve,
              AgenPaz handles checkout for eligible purchases and reports the order status to your agent.
            </p>
            <p>
              One integration brings together agentic payment tokens from Visa Intelligent Commerce and
              Mastercard Agent Pay. Buyers can also fund purchases with digital wallets around the world,
              depending on the market and payment provider.
            </p>
            <div className="mt-auto flex flex-wrap gap-x-6">
              <Link href={routePaths.developersFirstCall + "#checkout"}>
                Simulate a purchase <ArrowRight aria-hidden />
              </Link>
              <Link href={routePaths.developersMerchPaz + "#cps"}>
                Check commission eligibility <ArrowRight aria-hidden />
              </Link>
            </div>
          </section>

          <section id="merchpaz" className={styles.product}>
            <h2><ProductLogo product="MerchPaz" /></h2>
            <h3 className={styles.subheading}>Recommend the right offer. Earn on the sale.</h3>
            <p>
              MerchPaz matches the exact size, color or pack a shopper wants across stores. Your agent can
              compare prices, stock and promotions to recommend the offer that fits the buyer’s needs.
            </p>
            <p>
              Partners can earn commission on qualifying sales, including purchases that start with their own product links.
              Revenue sharing is in early access.
            </p>
            <div className="mt-auto flex flex-wrap gap-x-6">
              <Link href={routePaths.developersMerchPaz}>
                Compare offers and test a referral <ArrowRight aria-hidden />
              </Link>
              <Link href={routePaths.developersMerchPaz + "#cps"}>
                Check commission eligibility <ArrowRight aria-hidden />
              </Link>
            </div>
          </section>
        </div>

        <section className="portal-width border-t border-black/10 py-10 lg:py-14" id="how-it-works">
          <ShoppingExample>
            <p className="mb-2 text-sm font-semibold text-primary">How it works</p>
            <h2 className={styles.journeyHeading}>From a question to an order.</h2>
            <p className="mb-5 max-w-xl leading-7 text-zinc-600">{shoppingJourney}</p>
          </ShoppingExample>
        </section>

        <section id="get-started" className="bg-[#211f37] text-white">
          <div className="portal-width grid items-center gap-10 py-16 md:grid-cols-[1.2fr_1fr] lg:gap-16 lg:py-20">
            <div>
              <h2 className={styles.heading}>Start in the sandbox.</h2>
              <p className="mt-5 max-w-lg leading-7 text-white/80">
                Register your agent and <a className="underline underline-offset-4" href={developerSandboxPath}>get a test key</a> to compare offers with MerchPaz and simulate a buyer-approved AgenPaz purchase.
                Live purchases open on their own once your agent passes the go-live checks.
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
