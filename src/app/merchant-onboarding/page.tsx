import MerchantGuide from "@/components/MerchantGuide";
import { aiReadinessSignupPath, buildMarketingMetadata, routePaths } from "@/lib/marketing";
import { appendSearchParamRecordToPath, type SearchParamRecord } from "@/lib/merchant-signup";

const guide = {
  path: routePaths.merchantOnboarding,
  title: "Connect your store to AI shopping agents.",
  description:
    "Set up your merchant account, connect a catalog, and see which offers agents can recommend. You can start with links to your store and add automated checkout later.",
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
        title: "A refill and a starter kit share one price.",
        rows: [
          ["Catalog", "Both variants show the same price"],
          ["Actual prices", "$18 for the refill, $32 for the kit"],
          ["First fix", "Give each variant its own price and link"],
        ],
      }}
      sections={[
        {
          heading: "Connect your catalog",
          body:
            "Sign up through the self-service portal and choose your sales channel. Connect your store or share a feed so MerchPaz can match each product to the right variant, price, and availability.",
        },
        {
          heading: "Review what needs attention",
          body:
            "Check the findings for your store. If an offer applies only to a bundle, for instance, make its conditions clear so an agent can compare the bundle with other eligible offers. Review payment incentives and shipping rules at checkout, too.",
        },
        {
          heading: "Choose where buyers check out",
          body:
            "Start with links to your product pages or prepare your store for AgenPaz. For automated orders, complete business verification and payment setup, choose your checkout options, and test how your systems receive payment and order updates.",
        },
        {
          heading: "Test an order before going live",
          body:
            "Check that your store receives the approved item, quantity, and total. Confirm that payment and order updates reach your team through the API or webhooks. AI agents can place live orders once they pass Pivota’s go-live checks.",
        },
      ]}
      related={[
        { label: "Promotion readiness", href: routePaths.promotionReadiness },
        { label: "Merchant-native checkout", href: routePaths.merchantNativeCheckout },
        { label: "Use cases", href: routePaths.useCases },
        { label: "Agent integration", href: routePaths.agentIntegration },
      ]}
    />
  );
}
