import MerchantGuide from "@/components/MerchantGuide";
import { buildMarketingMetadata, routePaths } from "@/lib/marketing";

const guide = {
  path: routePaths.makeProductsDiscoverable,
  title: "How can AI agents find my products?",
  description:
    "Connect a catalog or share a product feed. MerchPaz uses variant details, availability, and prices to match what a shopper asks for with an offer from your store.",
};

export const metadata = buildMarketingMetadata({ ...guide, title: `${guide.title} | Pivota` });

export default function MakeProductsDiscoverableToAiShoppingAgentsPage() {
  return (
    <MerchantGuide
      {...guide}
      id="discoverable-products"
      topic="Product discovery"
      primary={{ label: "Check my store", href: routePaths.aiReadiness }}
      secondary={{ label: "Talk to us", href: "/#contact" }}
      example={{
        title: "“Find me a blue water bottle under $30.”",
        rows: [
          ["Catalog", "Insulated bottle · two sizes"],
          ["18 oz blue", "$24 · in stock"],
          ["32 oz blue", "$34 · over budget"],
        ],
      }}
      sections={[
        {
          heading: "Use the details a shopper would ask for",
          body:
            "Include the product type, materials, dimensions, and relevant features. A shopper asking for a leakproof bottle may never mention your model name. Describe features accurately so agents can check the request against the catalog.",
        },
        {
          heading: "Give every variant a clear identity",
          body:
            "Provide a stable identifier, price, stock status, and product link for each size or color. Distinguish a single item from a multipack and make sure the link opens the version the agent recommends.",
        },
        {
          heading: "Make offer conditions explicit",
          body:
            "Mark prices that require a subscription, a coupon, or a minimum quantity. Try a few realistic shopping requests, then follow the links to check that the recommended items still meet the shopper’s budget.",
        },
      ]}
      faqs={[
        {
          question: "How does this differ from search engine optimization?",
          answer:
            "Search engines help people find a page. A shopping agent also needs to identify which variant is available at the advertised price and where the shopper can buy it.",
        },
        {
          question: "Do I need to rebuild my store?",
          answer:
            "You can share your existing catalog and keep your storefront. If some variants lack distinct prices or links, start by filling those gaps.",
        },
        {
          question: "Does catalog access enable checkout in chat?",
          answer:
            "Checkout access is separate. Agents can link shoppers to your store while you decide whether to add buyer-approved checkout through AgenPaz.",
        },
        {
          question: "Which products benefit from detailed variant data?",
          answer:
            "Any product that comes in multiple versions can benefit. Common examples include apparel sizes, cosmetic shades, refill packs, and bundles.",
        },
      ]}
      related={[
        { label: "Use cases", href: routePaths.useCases },
        { label: "FAQ", href: routePaths.faq },
        { label: "Skincare and beauty", href: routePaths.skincareBeautyMerchants },
      ]}
    />
  );
}
