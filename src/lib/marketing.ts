import type { Metadata } from "next";

export const siteName = "Pivota";
export const siteUrl = "https://pivota.cc";
export const headlineLines = ["Making the web", "shoppable for", "AI agents."] as const;
export const valueProposition = headlineLines.join(" ");
export const merchantSignupPath = "https://merchant.pivota.cc/signup?source=marketing";
export const developerSignupPath = "https://developer.pivota.cc/signup";
export const developerLoginPath = "https://developer.pivota.cc/login";
export const aiReadinessSignupPath = "/merchant/signup/ai-readiness";
// Public share link of a Pivota-owned demo audit (HoverAir category demo).
// Empty until NEXT_PUBLIC_SAMPLE_AUDIT_REPORT_URL is set — the sample-report
// section on /ai-readiness hides itself when this is empty.
export const sampleAuditReportUrl = process.env.NEXT_PUBLIC_SAMPLE_AUDIT_REPORT_URL ?? "";
export const auroraUrl = "https://aurora.pivota.cc";
export const lastUpdatedIso = "2026-05-26";
export const lastUpdatedLabel = "Updated May 26, 2026";

export const routePaths = {
  home: "/",
  aiReadiness: "/ai-readiness",
  promotionReadiness: "/promotion-readiness",
  merchantOnboarding: "/merchant-onboarding",
  agentIntegration: "/agent-integration",
  skincareBeautyMerchants: "/skincare-beauty-merchants",
  doINeedToRebuildMyStore: "/do-i-need-to-rebuild-my-store",
  makeProductsDiscoverable: "/make-products-discoverable-to-ai-shopping-agents",
  startBeforeMerchantNativeCheckout: "/start-before-merchant-native-checkout",
  pivotaImplementationEffort: "/pivota-implementation-effort",
  pivotaVsShopify: "/pivota-vs-shopify",
  whatIsAgenticCommerce: "/what-is-agentic-commerce",
  whatIsAgentNativeCommerce: "/what-is-agent-native-commerce",
  merchantGateway: "/merchant-gateway-for-agent-native-commerce",
  howPivotaWorks: "/how-pivota-works",
  merchantNativeCheckout: "/merchant-native-checkout",
  merchants: "/merchants",
  shoppingAgent: "/shopping-agent",
  creatorAgents: "/creator-agents",
  developers: "/developers",
  developersFirstCall: "/developers/first-call",
  developersRequestTypes: "/developers/request-types",
  developersAuthWebhooks: "/developers/auth-webhooks",
  developersProtocols: "/developers/protocols",
  developersVerify: "/developers/verify",
  apiOverview: "/developers/api-overview",
  faq: "/faq",
  useCases: "/use-cases",
  about: "/about",
  blog: "/blog",
  press: "/press",
  caseStudies: "/case-studies",
} as const;

export const homepageTitle = `${siteName} | ${valueProposition}`;
export const homepageMetaDescription =
  "Pivota helps AI agents compare merchant offers with MerchPaz, earn commissions on qualifying sales, and automate buyer-approved orders with AgenPaz.";
export const defaultOgTitle = homepageTitle;
export const defaultOgDescription = homepageMetaDescription;
export const defaultOgImage = "/og-shoppable-web.png";

export const aiReadinessTitle = "Can Your Store Win Customers from AI? | Pivota";
export const aiReadinessMetaDescription =
  "Connect your store to Pivota and see what is blocking the path from AI agent demand to completed transactions across product resolution, offers, checkout, and payments.";

export const productNavItems = [
  { label: "MerchPaz", href: "/#merchpaz" },
  { label: "AgenPaz", href: "/#agenpaz" },
  { label: "Platform overview", href: routePaths.merchantGateway },
] as const;

export const headerNavItems = [
  {
    label: "Merchants",
    href: routePaths.merchants,
    aliases: [routePaths.aiReadiness, routePaths.promotionReadiness, routePaths.merchantOnboarding],
  },
  {
    label: "Developers",
    href: routePaths.agentIntegration,
    aliases: [routePaths.developers],
  },
] as const;

