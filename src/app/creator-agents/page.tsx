import CreatorAgentsContent from "@/components/CreatorAgentsContent";
import { buildMarketingMetadata, routePaths } from "@/lib/marketing";

export const metadata = buildMarketingMetadata({
  title: "Creator Agents | Pivota",
  description:
    "Help followers find the exact product a creator recommends, compare offers, and approve an order. Agent platforms earn commissions on qualifying sales.",
  path: routePaths.creatorAgents,
});

export default function CreatorAgentsPage() {
  return <CreatorAgentsContent />;
}
