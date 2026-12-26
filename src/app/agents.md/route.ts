import { readAgentGuide } from "@/lib/markdown";
import { routePaths, toAbsoluteUrl } from "@/lib/marketing";

export const dynamic = "force-static";

export function GET() {
  return new Response(readAgentGuide(), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Link: `<${toAbsoluteUrl(routePaths.agents)}>; rel="canonical"`,
    },
  });
}