export const resourceNavItems = [
  { label: "How it works", href: routePaths.howPivotaWorks },
  { label: "Store readiness", href: routePaths.aiReadiness },
  { label: "Use cases", href: routePaths.useCases },
  { label: "Case studies", href: routePaths.caseStudies },
  { label: "Blog", href: routePaths.blog },
  { label: "FAQ", href: routePaths.faq },
  { label: "Press", href: routePaths.press },
] as const;

export const footerColumns = [
  {
    title: "Merchants",
    links: [
      { label: "Overview", href: routePaths.merchants },
      { label: "Merchant onboarding", href: routePaths.merchantOnboarding },
      { label: "Merchant-native checkout", href: routePaths.merchantNativeCheckout },
      { label: "Promotion readiness", href: routePaths.promotionReadiness },
      { label: "Merchant signup", href: merchantSignupPath },
    ],
  },
  {
    title: "Developers",
    links: [
      { label: "Agent integration", href: routePaths.agentIntegration },
      { label: "First API call", href: routePaths.developersFirstCall },
      { label: "Verify Pivota", href: routePaths.developersVerify },
      { label: "UCP Insights", href: "/ucp/insights" },
      { label: "Decisions & execution", href: "/decisions-and-execution" },
    ],
  },
  { title: "Resources", links: resourceNavItems },
] as const;

export const coreAnswerBlock = [
  "Pivota makes the web shoppable for AI agents. MerchPaz helps agents compare merchant offers and earn commissions on qualifying sales. AgenPaz automates checkout after the buyer approves each purchase.",
  "Merchants keep their storefront, payment providers, and fulfillment systems.",
] as const;

export const homepageResultStatements = [
  {
    title: "Likely blockers",
    body: "See where catalog, offer, checkout, or payment logic may be getting in the way.",
  },
  {
    title: "What to fix first",
    body: "Give operators clear next steps instead of a vague score.",
  },
  {
    title: "Continuity gaps",
    body: "Spot where recommendation, checkout, or payment flows are most likely to drift.",
  },
  {
    title: "Safest next step",
    body: "Decide whether link-out, feeds, or merchant-native checkout is the right next move.",
  },
] as const;

export const productCards = [
  {
    title: "Pivota Gateway",
    eyebrow: undefined,
    body: "Connect MerchPaz and AgenPaz to your store.",
    ctaLabel: "Learn more",
    href: "#pivota-gateway-details",
  },
  {
    title: "Shopping Agent",
    eyebrow: undefined,
    body: undefined,
    urlLabel: "https://www.pivota.cc/shopping-agent",
    ctaLabel: "Learn more",
    href: routePaths.shoppingAgent,
  },
  {
    title: "Creator Agent",
    eyebrow: undefined,
    body: undefined,
    urlLabel: "https://www.pivota.cc/creator-agents",
    ctaLabel: "Learn more",
    href: routePaths.creatorAgents,
  },
] as const;

export const comparisonRows = [
  {
    label: "Execution layer vs payment gateway",
    pivota:
      "Pivota spans merchant discovery, merchant-native checkout handed off to the merchant's own payment providers, and write-back.",
    alternative: "A payment gateway handles payment processing, not the full commerce execution layer.",
  },
  {
    label: "Execution layer vs marketplace",
    pivota:
      "Pivota routes agent-native demand into merchant-native transactions while merchants keep control of storefront and operations.",
    alternative: "A marketplace owns the transaction surface and merchant flow.",
  },
  {
    label: "Execution layer vs checkout-only tool",
    pivota:
      "Pivota covers queryability, execution, checkout, payment-state sync, and order write-back.",
    alternative: "A checkout-only tool covers one step and does not define the execution layer.",
  },
] as const;

