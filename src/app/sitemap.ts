import type { MetadataRoute } from "next";
import { posts } from "@/lib/blog";
import { loadMarkdownPosts } from "@/lib/markdown";
import { demotedBlogSlugs, lastUpdatedIso, routePaths, siteUrl } from "@/lib/marketing";
import { airMindsReapPilot, pressArticlePath, pressArticles, pressIndexModifiedIso } from "@/lib/press";

const primaryRoutes = [
  { path: routePaths.agents, changeFrequency: "weekly" as const, priority: 0.85 },
  { path: "/ucp/insights", changeFrequency: "monthly" as const, priority: 0.75 },
  { path: "/decisions-and-execution", changeFrequency: "monthly" as const, priority: 0.75 },
  { path: "/", changeFrequency: "weekly" as const, priority: 1 },
  { path: routePaths.aiReadiness, changeFrequency: "weekly" as const, priority: 0.82 },
  { path: routePaths.promotionReadiness, changeFrequency: "weekly" as const, priority: 0.78 },
  { path: routePaths.merchantOnboarding, changeFrequency: "weekly" as const, priority: 0.78 },
  { path: routePaths.agentIntegration, changeFrequency: "weekly" as const, priority: 0.8 },
  { path: routePaths.skincareBeautyMerchants, changeFrequency: "weekly" as const, priority: 0.77 },
  { path: routePaths.makeProductsDiscoverable, changeFrequency: "weekly" as const, priority: 0.77 },
  { path: routePaths.doINeedToRebuildMyStore, changeFrequency: "weekly" as const, priority: 0.76 },
  { path: routePaths.startBeforeMerchantNativeCheckout, changeFrequency: "weekly" as const, priority: 0.75 },
  { path: routePaths.pivotaImplementationEffort, changeFrequency: "weekly" as const, priority: 0.74 },
  { path: routePaths.pivotaVsShopify, changeFrequency: "weekly" as const, priority: 0.76 },
  { path: routePaths.whatIsAgenticCommerce, changeFrequency: "weekly" as const, priority: 0.8 },
  { path: routePaths.whatIsAgentNativeCommerce, changeFrequency: "weekly" as const, priority: 0.9 },
  { path: routePaths.merchantGateway, changeFrequency: "weekly" as const, priority: 0.95 },
  { path: routePaths.howPivotaWorks, changeFrequency: "weekly" as const, priority: 0.9 },
  { path: routePaths.merchantNativeCheckout, changeFrequency: "weekly" as const, priority: 0.85 },
  { path: routePaths.merchants, changeFrequency: "weekly" as const, priority: 0.78 },
  { path: routePaths.developersMerchPaz, changeFrequency: "weekly" as const, priority: 0.76 },
  { path: routePaths.developersFirstCall, changeFrequency: "weekly" as const, priority: 0.74 },
  { path: routePaths.developersRequestTypes, changeFrequency: "weekly" as const, priority: 0.72 },
  { path: routePaths.developersAuthWebhooks, changeFrequency: "weekly" as const, priority: 0.72 },
  { path: routePaths.developersProtocols, changeFrequency: "weekly" as const, priority: 0.68 },
  { path: routePaths.developersVerify, changeFrequency: "weekly" as const, priority: 0.74 },
  { path: routePaths.faq, changeFrequency: "weekly" as const, priority: 0.8 },
  { path: routePaths.useCases, changeFrequency: "weekly" as const, priority: 0.75 },
  { path: routePaths.about, changeFrequency: "monthly" as const, priority: 0.65 },
  { path: routePaths.press, changeFrequency: "weekly" as const, priority: 0.7 },
  { path: routePaths.caseStudies, changeFrequency: "monthly" as const, priority: 0.7 },
  { path: airMindsReapPilot.path, changeFrequency: "monthly" as const, priority: 0.7 },
  { path: routePaths.blog, changeFrequency: "weekly" as const, priority: 0.65 },
  { path: "/privacy/merchant-app", changeFrequency: "yearly" as const, priority: 0.35 },
  { path: "/help/merchant-app", changeFrequency: "monthly" as const, priority: 0.4 },
  { path: "/help/merchant-app/faq", changeFrequency: "monthly" as const, priority: 0.35 },
  { path: "/help/merchant-app/troubleshooting", changeFrequency: "monthly" as const, priority: 0.35 },
  { path: "/terms", changeFrequency: "yearly" as const, priority: 0.2 },
] as const;

