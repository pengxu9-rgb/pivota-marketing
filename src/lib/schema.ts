import { siteName, siteUrl } from "@/lib/marketing";

export type BreadcrumbItemInput = {
  name: string;
  path: string;
};

export function buildBreadcrumbJsonLd(items: BreadcrumbItemInput[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.path === "/" ? `${siteUrl}/` : `${siteUrl}${item.path}`,
    })),
  } as const;
}

export function buildFaqJsonLd(
  items: readonly {
    question: string;
    answer: string;
  }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  } as const;
}

export function buildSoftwareApplicationJsonLd(input: {
  name: string;
  description: string;
  path: string;
  featureList: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: input.name,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Web",
    description: input.description,
    url: input.path === "/" ? `${siteUrl}/` : `${siteUrl}${input.path}`,
    featureList: input.featureList,
    publisher: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: siteName,
      url: siteUrl,
    },
  } as const;
}

export function buildServiceJsonLd(input: {
  name: string;
  path: string;
  serviceType: string;
  areaServed?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: input.name,
    provider: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: siteName,
      url: siteUrl,
    },
    serviceType: input.serviceType,
    ...(input.areaServed && { areaServed: input.areaServed }),
    audience: {
      "@type": "Audience",
      audienceType: "Merchants and AI agent builders",
    },
    url: input.path === "/" ? `${siteUrl}/` : `${siteUrl}${input.path}`,
  } as const;
}