export const faqItems = [
  {
    question: "What is Pivota?",
    answer: coreAnswerBlock.join(" "),
  },
  {
    question: "Does Pivota replace Shopify, Wix, WooCommerce, or BigCommerce?",
    answer:
      "No. Pivota works with store platforms such as Shopify, Wix, WooCommerce, BigCommerce, and similar stacks. Merchants keep the storefront platform and operations they already run. Pivota adds a merchant-controlled layer on top of the current stack.",
  },
  {
    question: "Why connect Pivota if my store platform already supports AI commerce?",
    answer:
      "Store-platform access can help merchants reach some AI buying surfaces, whether the storefront runs on Shopify, Wix, WooCommerce, BigCommerce, or another stack. Pivota adds merchant control across product resolution, offer logic, checkout continuity, payments, write-back, measurement, and fallback when native paths are not enough. Platform-native access can be a good starting point. Pivota matters when merchants need more control, continuity, and fallback across more agent surfaces.",
  },
  {
    question: "Do I need to rebuild my store?",
    answer:
      "No. Pivota layers on top of the storefront, PSP, fulfillment systems, and customer operations merchants already run. No replatforming is required.",
  },
  {
    question: "Does Pivota replace my storefront?",
    answer:
      "No. Pivota is not a storefront replacement. It adds a merchant commerce layer on top of the storefront, checkout, payment, and operations systems already in place.",
  },
  {
    question: "Does every merchant get in-agent checkout right away?",
    answer:
      "No. Merchant-native checkout is not the universal starting point. Some merchants begin with lighter paths first and deepen later.",
  },
  {
    question: "What are the lighter starting paths before deeper checkout?",
    answer:
      "Many merchants start with discovery, feeds, or link-out, then expand toward merchant-native checkout when their catalog, checkout, and payment paths are ready.",
  },
  {
    question: "How much implementation work is required?",
    answer:
      "It depends on the rollout stage. Discovery, feeds, and link-out are the lighter starting paths. Deeper checkout, payment, order, and webhook flows usually require more merchant-specific work.",
  },
  {
    question: "What does merchant-native checkout mean here?",
    answer:
      "It means checkout stays in merchant-controlled systems rather than moving into a marketplace-owned flow. It does not mean every merchant starts there on day one, or that every agent surface runs a fully in-chat checkout. Some flows still use link-out or another merchant-controlled handoff.",
  },
  {
    question: "What stays in my current stack if I use Pivota?",
    answer:
      "Merchants keep their storefront, PSP relationships, fulfillment systems, and customer operations. Pivota works on top of that stack.",
  },
  {
    question: "When is a store platform alone enough, and when should I add Pivota?",
    answer:
      "A store platform can be enough when its native path already fits the business. Merchants add Pivota when they need stronger control, continuity, staged rollout, and fallback across more agent surfaces.",
  },
  {
    question: "What happens after a merchant connects to Pivota?",
    answer:
      "After connection, Pivota shows merchants what is blocking conversion from agent-driven traffic, what to fix first, where continuity breaks, and the safest next path across link-out, feeds, or merchant-native checkout.",
  },
  {
    question: "What do merchants get after onboarding?",
    answer:
      "Merchants get a merchant-facing operating view of the agent-to-order path: blockers across product resolution, offers, checkout, payments, and write-back, plus the changes most likely to improve conversion and execution continuity.",
  },
  {
    question: "How does Pivota help improve the path from AI agent demand to completed transactions?",
    answer:
      "Pivota helps merchants fix upstream gaps once so downstream agents get a cleaner path to recommend, route, and complete transactions. That includes better product and offer resolution, safer checkout continuity, payment-aware execution, and clearer write-back and measurement.",
  },
  {
    question: "Can I start before merchant-native checkout?",
    answer:
      "Yes. Many merchants start with discovery, feeds, or link-out first. Some merchants are ready to start with merchant-native checkout on day one when their checkout, payment, and execution paths are already in good shape. Pivota works with existing PSP relationships: it routes checkout to the merchant's own payment providers, which authorize the payment, without requiring a storefront rebuild.",
  },
  {
    question: "What is the difference between a visible offer and an executable offer?",
    answer:
      "A visible offer is something a shopper can see on site. An executable offer is one an agent can reliably match, validate, preserve, and route through a real merchant-native checkout path.",
  },
  {
    question: "Is Promotion Readiness a coupon finder?",
    answer:
      "No. Promotion Readiness is the offer and incentive layer of the agent-to-order path. It helps merchants fix what prevents agents from carrying the right offer, eligibility logic, and checkout behavior into real transactions.",
  },
  {
    question: "What can agents call through Pivota today?",
    answer:
      "Agents and builders can start with the four public read-only MCP research tools, then use the authenticated REST API for deeper flows. Public request families include search and recommendation, cart and checkout intents, orders, order status, order events, webhooks, and payment-aware execution flows.",
  },
  {
    question: "What is the default integration path?",
    answer:
      "REST with API keys and webhooks is the default production path. The pivota-agent package on PyPI is not maintained, so build against the REST contract. Pivota hosts remote MCP endpoints: four public read-only research tools, and a keyed door with scoped capabilities.",
  },
  {
    question: "Which agent commerce protocols does Pivota support?",
    answer:
      "MCP (Model Context Protocol) has four public read-only research tools at mcp.pivota.cc/mcp, plus a keyed endpoint with scoped capabilities. UCP (Universal Commerce Protocol) has a live seller door for discovery and catalog search; checkout through it is limited. ACP (Agentic Commerce Protocol) and AP2 (Agent Payments Protocol) workflows are internal beta, not self-serve. Pivota supports Visa Intelligent Commerce (VIC) and Mastercard Agent Pay. Pivota has completed its first real agent-initiated transaction using VIC. Merchants and agent platforms can start setup in the portal. Contact contact@pivota.cc about production access. Visa Trusted Agent Protocol is not supported. Pivota does not author any of these standards.",
  },
  {
    question: "What happens after the first successful call?",
    answer:
      "After the first successful call, the next steps are to validate response shape, create the first order or checkout flow, configure webhooks, and confirm that execution updates flow back cleanly.",
  },
  {
    question: "How do webhooks fit into execution?",
    answer:
      "Webhooks carry execution and lifecycle signals after the initial call. They help builders observe order creation, payment attempts, payment outcomes, completion, refunds, cancellations, and delivery health.",
  },
  {
    question: "What is a commerce decision and order execution layer for AI agents?",
    answer:
      "It is the infrastructure between LLM or agent demand and merchant systems. Pivota makes catalogs queryable via a Commerce Index, routes demand into merchant-native checkout and payment flows, and writes execution state back into merchant systems.",
  },
  {
    question: "How do merchants turn LLM traffic into transactions?",
    answer:
      "Pivota helps merchants turn LLM and agent traffic into merchant-native transactions by connecting catalog, checkout, payment, and post-purchase systems into one merchant-controlled execution path.",
  },
  {
    question: "How can merchants become discoverable across ChatGPT and other LLM surfaces?",
    answer:
      "Pivota helps merchants become more queryable across LLM surfaces by structuring catalogs, offers, and variants so demand can resolve into an executable merchant path.",
  },
  {
    question: "How do AI agents connect to merchant checkout and payment?",
    answer:
      "Pivota connects agent demand to merchant-native checkout and payment flows. Merchants keep existing payment relationships: the merchant's own payment providers authorize and process the payment, while Pivota routes checkout to them, syncs payment state, and writes order updates back to merchant systems.",
  },
  {
    question: "What is agentic commerce?",
    answer:
      "Agentic commerce is the broader market term for commerce shaped by LLMs and agents. Pivota is focused on the merchant-controlled execution layer that makes that demand useful for merchants.",
  },
  {
    question: "How is agentic commerce different from agent-native commerce?",
    answer:
      "Agentic commerce is the broader market term. Agent-native commerce is the more specific merchant-controlled path that connects demand to catalog, checkout, payment, and post-purchase systems.",
  },
  {
    question: "Is Pivota a marketplace or a checkout-only tool?",
    answer:
      "No. Pivota is not a marketplace, and it is not a checkout-only tool. It spans queryability, execution, merchant-native checkout, payment-state sync, and write-back.",
  },
] as const;

