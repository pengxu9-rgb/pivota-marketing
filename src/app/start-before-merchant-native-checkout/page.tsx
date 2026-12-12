import MerchantGuide from "@/components/MerchantGuide";
import { buildMarketingMetadata, routePaths } from "@/lib/marketing";

const guide = {
  path: routePaths.startBeforeMerchantNativeCheckout,
  title: "Can I start before connecting checkout?",
  description:
    "Yes. MerchPaz lets AI agents compare your offers and direct shoppers to your product pages. Buyers can use your existing checkout while you prepare for automated orders.",
};

export const metadata = buildMarketingMetadata({ ...guide, title: `${guide.title} | Pivota` });

export default function StartBeforeMerchantNativeCheckoutPage() {
  return (
    <MerchantGuide
      {...guide}
      id="start-before-checkout"
      topic="Starting with discovery"
      primary={{ label: "Check my store", href: routePaths.aiReadiness }}
      secondary={{ label: "Merchant-native checkout", href: routePaths.merchantNativeCheckout }}
      example={{
        title: "A shopper wants a discounted set of towels.",
        rows: [
          ["Request", "Two bath towels in sage green"],
          ["Recommendation", "A matching set with a bundle discount"],
          ["Next step", "The buyer completes checkout on your site"],
        ],
      }}
      sections={[
        {
          heading: "Share the offers agents can recommend",
          body:
            "Start with a few products whose variants, inventory, and pricing are easy to verify. Check how a connected agent handles a request that includes a color, a quantity, and a budget.",
        },
        {
          heading: "Follow the link as a shopper",
          body:
            "Open the recommended product page. Verify that the right variant is selected and the cart reflects any bundle discount. If a discount requires a code, make that condition clear in the offer.",
        },
        {
          heading: "Add automated orders when ready",
          body:
            "Once payment and order updates work reliably, test AgenPaz with Pivota. The buyer reviews and approves each purchase before AgenPaz submits it through a payment partner. Live checkout requires separate activation for participating stores and agents.",
        },
      ]}
      faqs={[
        {
          question: "What can I learn before I connect checkout?",
          answer:
            "You can see which requests match your catalog, spot ambiguous offers, and check whether shoppers land on the right item.",
        },
        {
          question: "Can I start with automated checkout?",
          answer:
            "If your store and payment partner are ready, ask Pivota about testing checkout during onboarding. Access depends on your store, agent, and market.",
        },
        {
          question: "Will every purchase happen inside chat?",
          answer:
            "Buyers may follow a product link or open a separate approval page. Merchant-native checkout means your store retains control of the sale.",
        },
      ]}
      related={[
        { label: "Merchant onboarding", href: routePaths.merchantOnboarding },
        { label: "FAQ", href: routePaths.faq },
      ]}
    />
  );
}
