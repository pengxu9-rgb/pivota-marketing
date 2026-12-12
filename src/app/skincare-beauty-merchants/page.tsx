import MerchantGuide from "@/components/MerchantGuide";
import { buildMarketingMetadata, routePaths } from "@/lib/marketing";

const guide = {
  path: routePaths.skincareBeautyMerchants,
  title: "Help AI agents find the right shade, size, or refill.",
  description:
    "MerchPaz connects the way people ask for skincare and beauty products to your catalog. Agents can compare ingredients, shades, formats, and prices across available offers.",
};

export const metadata = buildMarketingMetadata({ ...guide, title: "AI shopping for skincare and beauty merchants | Pivota" });

export default function SkincareBeautyMerchantsPage() {
  return (
    <MerchantGuide
      {...guide}
      id="skincare-beauty"
      topic="Skincare and beauty"
      primary={{ label: "Check my store", href: routePaths.aiReadiness }}
      secondary={{ label: "Merchant onboarding", href: routePaths.merchantOnboarding }}
      example={{
        title: "“I want the same satin lipstick in a refill.”",
        rows: [
          ["Shade", "Rosewood · 04"],
          ["Full lipstick", "$32 · includes case"],
          ["Refill", "$20 · fits the original case"],
        ],
      }}
      sections={[
        {
          heading: "Describe a product in the shopper’s words",
          body:
            "A shopper may ask for a fragrance-free travel cleanser under $25. Include the formulation details, product type, size, and price in your catalog so the agent can check each requirement against the listing.",
        },
        {
          heading: "Keep shades and formats distinct",
          body:
            "Link each shade to its finish, size, and availability. If a refill fits only certain cases, include the compatible models. An agent can then tell whether a shopper needs the full product or a replacement insert.",
        },
        {
          heading: "Show what a kit actually contains",
          body:
            "List the products and quantities in a routine, sampler, or gift set. A cleanser and moisturizer may be pictured together but sold separately. Give a purchasable kit its own identifier and price.",
        },
        {
          heading: "Make repeat purchases clear",
          body:
            "Label subscription terms, delivery intervals, and first-order discounts. Agents can link buyers to your store for enrollment. For eligible one-time orders, AgenPaz automates checkout after the buyer approves the item and spending limit.",
        },
      ]}
      faqs={[
        {
          question: "Can I keep my current beauty storefront?",
          answer:
            "Yes. Connect your catalog or share a feed. You keep your product pages, checkout, and fulfillment operations.",
        },
        {
          question: "Can shoppers search by ingredient or routine?",
          answer:
            "Yes. Supply ingredient lists and explain the role of each item in a routine. A shopper looking for a niacinamide serum under $40 can then compare matching options by size and price.",
        },
        {
          question: "How should I handle samples and bundles?",
          answer:
            "Specify the size of every sample, the contents of each bundle, and any eligibility rules. Distinguish a gift with purchase from an item sold on its own.",
        },
        {
          question: "Do I need automated checkout for every product?",
          answer:
            "No. You can begin with links to product pages, especially for subscriptions or customizable kits. Automated order support depends on the store and payment partner.",
        },
        {
          question: "Does Pivota work outside beauty?",
          answer:
            "Yes. Agents can use the same product and offer information for decisions such as choosing a shoe size or comparing accessory bundles.",
        },
      ]}
      related={[
        { label: "Keeping your store", href: routePaths.doINeedToRebuildMyStore },
        { label: "Product discovery", href: routePaths.makeProductsDiscoverable },
        { label: "Before checkout integration", href: routePaths.startBeforeMerchantNativeCheckout },
        { label: "Implementation effort", href: routePaths.pivotaImplementationEffort },
        { label: "Merchant-native checkout", href: routePaths.merchantNativeCheckout },
        { label: "Use cases", href: routePaths.useCases },
        { label: "FAQ", href: routePaths.faq },
        { label: "Talk to us", href: "/#contact" },
      ]}
    />
  );
}
