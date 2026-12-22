import MerchantGuide from "@/components/MerchantGuide";
import { merchantSignupPath, buildMarketingMetadata, routePaths } from "@/lib/marketing";

const guide = {
  path: routePaths.merchantNativeCheckout,
  title: "Let an agent order through your checkout.",
  description:
    "With merchant-native checkout, your store handles the sale. AgenPaz submits the order through a payment partner after the buyer approves the purchase and spending limit.",
};

export const metadata = buildMarketingMetadata({ ...guide, title: "Merchant-native checkout with AgenPaz | Pivota" });

export default function MerchantNativeCheckoutPage() {
  return (
    <MerchantGuide
      {...guide}
      id="merchant-native-checkout"
      topic="Merchant-native checkout"
      primary={{ label: "Connect my store", href: merchantSignupPath }}
      secondary={{ label: "Talk to us", href: "/#contact" }}
      example={{
        title: "A buyer approves up to $28 for a pair of shoes.",
        rows: [
          ["Item", "Size 9 running shoes · $22"],
          ["Shipping and tax", "$4.50"],
          ["Final charge", "$26.50"],
        ],
      }}
      sections={[
        {
          heading: "Confirm the exact offer",
          body:
            "MerchPaz helps the agent compare offers for the requested size and color. Before checkout, the buyer reviews the merchant, the items, the shipping details, and the maximum amount they agree to pay.",
        },
        {
          heading: "Pay within the approved limit",
          body:
            "AgenPaz automates checkout for supported purchases. Your payment providers process the payment. If the total exceeds the approved limit, the purchase cannot proceed under that approval.",
        },
        {
          heading: "Offer cards and supported wallets",
          body:
            "Pivota brings together agentic payment tokens from Visa Intelligent Commerce and Mastercard Agent Pay. Digital wallets can also fund purchases where supported. Availability depends on the merchant, payment partner, and market.",
        },
        {
          heading: "Keep the order in your store",
          body:
            "Pivota sends payment and order updates back to connected systems. The agent can check for confirmation before reporting success. You remain the merchant of record and handle fulfillment, returns, and support. Pivota does not hold customer funds.",
        },
      ]}
      faqs={[
        {
          question: "Is automated checkout available to every store?",
          answer:
            "No. AgenPaz checks the item each time an agent asks to buy it, and some stores and items are not supported. Live purchases cover the US, Canada, Hong Kong, and Japan. Each item is priced in that market’s currency and ships inside that country. The buyer sees the full total before approving.",
        },
        {
          question: "Does the entire purchase take place in chat?",
          answer:
            "The buyer may need to review the order on a separate approval page. A store can also start with product links so shoppers complete checkout directly on its site.",
        },
      ]}
      related={[
        { label: "Payment support", href: routePaths.developersProtocols },
        { label: "Agent integration", href: routePaths.agentIntegration },
        { label: "Auth and webhooks", href: routePaths.developersAuthWebhooks },
        { label: "Before checkout integration", href: routePaths.startBeforeMerchantNativeCheckout },
        { label: "Implementation effort", href: routePaths.pivotaImplementationEffort },
        { label: "FAQ", href: routePaths.faq },
      ]}
    />
  );
}
