import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import runner from "@/assets/runner.webp";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AiReadinessHeroActions from "@/components/AiReadinessHeroActions";
import AiReadinessMobileStickyCta from "@/components/AiReadinessMobileStickyCta";
import AuditUrlCaptureForm from "@/components/AuditUrlCaptureForm";
import TrackedMerchantCtaLink from "@/components/TrackedMerchantCtaLink";
import { appendSearchParamRecordToPath, type SearchParamRecord } from "@/lib/merchant-signup";
import {
  aiReadinessMetaDescription,
  aiReadinessSignupPath,
  aiReadinessTitle,
  buildMarketingMetadata,
  routePaths,
  sampleAuditReportUrl,
} from "@/lib/marketing";
import styles from "../home.module.css";

const checks = [
  {
    title: "Product variants",
    body: "Can an agent distinguish each size, shade, or bundle and tell which ones are in stock?",
  },
  {
    title: "Prices and promotions",
    body: "Can an agent tell when a discount applies and whether a buyer needs a membership or a minimum cart total?",
  },
  {
    title: "Checkout and payments",
    body: "Does the selected item keep its price in the cart? Which payment methods can the buyer use at checkout?",
  },
  {
    title: "Order updates",
    body: "Can your store tell an agent when an order is pending, confirmed, or canceled?",
  },
] as const;

const steps = [
  {
    title: "Check your store URL",
    body: "Enter your public web address. Pivota checks whether your site advertises a way for AI agents to start checkout.",
  },
  {
    title: "Connect your store",
    body: "Create a free account and connect your store for a closer look at your catalog, offers, checkout, and payment setup.",
  },
  {
    title: "Choose what to fix first",
    body: "Use the findings to prioritize changes. You can start by sharing product links or a catalog feed and add automated checkout when your store is ready.",
  },
] as const;

const relatedPages = [
  { label: "Promotion readiness", href: routePaths.promotionReadiness },
  { label: "How Pivota works", href: routePaths.howPivotaWorks },
  { label: "Merchant onboarding", href: routePaths.merchantOnboarding },
  { label: "Merchant checkout", href: routePaths.merchantNativeCheckout },
  { label: "FAQ", href: routePaths.faq },
  { label: "Agent integration", href: routePaths.agentIntegration },
  { label: "Use cases", href: routePaths.useCases },
] as const;

const buttonClass = "h-12 w-fit rounded-xl bg-primary px-5 text-sm font-semibold text-white hover:bg-[var(--pv-primary-800)]";

export const metadata = buildMarketingMetadata({
  title: aiReadinessTitle,
  description: aiReadinessMetaDescription,
  path: routePaths.aiReadiness,
});

type AiReadinessPageProps = {
  searchParams?: Promise<SearchParamRecord>;
};

