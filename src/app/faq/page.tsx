import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import {
  buildMarketingMetadata,
  coreAnswerBlock,
  developerFaqItems,
  developerRestPath,
  developerWebhooksPath,
  homepageFaqItems,
  merchantFaqItems,
  routePaths,
} from "@/lib/marketing";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/schema";

export const metadata = buildMarketingMetadata({
  title: "FAQ | Pivota",
  description:
    "Get answers about merchant offers, commissions, buyer approval, and checkout with MerchPaz and AgenPaz. Learn how to connect a store or an AI agent.",
  path: routePaths.faq,
});

const groups = [
  {
    id: "getting-started",
    title: "Getting started",
    items: [{ question: "What is Pivota?", answer: coreAnswerBlock.join(" ") }, ...homepageFaqItems],
    links: [
      ["How Pivota works", routePaths.howPivotaWorks],
      ["Commission eligibility", routePaths.developersMerchPaz + "#cps"],
      ["Use cases", routePaths.useCases],
      ["What is agentic commerce?", routePaths.whatIsAgenticCommerce],
      ["What is agent-native commerce?", routePaths.whatIsAgentNativeCommerce],
    ],
  },
  {
    id: "merchants",
    title: "For merchants",
    items: merchantFaqItems,
    links: [
      ["Merchant onboarding", routePaths.merchantOnboarding],
      ["Product discovery", routePaths.makeProductsDiscoverable],
      ["Store compatibility", routePaths.doINeedToRebuildMyStore],
      ["Getting started with product links", routePaths.startBeforeMerchantNativeCheckout],
      ["Implementation steps", routePaths.pivotaImplementationEffort],
      ["Beauty and skincare", routePaths.skincareBeautyMerchants],
      ["Promotion readiness", routePaths.promotionReadiness],
      ["Pivota and Shopify", routePaths.pivotaVsShopify],
    ],
  },
  {
    id: "developers",
    title: "For developers",
    items: developerFaqItems,
    links: [
      ["Agent integration", routePaths.agentIntegration],
      ["Checkout from a product URL", routePaths.developersFirstCall + "#product-link"],
      ["Compare offers", routePaths.developersMerchPaz + "#api"],
      ["Protocols and payments", routePaths.developersProtocols],
      ["REST reference", developerRestPath],
      ["Webhook reference", developerWebhooksPath],
      ["Authentication and webhooks", routePaths.developersAuthWebhooks],
    ],
  },
] as const;

const faqJsonLd = buildFaqJsonLd(groups.flatMap(({ items }) => [...items]));
const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: routePaths.home },
  { name: "FAQ", path: routePaths.faq },
]);

export default function FaqPage() {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <JsonLd id="faq-jsonld" data={faqJsonLd} />
      <JsonLd id="faq-breadcrumb-jsonld" data={breadcrumbJsonLd} />
      <main id="main-content" className="portal-width">
        <header className="py-14 lg:py-20">
          <h1 className="portal-title">Frequently asked <span className="text-primary">questions</span></h1>
          <nav aria-label="FAQ sections" className="mt-8 flex flex-wrap gap-x-8 gap-y-3 font-medium text-primary">
            {groups.map(({ id, title }) => <a key={id} href={`#${id}`} className="hover:underline">{title}</a>)}
          </nav>
        </header>
        {groups.map(({ id, title, items, links }) => (
          <section key={id} id={id} className="grid gap-8 border-t border-border py-12 md:grid-cols-[1fr_1.75fr] md:grid-rows-[auto_1fr] lg:gap-x-20 lg:py-16">
            <h2 className="text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">{title}</h2>
            <div className="divide-y divide-border md:col-start-2 md:row-span-2">
              {items.map(({ question, answer }) => (
                <details key={question} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 text-lg font-medium tracking-tight hover:text-primary group-first:pt-1 [&::-webkit-details-marker]:hidden">
                    {question}<Plus className="size-5 shrink-0 group-open:rotate-45" aria-hidden />
                  </summary>
                  <p className="pb-6 pr-5 leading-7 text-zinc-600">{answer}</p>
                </details>
              ))}
            </div>
            <nav aria-label={`${title} guides`} className="grid content-start justify-items-start gap-3 text-sm font-medium text-primary md:col-start-1 md:row-start-2">
              {links.map(([label, href]) => <Link className="hover:underline" key={href} href={href}>{label}</Link>)}
            </nav>
          </section>
        ))}
        <Link href="/#contact" className="mb-16 inline-flex items-center gap-2 text-lg font-medium text-primary hover:underline">
          Still have questions? Contact us <ArrowRight size={18} aria-hidden />
        </Link>
      </main>
      <Footer />
    </div>
  );
}
