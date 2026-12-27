import EvidencePage from "@/components/EvidencePage";
import { buildMarketingMetadata, developerRestPath, developerWebhooksPath, developerOpenApiPath, routePaths } from "@/lib/marketing";

const title = "From offer selection to order confirmation";
const summary =
  "Use MerchPaz to compare offers for the exact item a buyer wants. Where AgenPaz checkout is available, the buyer approves the purchase before the agent places the order.";

export const metadata = buildMarketingMetadata({
  title: `${title} | Pivota`,
  description: summary,
  path: "/decisions-and-execution",
});

const sections = [
  {
    title: "Choose an eligible offer",
    body: "MerchPaz connects each product and variant to the stores selling it. Compare prices, availability and promotions for the buyer’s market. If the buyer asks for a specific shade, confirm the variant ID before quoting a price. Ask for the missing detail if the shade is unclear.",
  },
  {
    title: "Confirm how the buyer can pay",
    body: "Check the merchant’s supported checkout routes and revalidate promotions for this cart. Split a multi-seller cart into separate checkouts. For a storefront checkout, send the buyer to the store to finish. For an eligible AgenPaz purchase, show the merchant, items, shipping details and spending limit. After the buyer approves, a payment partner places the order.",
  },
  {
    title: "Report what the merchant confirms",
    body: "Track the offer, buyer approval, checkout handoff, order acceptance, payment and fulfillment separately. A link gives the buyer a place to pay. Wait for payment confirmation before showing a paid status, and check fulfillment separately before reporting shipment. Keep timestamps and flag stale or missing information.",
  },
];

const faqs = [
  {
    question: "How does an agent choose a merchant and channel?",
    answer: "Match the exact product, variant and seller, then check the market, currency, offer terms and supported checkout routes. If eligibility is unclear, ask for the missing input or share an available store link. If a listed tool is unavailable, use a documented alternative or explain the limitation.",
  },
  {
    question: "What is acceptance intelligence?",
    answer: "It is the check an agent makes before checkout to see whether the merchant, channel and payment method support a purchase. Actual authorization depends on the payment provider. Pivota’s public tools describe product and merchant capabilities without predicting approval for every merchant.",
  },
  {
    question: "What proves an order succeeded?",
    answer: "A checkout intent, ready_for_payment session or checkout URL leaves payment unconfirmed. For AgenPaz purchases, poll get_order in production and sandbox. Only completed confirms placement. Check payment separately on other routes using the appropriate order read or supported signed events.",
  },
  {
    question: "What should an attribution receipt contain?",
    answer: "To review a sale for a possible MerchPaz cost-per-sale commission, keep the referring agent or channel, product, variant, seller, quote or intent reference, timestamp, consent scope and resulting order reference where available. Attach payment and fulfillment records separately. Confirm program and route coverage in writing. For an AgenPaz order from your own product URL, verify attribution separately from order confirmation. For store referrals, pass the original referral link unchanged. The published API has no universal receipt format. Simulated orders earn no commission.",
  },
  {
    question: "Which capabilities can I test today?",
    answer: "Public MCP tools include search_catalog, get_product, get_alternatives and get_intel. Authenticated tools require scoped access. MCP checkout also needs a verified buyer and a supported merchant. Some MCP order tools remain unavailable. Open Sandbox in the developer portal to generate a test key and register your buyer token issuer. ACP and AP2 are in internal beta.",
  },
  {
    question: "Does buyer authentication create a persistent identity?",
    answer: "No. An API key identifies the application. Buyer authentication applies to a permitted transaction. Persistent commerce identity requires separate explicit opt-in, and each AgenPaz purchase requires the buyer’s approval.",
  },
];

const sources = [
  { title: "Verify Pivota and check current limits", url: routePaths.developersVerify },
  { title: "Public REST reference", url: developerRestPath },
  { title: "Webhook reference", url: developerWebhooksPath },
  { title: "OpenAPI JSON", url: developerOpenApiPath },
  { title: "UCP Insights", url: "/ucp/insights" },
];

export default function DecisionsAndExecutionPage() {
  return (
    <EvidencePage title={title} summary={summary} sections={sections} sources={sources} faqs={faqs} />
  );
}
