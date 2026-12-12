import MerchantGuide from "@/components/MerchantGuide";
import { buildMarketingMetadata, routePaths } from "@/lib/marketing";

const guide = {
  path: routePaths.doINeedToRebuildMyStore,
  title: "Do I need to rebuild my store to use Pivota?",
  description:
    "No. Connect the catalog you already manage and let AI agents recommend your products. You keep your storefront, payment providers, and fulfillment systems.",
};

export const metadata = buildMarketingMetadata({ ...guide, title: `${guide.title} | Pivota` });

export default function DoINeedToRebuildMyStorePage() {
  return (
    <MerchantGuide
      {...guide}
      id="rebuild-store"
      topic="Keeping your store"
      primary={{ label: "Check my store", href: routePaths.aiReadiness }}
      secondary={{ label: "Merchant onboarding", href: routePaths.merchantOnboarding }}
      example={{
        title: "A bicycle shop adds AI shopping to its existing site.",
        rows: [
          ["Store", "Manages bike sizes and stock"],
          ["Agent", "Finds an available 54 cm frame"],
          ["Shopper", "Follows a link to the shop to buy it"],
        ],
      }}
      sections={[
        {
          heading: "Keep your storefront and product pages",
          body:
            "Share a product feed or connect your store. MerchPaz lets agents compare the sizes, prices, and promotions you publish. Agents can send shoppers directly to the right product page.",
        },
        {
          heading: "Decide how much to automate",
          body:
            "You can keep checkout on your website. To accept orders through AgenPaz, work with Pivota to test buyer approval, payment, and order updates for your store before enabling live transactions.",
        },
        {
          heading: "Use your existing order process",
          body:
            "Your store remains responsible for the sale. Your team handles shipping, customer questions, exchanges, and refunds through its usual systems.",
        },
      ]}
      faqs={[
        {
          question: "Can I keep Shopify or Wix?",
          answer:
            "Yes. Pivota also supports catalog connections for WooCommerce, BigCommerce, SHOPLINE, Shoplazza, and Cafe24.",
        },
        {
          question: "Will I need to edit my product listings?",
          answer:
            "You may need to clarify which price, inventory count, or discount applies to each variant. A product feed that already distinguishes these details is a useful starting point.",
        },
        {
          question: "Can I keep my payment provider?",
          answer:
            "Yes. For automated checkout, confirm which payment methods your provider supports for your store and market.",
        },
      ]}
      related={[
        { label: "FAQ", href: routePaths.faq },
        { label: "Pivota with Shopify and other platforms", href: routePaths.pivotaVsShopify },
        { label: "Merchant-native checkout", href: routePaths.merchantNativeCheckout },
      ]}
    />
  );
}