// Date of the last visible text change on each route (class-only changes don't count).
// Use a fixed ISO timestamp for a second update on the same day so the merge
// workflow detects the change. Routes not listed fall back to lastUpdatedIso.
const routeRevisionDates: Readonly<Record<string, string>> = {
  [routePaths.agents]: "2026-12-27T10:28:15Z",
  "/": "2026-12-27T10:28:15Z",
  "/agent-integration": "2026-12-27T10:28:15Z",
  "/developers/merchpaz": "2026-12-27T10:28:15Z",
  "/developers/first-call": "2026-12-27T10:28:15Z",
  "/developers/request-types": "2026-12-27T10:28:15Z",
  "/developers/auth-webhooks": "2026-12-27T10:28:15Z",
  "/developers/protocols": "2026-12-27T10:28:15Z",
  "/developers/verify": "2026-12-27T10:28:15Z",
  "/faq": "2026-12-27T10:28:15Z",
  "/about": "2026-12-27",
  "/merchants": "2026-12-27T10:28:15Z",
  "/merchant-gateway-for-agent-native-commerce": "2026-12-27",
  "/merchant-native-checkout": "2026-12-22",
  "/pivota-vs-shopify": "2026-12-22",
  "/what-is-agentic-commerce": "2026-12-12",
  "/what-is-agent-native-commerce": "2026-12-12",
  "/skincare-beauty-merchants": "2026-12-12",
  "/do-i-need-to-rebuild-my-store": "2026-12-12",
  "/ai-readiness": "2026-12-12",
  "/promotion-readiness": "2026-12-12",
  "/how-pivota-works": "2026-12-27",
  "/merchant-onboarding": "2026-12-27T10:28:15Z",
  "/use-cases": "2026-12-12",
  "/decisions-and-execution": "2026-12-27T10:28:15Z",
  "/make-products-discoverable-to-ai-shopping-agents": "2026-12-12",
  "/pivota-implementation-effort": "2026-12-27T10:28:15Z",
  "/start-before-merchant-native-checkout": "2026-12-22",
  "/blog": "2026-12-27",
  [routePaths.press]: pressIndexModifiedIso,
  "/case-studies": "2026-12-12",
  [airMindsReapPilot.path]: airMindsReapPilot.modifiedIso,
  "/terms": "2026-10-07",
  "/ucp/insights": "2026-12-12",
};

function absoluteUrl(path: string): string {
  if (path === "/") return `${siteUrl}/`;
  return `${siteUrl}${path}`;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteLastModified = new Date(lastUpdatedIso);
  const fsPosts = await loadMarkdownPosts("en").catch(() => []);

  const blogPosts = [...fsPosts, ...posts.filter((post) => post.locale === "en")]
    .filter(
      (post, index, allPosts) =>
        allPosts.findIndex((candidate) => candidate.slug === post.slug) === index,
    )
    .filter(
      (post) => !demotedBlogSlugs.includes(post.slug as (typeof demotedBlogSlugs)[number]),
    );

  return [
    ...primaryRoutes.map((route) => ({
      url: absoluteUrl(route.path),
      lastModified: routeRevisionDates[route.path]
        ? new Date(routeRevisionDates[route.path])
        : siteLastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
      alternates: {
        languages: {
          en: absoluteUrl(route.path),
          "x-default": absoluteUrl(route.path),
        },
      },
    })),
    ...pressArticles.map((article) => ({
      url: absoluteUrl(pressArticlePath(article.slug)),
      lastModified: new Date(article.modifiedIso ?? article.dateIso),
    })),
    ...blogPosts.map((post) => ({
      url: absoluteUrl(`/blog/${post.slug}`),
      lastModified: new Date(post.updated ?? post.date),
      changeFrequency: "monthly" as const,
      priority: 0.6,
      alternates: {
        languages: {
          en: absoluteUrl(`/blog/${post.slug}`),
          "x-default": absoluteUrl(`/blog/${post.slug}`),
        },
      },
    })),
  ];
}
