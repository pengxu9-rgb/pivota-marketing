import MerchantGuide from "@/components/MerchantGuide";
import { buildMarketingMetadata, routePaths } from "@/lib/marketing";

const guide = {
  path: routePaths.pivotaImplementationEffort,
  title: "What does it take to connect Pivota?",
  description:
    "Start with a product feed and links to your store. Automated checkout takes additional work to connect payments, verify order details, and send updates back to your systems.",
};

export const metadata = buildMarketingMetadata({ ...guide, title: "Connecting your store to Pivota | Pivota" });

export default function PivotaImplementationEffortPage() {
  return (
    <MerchantGuide
      {...guide}
      id="implementation-effort"
      topic="Implementation planning"
      primary={{ label: "Check my store", href: routePaths.aiReadiness }}
      secondary={{ label: "Talk to us", href: "/#contact" }}
      example={{
        title: "A retailer sells both individual mugs and gift sets.",
        rows: [
          ["Catalog team", "Give sets and single mugs separate IDs"],
          ["Store team", "Test the gift set discount at checkout"],
          ["Engineering", "Confirm the order includes the full set"],
        ],
      }}
      sections={[
        {
          heading: "For product discovery",
          body:
            "Check whether you can export each variant with its own identifier, price, availability, and link. If your feed already includes those fields, your team can start testing how MerchPaz matches products to shopping requests.",
        },
        {
          heading: "For discounts and bundles",
          body:
            "List the rules behind subscription prices, bundle discounts, and member offers. Try different quantities and combinations in your store. A custom pricing system may require engineering help to share the right price with an agent.",
        },
        {
          heading: "For automated checkout",
          body:
            "Work with your payment and engineering teams to test AgenPaz orders. Check what happens when payment succeeds, fails, or stays pending. Verify that your store receives the right order. The agent polls get_order for an AgenPaz purchase in both sandbox and production.",
        },
      ]}
      faqs={[
        {
          question: "Can I start without engineering help?",
          answer:
            "Often, yes. A team that can connect a supported store or export a catalog can begin with product discovery. Custom feeds and checkout connections may need a developer.",
        },
        {
          question: "What usually takes the most time?",
          answer:
            "Look first at rules that differ between the product page and checkout, such as customer-specific pricing, shipping restrictions, or payments that require extra verification.",
        },
        {
          question: "Can I add checkout later?",
          answer:
            "Yes. Agents can link buyers to your product pages while your team tests automated checkout. AI agents can place live orders once they pass Pivota’s go-live checks.",
        },
      ]}
      related={[
        { label: "Merchant onboarding", href: routePaths.merchantOnboarding },
        { label: "Before checkout integration", href: routePaths.startBeforeMerchantNativeCheckout },
      ]}
    />
  );
}
