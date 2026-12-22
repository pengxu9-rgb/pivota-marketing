import MerchantGuide from "@/components/MerchantGuide";
import { buildMarketingMetadata, routePaths } from "@/lib/marketing";

const guide = {
  path: routePaths.pivotaVsShopify,
  title: "How does Pivota work with Shopify?",
  description:
    "Keep running your store on Shopify. MerchPaz helps AI agents compare your offers with other stores. At participating stores, AgenPaz can place an order the buyer approves.",
};

export const metadata = buildMarketingMetadata({ ...guide, title: `${guide.title} | Pivota` });

export default function PivotaVsShopifyPage() {
  return (
    <MerchantGuide
      {...guide}
      id="pivota-vs-shopify"
      topic="Pivota and Shopify"
      primary={{ label: "Check my store", href: routePaths.aiReadiness }}
      secondary={{ label: "How Pivota works", href: routePaths.howPivotaWorks }}
      example={{
        title: "A shopper wants a navy jacket in medium.",
        rows: [
          ["Your store", "Tracks inventory for each size and color"],
          ["MerchPaz", "Matches the in-stock jacket to the request"],
          ["AgenPaz", "Submits the order after approval"],
        ],
      }}
      sections={[
        {
          heading: "When your store platform is enough",
          body:
            "If the channels you use already show the right variant, preserve your promotions, and send shoppers to your checkout, you can keep that setup. Your team continues to manage the catalog, inventory, and orders in the store.",
        },
        {
          heading: "When to add Pivota",
          body:
            "Connect Pivota when you want more AI agents to compare your products across stores. MerchPaz links each variant to its price, availability, and eligible offers. Agent platforms can earn a cost-per-sale commission on qualifying orders under your program terms.",
        },
        {
          heading: "Where the buyer checks out",
          body:
            "You can start by sending shoppers to your own product pages. If you enable automated checkout with Pivota, your providers process payment and Pivota sends order updates back to your connected systems. You still fulfill the order and handle returns.",
        },
      ]}
      faqs={[
        {
          question: "Which other store platforms can I connect?",
          answer:
            "Pivota supports catalog connections for WooCommerce, Wix, BigCommerce, SHOPLINE, Shoplazza, and Cafe24 as well as Shopify. Checkout options vary by store.",
        },
        {
          question: "What about DHgate or Shopee?",
          answer:
            "Contact Pivota to check which of your marketplace listings and checkout options are supported.",
        },
        {
          question: "Can I use Pivota with a shopping agent I build?",
          answer:
            "Yes. Your team can use the developer portal to test search and offer comparison, then follow the go-live steps to open live purchases for your agent.",
        },
        {
          question: "Can I connect only my catalog?",
          answer:
            "Yes. Share a product feed and link to your storefront. You can review the recommendations agents make before integrating payments and order updates.",
        },
      ]}
      related={[
        { label: "Explore MerchPaz and AgenPaz", href: routePaths.merchantGateway },
        { label: "Agent integration", href: routePaths.agentIntegration },
        { label: "FAQ", href: routePaths.faq },
        { label: "Talk to us", href: "/#contact" },
      ]}
    />
  );
}
