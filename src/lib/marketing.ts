import type { Metadata } from "next";

export const siteName = "Pivota";
export const siteUrl = "https://pivota.cc";
export const headlineLines = ["Making the web", "shoppable for", "AI agents."] as const;
export const valueProposition = headlineLines.join(" ");
export const merchantSignupPath = "https://merchant.pivota.cc/signup?source=marketing";
export const developerSignupPath = "https://developer.pivota.cc/signup";
export const developerSandboxPath = "https://developer.pivota.cc/sandbox";
export const developerGoLivePath = "https://developer.pivota.cc/go-live";
export const developerGuidePath = "https://developer.pivota.cc/llms.txt";
export const developerRestPath = "https://developer.pivota.cc/reference/rest";
export const developerWebhooksPath = "https://developer.pivota.cc/reference/webhooks";
export const developerEventsJsonPath = "https://developer.pivota.cc/reference/webhooks.json";
export const developerOpenApiPath = "https://developer.pivota.cc/developers/openapi.json";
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
  agents: "/agents",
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
  developers: "/developers",
  developersMerchPaz: "/developers/merchpaz",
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
  "Turn a merchant product link into a buyer-approved order with AgenPaz. Compare sellers, prices and availability for the same item with MerchPaz.";
export const defaultOgTitle = homepageTitle;
export const defaultOgDescription = homepageMetaDescription;
export const defaultOgImage = "/og-shoppable-web.png";

export const aiReadinessTitle = "Can AI agents shop at your store? | Pivota";
export const aiReadinessMetaDescription =
  "Check your store URL for agent checkout support. Connect your store for a free review of product variants, promotions, payment options, and order updates.";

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
  { label: "Agent and partner guide", href: routePaths.agents },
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
      { label: "MerchPaz offers", href: routePaths.developersMerchPaz },
      { label: "AgenPaz checkout", href: routePaths.developersFirstCall + "#checkout" },
      { label: "Verify Pivota", href: routePaths.developersVerify },
      { label: "UCP Insights", href: "/ucp/insights" },
      { label: "Decisions & execution", href: "/decisions-and-execution" },
    ],
  },
  { title: "Resources", links: resourceNavItems },
] as const;

export const shoppingJourney =
  "MerchPaz helps your agent find the exact item a buyer wants and compare offers across stores. With the buyer’s approval, AgenPaz handles checkout and tracks the order.";

export const commissionEligibility =
  "MerchPaz attributes qualifying sales to the partner who brought the buyer. This includes eligible AgenPaz orders that start with your own product URL. During early access, confirm that your written agreement and an active merchant program cover the seller, market and route. Pivota must verify the sale and your attribution separately from order confirmation.";

export const coreAnswerBlock = [
  "Pivota makes the web shoppable for AI agents.",
  shoppingJourney,
  "Merchants keep their storefront, payment providers, and fulfillment systems.",
] as const;

export const comparisonRows = [
  {
    label: "Product discovery",
    pivota: "MerchPaz matches a request to specific variants, prices, stock and promotions across stores.",
    alternative: "A store search usually compares items in one merchant’s catalog.",
  },
  {
    label: "Recommendations",
    pivota: "MerchPaz attributes eligible sales to the referring agent platform for a cost-per-sale commission.",
    alternative: "A product link can direct traffic to a store. Sales attribution requires a separate arrangement.",
  },
  {
    label: "Checkout",
    pivota: "With AgenPaz, the buyer reviews and approves the order. A payment partner helps place it within the approved limit.",
    alternative: "With a checkout link, the buyer opens the merchant’s site and completes the purchase there.",
  },
] as const;