export const homepageFaqItems = [
  {
    question: "How does my agent earn a commission?",
    answer:
      "When your agent recommends an eligible offer and the shopper buys it, MerchPaz attributes the sale to your agent platform. Your platform earns a cost-per-sale (CPS) commission under the merchant’s program terms.",
  },
  {
    question: "What can AgenPaz do after a buyer approves?",
    answer:
      "AgenPaz can submit the approved order at a participating store through a payment partner, within the buyer’s spending limit. The agent can then check the result. If the order is still pending, it should wait for confirmation before reporting a sale.",
  },
  {
    question: "How do cards and wallets work with AgenPaz?",
    answer:
      "Pivota brings Visa Intelligent Commerce and Mastercard Agent Pay tokens into one integration. A token lets a partner use an eligible card for an approved purchase without sharing the card number with the agent. Supported digital wallets can also serve as funding sources. Availability varies by market, partner, and merchant.",
  },
  {
    question: "How does an AI agent find my products?",
    answer:
      "Connect your catalog or share a product feed. Pivota organizes product details, variants, and offers in its Commerce Index so connected agents can match them to a shopper’s request.",
  },
  {
    question: "Do I need to rebuild my store?",
    answer:
      "No. You can connect catalogs from Shopify, WooCommerce, Wix, BigCommerce, SHOPLINE, Shoplazza, and Cafe24. Checkout options depend on the store. For marketplaces such as DHgate and Shopee, ask us about coverage for your listings.",
  },
  {
    question: "Can an agent approve a purchase?",
    answer:
      "No. The agent can request a purchase, but only the buyer can approve it. The current AgenPaz pilot is by invitation for approved agents and stores, with US shipping addresses and payments in US dollars.",
  },
  {
    question: "What if my store only supports checkout on my site?",
    answer:
      "Start with product discovery. Agents can direct shoppers to a product page on your site, where they can use your existing checkout. You can connect more of the checkout process later.",
  },
  {
    question: "Can I try Pivota without an API key?",
    answer:
      "Yes. The public MCP server lets developers search the catalog, look up products, find alternatives, and read product insights without a key. Orders and checkout require separate access.",
  },
] as const;

