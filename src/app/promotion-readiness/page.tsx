import MerchantGuide from "@/components/MerchantGuide";
import { buildMarketingMetadata, routePaths } from "@/lib/marketing";

const guide = {
  path: routePaths.promotionReadiness,
  title: "Help agents quote the right price.",
  description:
    "Check your discounts, eligibility rules, and payment incentives during onboarding so agents can tell which promotions will apply when a shopper checks out.",
};

export const metadata = buildMarketingMetadata({ ...guide, title: "Promotion readiness for AI shopping agents | Pivota" });

export default function PromotionReadinessPage() {
  return (
    <MerchantGuide
      {...guide}
      id="promotion-readiness"
      topic="Promotion readiness"
      primary={{ label: "Check my store", href: routePaths.aiReadiness }}
      secondary={{ label: "Merchant onboarding", href: routePaths.merchantOnboarding }}
      example={{
        title: "“Can I get 20% off this $25 bag?”",
        rows: [
          ["Offer", "20% off purchases of $20 or more"],
          ["Condition", "Members only"],
          ["Item price", "$20 for members, $25 for guests"],
        ],
      }}
      sections={[
        {
          heading: "Identify who qualifies",
          body:
            "A banner might show a discount to every visitor. MerchPaz helps agents compare offers using the conditions you provide. Specify whether a sale requires a membership, a first order, or a coupon code.",
        },
        {
          heading: "Check the cart and shipping rules",
          body:
            "Try orders just above and below the minimum spend. Confirm whether the threshold applies before or after discounts, which products count, and where free shipping is available.",
        },
        {
          heading: "Test the payment method",
          body:
            "Some offers require a particular card or wallet. If the buyer chooses another payment method, check the revised total before asking for approval. AgenPaz can only submit an order within the buyer’s approved limit.",
        },
      ]}
      faqs={[
        {
          question: "Does Pivota search the web for coupons?",
          answer:
            "Promotion readiness checks the terms of offers you provide as part of merchant onboarding. You decide which discounts your store accepts.",
        },
        {
          question: "Can a shopper combine offers?",
          answer:
            "Your store’s promotion rules determine which discounts can be combined. Include any exclusions in the offer details and test common combinations at checkout.",
        },
        {
          question: "Do I need to change payment providers?",
          answer:
            "You keep your existing payment providers. Check that the advertised payment method and incentive are available for the buyer’s market.",
        },
      ]}
      related={[
        { label: "Agent integration", href: routePaths.agentIntegration },
        { label: "Use cases", href: routePaths.useCases },
        { label: "How Pivota works", href: routePaths.howPivotaWorks },
        { label: "FAQ", href: routePaths.faq },
        { label: "Talk to us", href: "/#contact" },
      ]}
    />
  );
}
