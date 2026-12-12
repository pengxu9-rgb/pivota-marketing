import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import PageChrome from "@/components/PageChrome";
import { buildMarketingMetadata, routePaths, siteUrl } from "@/lib/marketing";
import { airMindsReapPilot } from "@/lib/press";
import { buildBreadcrumbJsonLd } from "@/lib/schema";

export const metadata = buildMarketingMetadata({
  title: "Case studies | Pivota",
  description:
    "Explore how Pivota and its partners plan to help AI agents choose an offer and place a buyer-approved order through an existing store.",
  path: routePaths.caseStudies,
});

const caseStudies = [
  {
    path: airMindsReapPilot.path,
    title: airMindsReapPilot.title,
    status: `Announced ${airMindsReapPilot.announcedLabel} · demonstration planned`,
    summary:
      "In this proposed pilot, a Minds agent would use AIR to verify a shopper’s eligibility for an offer. Pivota would help the agent select the product, merchant and checkout route. Reap would issue a payment credential limited to the approved purchase. The store would remain the merchant of record.",
  },
] as const;

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: routePaths.home },
  { name: "Case studies", path: routePaths.caseStudies },
]);

const collectionJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Pivota case studies",
  url: `${siteUrl}${routePaths.caseStudies}`,
  about: { "@id": `${siteUrl}/#organization` },
  mainEntity: {
    "@type": "ItemList",
    itemListElement: caseStudies.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteUrl}${item.path}`,
      name: item.title,
    })),
  },
} as const;

export default function CaseStudiesPage() {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <JsonLd id="case-studies-breadcrumb-jsonld" data={breadcrumbJsonLd} />
      <JsonLd id="case-studies-collection-jsonld" data={collectionJsonLd} />

      <main id="main-content" className="portal-width py-10 lg:py-16">
        <PageChrome items={[{ label: "Home", href: routePaths.home }, { label: "Case studies" }]} />
        <div className="my-10 lg:my-16">
          <h1 className="text-5xl font-semibold tracking-[-0.055em] sm:text-6xl lg:text-7xl">
            Case <span className="text-primary">studies</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
            How Pivota and its partners help an AI agent choose an offer and place
            an order with the buyer’s permission.
          </p>
        </div>
        {caseStudies.map((item) => (
          <article
            key={item.path}
            className="grid gap-6 border-y py-10 lg:grid-cols-[1fr_2.1fr] lg:gap-16 lg:py-14"
          >
            <Image src="/press/identity.webp" width={1200} height={675} priority unoptimized alt="" className="w-full rounded-2xl" />
            <div className="max-w-3xl space-y-5">
              <p className="text-sm font-medium leading-6 text-primary">{item.status}</p>
              <h2 className="text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">
                {item.title}
              </h2>
              <p className="leading-8 text-muted-foreground">{item.summary}</p>
              <Link href={item.path} className="inline-flex items-center gap-2 font-medium text-primary hover:underline">
                Read the case study <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
          </article>
        ))}
        <div className="flex flex-wrap gap-x-8 gap-y-4 py-9 font-medium text-primary">
          <Link href={routePaths.press} className="hover:underline">
            Press and announcements
          </Link>
          <Link href={routePaths.howPivotaWorks} className="hover:underline">
            How MerchPaz and AgenPaz work
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
