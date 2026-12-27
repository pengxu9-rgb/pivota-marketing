import MerchantGuide from "@/components/MerchantGuide";
import { aiReadinessSignupPath, buildMarketingMetadata, routePaths } from "@/lib/marketing";
import { appendSearchParamRecordToPath, type SearchParamRecord } from "@/lib/merchant-signup";

const guide = {
  path: routePaths.merchantOnboarding,
  title: "Connect your store to AI shopping agents.",
  description:
    "Keep your Shopify checkout while AI shopping agents discover your products. Connect your catalog, check a size and price, and send shoppers to the right variant.",
};

export const metadata = buildMarketingMetadata({ ...guide, title: "Merchant onboarding for AI shopping agents | Pivota" });

export default async function MerchantOnboardingPage({
  searchParams,
}: {
  searchParams?: Promise<SearchParamRecord>;
}) {
  const onboardingHref = appendSearchParamRecordToPath(aiReadinessSignupPath, await searchParams);

  return (
    <MerchantGuide
      {...guide}
      id="merchant-onboarding"
      topic="Merchant onboarding"
      primary={{ label: "Connect my store", href: onboardingHref }}
      secondary={{ label: "Talk to us", href: "/#contact" }}
      example={{
        title: "A buyer wants the 50 mL serum.",
        rows: [
          ["Before", "The 50 mL offer opens the 30 mL bottle at $24."],
          ["Fix", "Give each size its own price and variant link in Shopify. Sync the catalog again."],
          ["After", "The 50 mL offer opens /products/serum?variant=501 at $36."],
          ["Check both", "The 30 mL link still selects variant 301 at $24."],
        ],
      }}
      sections={[
        {
          heading: "Can I keep my Shopify checkout?",
          body:
            "Yes. Connect your catalog in the merchant portal so MerchPaz can match products to offers. Shoppers follow links to your product pages and check out with you. You can also connect WooCommerce, Wix or BigCommerce, or ask us about a feed.",
        },
        {
          heading: "How do I connect Shopify?",
          body:
            "Sign in to the merchant portal as a store administrator. Start a check, choose “Connect your store” and select Shopify. Follow the setup guide for your myshopify.com domain. Enter credentials only in the signed-in portal. In Settings → Manage store connections, choose “Sync products” if needed.",
        },
        {
          heading: "What does a successful sync prove?",
          body:
            "It confirms Pivota imported catalog data. Check the latest sync time and product count, then open each size’s link as a shopper. Compare the selected variant, price, currency and stock with your store. Sync alone cannot guarantee a recommendation or enable automated checkout.",
        },
        {
          heading: "Choose where buyers check out",
          body:
            "Start with links to your product pages or prepare your store for AgenPaz. For automated orders, complete business verification and payment setup, choose your checkout options, and test how your systems receive payment and order updates.",
        },
        {
          heading: "How do I test automated checkout?",
          body:
            "Check that your store receives the approved item, quantity, and total. Check payment and order updates in your store. Agents poll get_order for AgenPaz orders. Live purchases require go-live checks, a verified buyer and an eligible store.",
        },
      ]}
      related={[
        { label: "Verify a Shopify variant", href: "https://merchant.pivota.cc/agents#shopify-variants" },
        { label: "Promotion readiness", href: routePaths.promotionReadiness },
        { label: "Merchant-native checkout", href: routePaths.merchantNativeCheckout },
        { label: "Use cases", href: routePaths.useCases },
        { label: "Agent integration", href: routePaths.agentIntegration },
      ]}
    />
  );
}
