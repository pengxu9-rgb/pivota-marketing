import MerchantGuide from "@/components/MerchantGuide";
import { merchantSignupPath, buildMarketingMetadata, routePaths } from "@/lib/marketing";

const guide = {
  path: routePaths.whatIsAgenticCommerce,
  title: "What is agentic commerce?",
  description:
    "In agentic commerce, an AI agent takes on shopping tasks for a buyer. It can find products, compare offers, and, with the buyer’s approval, place an order.",
};

export const metadata = buildMarketingMetadata({ ...guide, title: `${guide.title} | Pivota` });

export default function WhatIsAgenticCommercePage() {
  return (
    <MerchantGuide
      {...guide}
      id="what-is-agentic-commerce"
      topic="Agentic commerce"
      primary={{ label: "Explore the platform", href: routePaths.merchantGateway }}
      secondary={{ label: "Connect my store", href: merchantSignupPath }}
      example={{
        title: "“Find a lunch bag under $25 with a bottle pocket.”",
        rows: [
          ["Must have", "Room for lunch and a water bottle"],
          ["Offer A", "$16 · out of stock"],
          ["Offer B", "$21 · available in black"],
        ],
      }}
      sections={[
        {
          heading: "How an agent makes a recommendation",
          body:
            "The agent checks the shopper’s requirements against the details stores share. MerchPaz connects products, variants, and offers across stores. That lets the agent explain why the available bag is a better choice even though it costs more.",
        },
        {
          heading: "How a recommendation becomes an order",
          body:
            "The shopper can follow a link to your store. At participating stores, they can also review the item, shipping details, and spending limit through AgenPaz. Once the shopper approves, AgenPaz automates checkout and reports the result.",
        },
        {
          heading: "Who gets paid",
          body:
            "Your store remains the seller. Your payment providers process the charge, and your team ships the bag. If the recommendation qualifies under your cost-per-sale (CPS) program, MerchPaz attributes the sale to the agent platform so it can earn a commission.",
        },
      ]}
      related={[
        { label: "What is agent-native commerce?", href: routePaths.whatIsAgentNativeCommerce },
        { label: "How Pivota works", href: routePaths.howPivotaWorks },
        { label: "FAQ", href: routePaths.faq },
      ]}
    />
  );
}
