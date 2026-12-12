import MerchantGuide from "@/components/MerchantGuide";
import { merchantSignupPath, buildMarketingMetadata, routePaths } from "@/lib/marketing";

const guide = {
  path: routePaths.whatIsAgentNativeCommerce,
  title: "What is agent-native commerce?",
  description:
    "Agent-native commerce lets an AI agent use structured product and order information to act on a shopper’s request. Your store controls the available offers and checkout options.",
};

export const metadata = buildMarketingMetadata({ ...guide, title: `${guide.title} | Pivota` });

export default function WhatIsAgentNativeCommercePage() {
  return (
    <MerchantGuide
      {...guide}
      id="what-is-agent-native-commerce"
      topic="Agent-native commerce"
      primary={{ label: "Explore the platform", href: routePaths.merchantGateway }}
      secondary={{ label: "Connect my store", href: merchantSignupPath }}
      example={{
        title: "“Order the same coffee again, but make it decaf.”",
        rows: [
          ["Product", "House blend · whole beans"],
          ["Variant", "Decaf · 12 oz"],
          ["Purchase", "Requires the buyer’s approval"],
        ],
      }}
      sections={[
        {
          heading: "What makes a store usable by agents?",
          body:
            "An agent needs to distinguish decaf from regular coffee, check whether the right bag is in stock, and find its current price. MerchPaz connects these details to a specific merchant offer so the agent can recommend the right item.",
        },
        {
          heading: "How does the agent know an order went through?",
          body:
            "After the buyer approves a supported purchase, AgenPaz submits the order through a payment partner. The agent can check the order status and wait for confirmation before telling the buyer the store has accepted the order.",
        },
        {
          heading: "How does this relate to agentic commerce?",
          body:
            "Agentic commerce covers the shopping tasks a buyer delegates to AI. We use “agent-native” to describe how an agent can perform those tasks directly through a catalog, checkout, and order system. A store can start by sharing its catalog and keeping checkout on its site.",
        },
      ]}
      related={[
        { label: "What is agentic commerce?", href: routePaths.whatIsAgenticCommerce },
        { label: "How Pivota works", href: routePaths.howPivotaWorks },
        { label: "Agent integration", href: routePaths.agentIntegration },
      ]}
    />
  );
}
