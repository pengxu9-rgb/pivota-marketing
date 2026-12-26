import Link from "next/link";
import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { defaultOgImage, routePaths, toAbsoluteUrl } from "@/lib/marketing";

const title = "Creator agents still need a merchant gateway | Pivota";
const description =
  "How creator agents can match a recommendation to a merchant offer, earn a commission on a qualifying sale and help a buyer place an order.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/blog/agentic-commerce-creators-own-amazon",
    languages: {
      en: "/blog/agentic-commerce-creators-own-amazon",
      "x-default": "/blog/agentic-commerce-creators-own-amazon",
    },
  },
  openGraph: {
    title,
    description,
    images: [{ url: defaultOgImage, width: 1200, height: 630 }],
    type: "article",
  },
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Creator agents still need a merchant gateway",
  description,
  datePublished: "2025-12-05",
  dateModified: "2026-12-26",
  author: { "@type": "Organization", name: "Pivota Marketing" },
  publisher: {
    "@type": "Organization",
    name: "Pivota",
    logo: { "@type": "ImageObject", url: toAbsoluteUrl("/favicon.ico") },
  },
  image: [toAbsoluteUrl(defaultOgImage)],
} as const;

export default function CreatorsOwnAmazonPost() {
  return (
    <main id="main-content" className="portal-width py-10 sm:py-16">
      <JsonLd id="article-jsonld" data={articleJsonLd} />
      <div className="mx-auto mb-8 max-w-3xl">
        <Link href="/blog" className="font-medium text-primary hover:underline">← All articles</Link>
      </div>
      <article className="prose prose-neutral mx-auto max-w-3xl prose-h1:tracking-[-0.045em] prose-h1:font-semibold prose-h1:text-[clamp(2rem,4vw,3.25rem)] prose-headings:text-foreground prose-p:text-muted-foreground prose-li:text-muted-foreground prose-strong:text-foreground prose-a:text-foreground prose-a:underline prose-a:underline-offset-4 prose-code:rounded prose-code:bg-background/80 prose-code:px-1.5 prose-code:py-0.5 prose-code:text-foreground prose-pre:border prose-pre:border-border/70 prose-pre:bg-background/80 prose-pre:text-foreground">
        <h1>Creator agents still need a merchant gateway</h1>
        <p className="text-sm text-muted-foreground">5 December 2025 · 4 min read</p>
        <p className="mt-2 text-xs text-muted-foreground">
          <span className="mr-2 inline-block rounded border border-border/70 bg-background/70 px-2 py-0.5 text-muted-foreground">
            #MerchantGateway
          </span>
          <span className="mr-2 inline-block rounded border border-border/70 bg-background/70 px-2 py-0.5 text-muted-foreground">
            #CreatorAgents
          </span>
          <span className="mr-2 inline-block rounded border border-border/70 bg-background/70 px-2 py-0.5 text-muted-foreground">
            #MerchantNativeCheckout
          </span>
          <span className="mr-2 inline-block rounded border border-border/70 bg-background/70 px-2 py-0.5 text-muted-foreground">
            #LLMSurfaces
          </span>
        </p>

        <div className="mt-6 space-y-4">
          <p>
            <strong>By Pivota Marketing</strong>
          </p>

          <p>
            <strong>Updated 26 December 2026.</strong> A creator’s AI agent can use{" "}
            <Link href="/#merchpaz">MerchPaz</Link> to find the exact product featured in a tutorial
            and compare merchant offers. In early access, a participating platform can earn a{" "}
            <Link href={routePaths.developersMerchPaz + "#cps"}>cost-per-sale commission</Link> on a
            qualifying referral. At supported stores, <Link href="/#agenpaz">AgenPaz</Link>{" "}
            places the order once the buyer approves it.
          </p>

          <h2>The missing layer is execution</h2>

          <p>
            LLMs and agents can generate demand. Creator agents can shape that demand with context,
            taste, and audience trust. But without a shared execution layer, the underlying
            commerce path remains brittle.
          </p>

          <p>
            Product catalogs are fragmented. Merchants are not uniformly queryable across agent
            surfaces. Checkout and payment flows are inconsistent. Post-purchase state is not
            reliably written back into merchant systems. The missing layer is a merchant gateway
            that LLMs and agents can reliably route through.
          </p>

          <h2>What creator-facing commerce still needs</h2>

          <ul>
            <li>Catalogs, offers, and variants that are queryable to LLMs and agents</li>
            <li>Merchant-native checkout and payment flows instead of a separate commerce stack</li>
            <li>Order authorization, payment-state sync, and write-back into merchant systems</li>
            <li>Reliability signals that improve execution over time</li>
          </ul>

          <h2>What happens after a recommendation?</h2>
          <p>
            A tutorial might show a shade that is sold out at one store but available at another.
            The agent can compare stock and price for that shade and recommend a store that can supply it.
            The shopper can follow a product link or review an order in AgenPaz where available.
          </p>
          <p>
            For an automated purchase, the buyer confirms the item, merchant, shipping details and
            maximum charge. Their agent can then check the order status before reporting success.
            The merchant handles fulfillment and returns.
          </p>
          <p>
            Explore the <Link href={routePaths.merchantGateway}>Pivota platform</Link> and{" "}
            <Link href={routePaths.merchantNativeCheckout}>merchant-native checkout</Link>.
          </p>
        </div>
      </article>
    </main>
  );
}