export const merchantFaqItems = [
  {
    question: "What happens when I connect my store?",
    answer: "Pivota checks how agents read your product variants, prices, discounts and availability. You can see which details need attention before you share product links or enable checkout.",
  },
  {
    question: "What does merchant-native checkout mean?",
    answer: "Your store keeps its checkout rules, payment providers, fulfillment and returns. You remain the merchant of record. Pivota routes the purchase through your systems and reports order and payment updates to the agent.",
  },
  {
    question: "How much work does setup take?",
    answer: "Start by connecting your catalog or sharing a product feed and checking the links to your store. Automated orders also require merchant verification, payment setup and tests for order and payment updates.",
  },
  {
    question: "When is a store’s built-in AI integration enough?",
    answer: "If the agents you want to reach already have accurate offers and a checkout path you can track, your existing integration may cover your needs. Pivota can help you reach additional agents or handle product matching, promotions and approved orders across channels.",
  },
  {
    question: "Can an agent apply every discount on my site?",
    answer: "Your store decides which variants, shoppers and carts qualify. For example, a discount shown on a product page may only apply to one size. Promotion readiness checks help you identify those conditions before an agent recommends a price.",
  },
  {
    question: "Does connecting my catalog guarantee a listing in ChatGPT or another AI app?",
    answer: "No. Each AI app decides which tools to use and what to recommend. Sharing accurate offers helps agents that use Pivota find and compare your products.",
  },
] as const;

export const developerFaqItems = [
  {
    question: "We already use Stripe. Where does Pivota fit?",
    answer: "Keep Stripe for your existing checkout. Pilot Pivota when your app recommends another merchant’s product. AgenPaz checks that link, coordinates buyer approval and tracks merchant confirmation. If the item sells out, MerchPaz helps compare offers for the exact variant across stores. Check payment support for each seller and market.",
  },
  {
    question: "Can my app earn commission on purchases from its own product links?",
    answer: "Yes. An eligible AgenPaz purchase can qualify under your written agreement and an active merchant program for the seller, market and route. Pivota verifies the sale and who referred the buyer. Order confirmation alone does not establish commission credit.",
  },
  {
    question: "Can I keep my existing affiliate setup?",
    answer: "Yes. Choose the route before checkout. For a third-party network, use its approved outbound link and follow its rules. Standard AgenPaz checkout removes external tracking. Pivota assesses its own commission separately. For a Pivota referral to store checkout, pass the returned affiliate_url unchanged. Resolve overlapping claims with Pivota and count each qualifying sale once.",
  },
  {
    question: "What if the best offer pays no commission?",
    answer: "Recommend it. Compare the exact variant, delivered cost, stock, timing and payment compatibility against the buyer’s request. Disclose any applicable commission alongside the offer. Keep compensation out of ranking and payment selection.",
  },
  {
    question: "Does one integration mean every payment method works?",
    answer: "Support depends on the seller, buyer, market and payment provider. A wallet can require the buyer’s own approval. Confirm support for the specific route before offering it.",
  },
  {
    question: "How do I test checkout with AgenPaz?",
    answer: "Register your agent, open Sandbox and save the test key. Choose a verified test item, register a test buyer issuer and follow the buyer approval links. This simulates a purchase without charging a card or creating a merchant order. Live purchases open on their own once your agent passes the go-live checks.",
  },
  {
    question: "Which protocols can I use?",
    answer: "MCP offers four public read-only tools and an authenticated endpoint with additional permissions. UCP supports catalog discovery and search. UCP checkout requires a verified buyer and an eligible store. ACP and AP2 remain in internal beta.",
  },
  {
    question: "Which card network programs does Pivota support?",
    answer: "Pivota supports Visa Intelligent Commerce and Mastercard Agent Pay. Pivota has completed a live agent-initiated transaction with Visa Intelligent Commerce. Visa Trusted Agent Protocol is separate and remains unsupported.",
  },
  {
    question: "How do I know when a purchase succeeds?",
    answer: "For an AgenPaz purchase, poll get_order with the order ID from start_purchase. Only completed confirms placement. While the order is open, keep checking the same ID to avoid a duplicate charge. A checkout link by itself confirms neither payment nor order placement.",
  },
  {
    question: "What can I track with webhooks?",
    answer: "AgenPaz purchases send no webhooks in production or sandbox. Other supported integrations can subscribe to signed events for order creation, payments, refunds and cancellations. Check the events available to your account and verify each signature.",
  },
  {
    question: "Is there a supported Python SDK?",
    answer: "Use the published API reference for supported REST integrations and native MCP for AgenPaz purchases. The pivota-agent package on PyPI is unmaintained and points to a retired host.",
  },
] as const;