export default async function AiReadinessPage({ searchParams }: AiReadinessPageProps) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const signupHref = appendSearchParamRecordToPath(aiReadinessSignupPath, resolvedSearchParams);

  return (
    <div className="portal-page min-h-screen pb-24 [--pv-gradient-cta:linear-gradient(135deg,var(--pv-primary),#6256c4)] sm:pb-0">
      <Header />
      <main id="main-content" className="portal-width">
        <section className="grid items-center gap-10 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:py-20">
          <div className="min-w-0">
            <p className={styles.eyebrow}>Free store audit</p>
            <h1 className={`${styles.heading} max-w-xl text-balance`}>Can AI agents shop at your store?</h1>
            <p className="mb-6 mt-5 max-w-xl leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Check whether agents can find a way to start checkout on your site. Connect your
              store for a full review of what may stop a recommendation from becoming a sale.
            </p>
            <AuditUrlCaptureForm page={routePaths.aiReadiness} placement="hero_url_capture" />
            <div className="mt-6">
              <AiReadinessHeroActions signupHref={signupHref} />
            </div>
          </div>
          <aside className="rounded-3xl bg-[var(--pv-primary-50)] p-6 sm:p-9">
            <p className={styles.eyebrow}>Example finding</p>
            <h2 className="max-w-md text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
              The shoe is in stock. Is size 9?
            </h2>
            <Image
              src={runner}
              alt="Orange and cream running shoe"
              className="mx-auto w-2/3 max-w-[16rem] mix-blend-multiply"
              unoptimized
              priority
            />
            <p className="leading-7 text-muted-foreground">
              Your product page says “in stock,” but only sizes 7 and 8 are available. An agent
              looking for size 9 could still recommend this shoe.
            </p>
            <p className="mt-5 border-t border-black/10 pt-5 leading-7">
              <strong>Suggested fix</strong> · Include stock for each size and color in your product feed.
            </p>
          </aside>
        </section>

        <section id="how-it-works" className="border-y border-black/10 py-14 lg:py-20">
          <h2 className={styles.heading}>How the audit works</h2>
          <ol className="mt-10 grid gap-8 lg:grid-cols-3 lg:gap-14">
            {steps.map(({ title, body }, index) => (
              <li key={title}>
                <p className="font-mono text-primary" aria-hidden>0{index + 1}</p>
                <h3 className="mb-3 mt-4 text-2xl font-semibold tracking-tight">{title}</h3>
                <p className="max-w-xl leading-7 text-muted-foreground">{body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid gap-10 py-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-20">
          <div>
            <h2 className={`${styles.heading} max-w-lg text-balance`}>What the full audit checks</h2>
            <p className="mt-5 max-w-xl leading-7 text-muted-foreground">
              MerchPaz helps agents compare store offers. AgenPaz automates checkout at participating
              stores after the buyer approves. The audit helps you spot gaps at each step while
              keeping your existing storefront and payment providers.
            </p>
          </div>
          <dl className="divide-y divide-black/10 border-y border-black/10">
            {checks.map(({ title, body }) => (
              <div key={title} className="py-5">
                <dt className="text-lg font-semibold tracking-tight">{title}</dt>
                <dd className="mt-1 leading-7 text-muted-foreground">{body}</dd>
              </div>
            ))}
          </dl>
        </section>

        {sampleAuditReportUrl ? (
          <section className="grid items-center gap-6 rounded-3xl bg-[var(--pv-primary-50)] p-6 sm:p-10 lg:grid-cols-[1fr_auto]">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight">Explore a sample report</h2>
              <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
                See which products AI assistants mention, how often the demo brand appears in
                recommendations, and what the audit found for each product.
              </p>
            </div>
            <TrackedMerchantCtaLink
              href={sampleAuditReportUrl}
              target="_blank"
              rel="noopener"
              eventName="ai_readiness_sample_report_click"
              page={routePaths.aiReadiness}
              placement="sample_report"
              className={buttonClass}
            >
              View the sample report <ArrowRight aria-hidden />
            </TrackedMerchantCtaLink>
          </section>
        ) : null}

        <section className="grid items-center gap-6 border-t border-black/10 py-12 lg:grid-cols-[1fr_auto] lg:py-16">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight">Get your free store audit</h2>
            <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
              Connect your store to get a prioritized list of fixes. The audit is advisory and
              does not certify your store for live checkout.
            </p>
          </div>
          <TrackedMerchantCtaLink
            href={signupHref}
            eventName="ai_readiness_final_cta_click"
            page={routePaths.aiReadiness}
            placement="final_cta"
            className={buttonClass}
          >
            See what to fix first <ArrowRight aria-hidden />
          </TrackedMerchantCtaLink>
        </section>

        <nav aria-label="Related resources" className={`pb-12 ${styles.links}`}>
          {relatedPages.map(({ label, href }) => (
            <Link href={href} key={href}>{label} <ArrowRight aria-hidden /></Link>
          ))}
        </nav>
      </main>
      <AiReadinessMobileStickyCta signupHref={signupHref} />
      <Footer />
    </div>
  );
}