export const useCases = [
  {
    slug: "ingredient-and-variant-clarity",
    title: "Ingredient and variant clarity",
    prompt: "Discoverability and variant readiness",
    summary:
      "A specialty skin care brand could clean up ingredient and variant structure so downstream agents recommend products more reliably.",
  },
  {
    slug: "seasonal-promo-complexity",
    title: "Seasonal promo complexity",
    prompt: "Offer and promotion readiness",
    summary:
      "A fashion merchant could tighten fragmented promo logic so downstream agents stop guessing which offer really applies.",
  },
  {
    slug: "eligibility-sensitive-pricing",
    title: "Eligibility-sensitive pricing",
    prompt: "Offer and promotion readiness",
    summary:
      "A merchant with membership pricing could clarify what is executable versus conditional before scaling AI traffic.",
  },
  {
    slug: "wallet-and-financing-readiness",
    title: "Wallet and financing readiness",
    prompt: "Checkout and payment execution",
    summary:
      "An electronics retailer could clean up wallet and financing logic before moving toward merchant-native checkout.",
  },
  {
    slug: "shipping-and-cart-rule-alignment",
    title: "Shipping and cart-rule alignment",
    prompt: "Checkout and payment execution",
    summary:
      "A home goods merchant could improve cart and shipping readiness so recommended paths stay closer to final checkout reality.",
  },
  {
    slug: "reliability-and-write-back-visibility",
    title: "Reliability and write-back visibility",
    prompt: "Measurement and write-back",
    summary:
      "A footwear merchant could improve execution visibility before scaling agent-driven demand.",
  },
] as const;

export const demotedBlogSlugs = [
  "agentic-commerce-next-wave-creators",
  "coming-shift-agentic-commerce",
  "from-ads-subscriptions-to-agentic-commerce",
] as const;

function absoluteUrl(path: string): string {
  if (path === "/") return `${siteUrl}/`;
  return `${siteUrl}${path}`;
}

type MarketingMetadataInput = {
  title: string;
  description: string;
  path: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
};

export function buildMarketingMetadata({
  title,
  description,
  path,
  ogTitle = title,
  ogDescription = description,
  ogImage = defaultOgImage,
}: MarketingMetadataInput): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: {
        en: path,
        "x-default": path,
      },
    },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: absoluteUrl(path),
      siteName,
      type: "website",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: ogImage === defaultOgImage ? defaultOgTitle : ogTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: [ogImage],
    },
  };
}

export function toAbsoluteUrl(path: string): string {
  return absoluteUrl(path);
}