export const homepageFaqItems = [
  {
    question: "Can I start with a product link from my own catalog?",
    answer: "Yes. Send AgenPaz the merchant’s product page to check the exact item, even if it’s outside Pivota’s catalog. If the seller runs out or delivery is too slow, MerchPaz can help your agent find the same item at another store.",
  },
  {
    question: "Does Pivota hold or fund a shopper’s payment?",
    answer: "No. Pivota does not hold shopper funds or finance purchases. Payments are handled by the merchant and its payment partners for the supported route, and the merchant remains the seller.",
  },
  {
    question: "How does my agent earn a commission?",
    answer: commissionEligibility +
      " For a referral to store checkout, pass the Pivota link unchanged. Returns or cancellations can reverse credit. Sandbox orders earn nothing.",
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
      "No. Connect Shopify, WooCommerce, Wix or BigCommerce in the merchant portal and keep your existing checkout. Ask us about other catalogs and marketplace listings.",
  },
  {
    question: "Can an agent approve a purchase?",
    answer:
      "No. The agent can request a purchase, but only the buyer can approve it. The buyer sees the full total before approving. AgenPaz buys in the US, Canada, Hong Kong, and Japan, in each market’s own currency.",
  },
  {
    question: "What if my store only supports checkout on my site?",
    answer:
      "Start with product discovery. Agents can direct shoppers to a product page on your site, where they can use your existing checkout. You can connect more of the checkout process later.",
  },
  {
    question: "Can I try Pivota without an API key?",
    answer:
      "Yes. The public MCP server lets developers search the catalog, look up products, find alternatives and read product insights without a key. Comparing sellers with get_offers needs an authorized key. AgenPaz orders require an agent key and a verified buyer.",
  },
] as const;

export const useCases = [
  {
    slug: "ingredient-and-variant-clarity",
    title: "Product variants",
    prompt: "Do they sell this cleanser in a fragrance-free travel size?",
    summary:
      "A skincare store can list ingredients and sizes for each variant. MerchPaz helps an agent match the exact formula and bottle size to an in-stock offer.",
    link: "Skincare and beauty stores",
    href: routePaths.skincareBeautyMerchants,
  },
  {
    slug: "seasonal-promo-complexity",
    title: "Seasonal promotions",
    prompt: "Does the extra 20% off apply to the jacket in blue?",
    summary:
      "A fashion retailer can specify the colors and sizes included in a sale. The agent can then compare the discounted blue jacket with offers from other stores.",
    link: "Promotion readiness",
    href: routePaths.promotionReadiness,
  },
  {
    slug: "eligibility-sensitive-pricing",
    title: "Member pricing",
    prompt: "What would I pay without a membership?",
    summary:
      "A beauty brand can publish the regular price alongside a members-only offer. The agent can recommend the public price and explain who qualifies for the discount.",
    link: "Make offers discoverable",
    href: routePaths.makeProductsDiscoverable,
  },
  {
    slug: "wallet-and-financing-readiness",
    title: "Payment options",
    prompt: "Can I pay for these earbuds with my digital wallet?",
    summary:
      "An electronics store can tell agents which payment methods it accepts. Where the market, store, and payment partner support it, the buyer can use an eligible wallet to fund an approved order.",
    link: "Card and wallet support",
    href: routePaths.developersProtocols,
  },
  {
    slug: "shipping-and-cart-rule-alignment",
    title: "Shipping costs",
    prompt: "Can I get both mugs for $25, including delivery?",
    summary:
      "A home goods store can share its shipping thresholds so the agent can compare totals. At a participating store, the buyer can review the maximum charge in AgenPaz before approving checkout.",
    link: "How checkout works",
    href: routePaths.howPivotaWorks,
  },
  {
    slug: "reliability-and-write-back-visibility",
    title: "Order confirmation",
    prompt: "Did my sneaker order go through?",
    summary:
      "An agent can check the store’s order status and report a pending purchase while it waits for confirmation. MerchPaz attributes qualifying sales to the referring agent platform for commission.",
    link: "Order updates and webhooks",
    href: routePaths.developersAuthWebhooks,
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
