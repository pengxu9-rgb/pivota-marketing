import { ArrowDown, ArrowRight, ArrowUpRight, ChevronDown, Download, Mail } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import { buildMarketingMetadata, defaultOgImage, routePaths, siteUrl, valueProposition } from "@/lib/marketing";
import {
  airMindsReapPilot,
  companyDescription,
  founder,
  pressAnnouncements,
  pressArticlePath,
  pressEmail,
  pressIndexModifiedIso,
  pressIndexUpdatedLabel,
  type PressAnnouncement,
} from "@/lib/press";
import { buildBreadcrumbJsonLd } from "@/lib/schema";
import CopyDescription from "./CopyDescription";

export const metadata = buildMarketingMetadata({
  title: "Pivota Newsroom | Press and media kit",
  description:
    "Read Pivota news and partner announcements. Find company facts, a media kit, and press contacts for coverage of MerchPaz, AgenPaz, and AI shopping.",
  path: routePaths.press,
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: routePaths.home },
  { name: "Press", path: routePaths.press },
]);

const pressJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": `${siteUrl}${routePaths.press}#page`,
  name: "Pivota Newsroom",
  url: `${siteUrl}${routePaths.press}`,
  dateModified: pressIndexModifiedIso,
  about: { "@id": `${siteUrl}/#organization` },
  mainEntity: {
    "@type": "ItemList",
    itemListOrder: "https://schema.org/ItemListOrderDescending",
    itemListElement: pressAnnouncements.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "NewsArticle",
        headline: item.title,
        inLanguage: "en",
        datePublished: item.dateIso,
        url: item.slug ? `${siteUrl}${pressArticlePath(item.slug)}` : item.url,
        publisher: item.slug
          ? { "@id": `${siteUrl}/#organization` }
          : { "@type": "Organization", name: item.publisher },
        citation: item.slug ? item.url : undefined,
        mentions: { "@id": `${siteUrl}/#organization` },
        description: item.summary,
        image: item.slug ? `${siteUrl}${item.image}` : undefined,
      },
    })),
  },
};

const textLink = "inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline underline-offset-4";

function Story({ item, featured }: { item: PressAnnouncement; featured: boolean }) {
  const href = item.slug ? pressArticlePath(item.slug) : item.caseStudyPath ?? item.url;
  const otherSources = [...item.sources.slice(1), ...(item.socialPosts ?? [])];
  return (
    <article
      id={item.id}
      className={featured
        ? "grid items-center gap-7 border-b border-border pb-12 md:col-span-2 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:pb-16"
        : "space-y-6"}
    >
      <Link href={href} tabIndex={-1} aria-label={item.headline} className="group block overflow-hidden rounded-2xl">
        <Image
          src={item.image}
          alt=""
          width={1200}
          height={675}
          unoptimized
          priority={featured}
          className={`w-full object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-[1.025] ${featured ? "aspect-video lg:aspect-[1.55]" : "aspect-video"}`}
        />
      </Link>
      <div>
        <p className="flex flex-wrap items-center gap-x-3 text-sm text-zinc-600">
          <span className="font-semibold text-primary">{item.publisher}</span>
          <span aria-hidden>·</span>
          <time dateTime={item.dateIso}>{item.dateLabel}</time>
        </p>
        <h2 className={`mt-4 text-balance font-semibold leading-[1.13] tracking-[-0.045em] ${featured ? "text-[clamp(1.875rem,3vw,2.625rem)]" : "text-[clamp(1.5rem,2.2vw,1.9rem)]"}`}>
          <Link className="hover:text-primary" href={href}>{item.headline}</Link>
        </h2>
        <p className="mt-4 max-w-2xl leading-7 text-zinc-600">
          {item.deck}
        </p>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-4">
          <Link href={href} className={textLink}>
            {item.caseStudyPath ? "Read the case study" : "Read the story"} <ArrowRight size={16} aria-hidden />
          </Link>
          <a href={item.url} className={textLink}>
            {item.publisher} release <ArrowUpRight size={16} aria-hidden />
          </a>
        </div>
        {otherSources.length > 0 && (
          <details className="group mt-5 text-sm">
            <summary className="inline-flex cursor-pointer items-center gap-2 font-medium text-zinc-600 hover:text-primary">
              Pilot quote, sources and translations <ChevronDown size={15} className="group-open:rotate-180" aria-hidden />
            </summary>
            {item.caseStudyPath === airMindsReapPilot.path && (
              <figure className="my-5 border-l-2 border-primary pl-4 leading-6">
                <blockquote>“{airMindsReapPilot.peng.quote}”</blockquote>
                <figcaption className="mt-3 text-zinc-600">
                  {founder.name}, {founder.jobTitle} · {airMindsReapPilot.peng.source}
                </figcaption>
              </figure>
            )}
            <ul className="mt-3 space-y-2">
              {otherSources.map((link) => (
                <li key={link.href}><a className="hover:underline" href={link.href}>{link.label}</a></li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </article>
  );
}

const mediaFiles = [
  { name: "Pivota logo", file: "/press/pivota-logo.png", detail: "PNG · 1280 × 320" },
  { name: "Pivota app icon", file: "/pivota-brand/icons/icon-gradient-1024.png", preview: "/pivota-brand/icons/icon-gradient-128.png", detail: "PNG · 1024 × 1024" },
  { name: "Pivota mark", file: "/pivota-brand/icons/mark-ink-1024.png", detail: "PNG · 1024 × 1024" },
  { name: "Company artwork", file: defaultOgImage, detail: "PNG · 1200 × 630" },
  { name: "AgenPaz logo", file: "/agenpaz/agenpaz-lockup-light.svg", detail: "SVG · Light backgrounds" },
  { name: "AgenPaz logo", file: "/agenpaz/agenpaz-lockup-dark.svg", detail: "SVG · Dark backgrounds", dark: true },
];

export default function PressPage() {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <JsonLd id="press-breadcrumb-jsonld" data={breadcrumbJsonLd} />
      <JsonLd id="press-collection-jsonld" data={pressJsonLd} />
      <main id="main-content">
        <div className="portal-width">
          <header className="flex flex-wrap items-center justify-between gap-6 pb-10 pt-12 sm:pb-14 sm:pt-16">
            <div>
              <h1 className="text-[clamp(3rem,6vw,5rem)] font-semibold leading-[1.08] tracking-[-0.06em]">
                Newsroom<span className="text-primary">.</span>
              </h1>
              <p className="mt-3 text-lg text-zinc-600 sm:text-xl">{valueProposition}</p>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <a href="#media-kit" className="inline-flex items-center gap-2 text-[15px] font-medium hover:text-primary">
                Media kit <ArrowDown size={17} aria-hidden />
              </a>
              <a href={`mailto:${pressEmail}`} className="inline-flex items-center gap-2 rounded-[10px] bg-primary px-4 py-3 text-[15px] font-medium text-white hover:bg-[var(--pv-primary-800)] sm:px-5">
                <Mail size={17} aria-hidden /> Contact press
              </a>
            </div>
          </header>
          <section aria-label="Announcements" className="grid gap-x-12 gap-y-12 pb-16 md:grid-cols-2 lg:gap-y-16 lg:pb-24">
            {pressAnnouncements.map((item, index) => (
              <Story key={item.id} item={item} featured={index === 0} />
            ))}
          </section>
        </div>
        <section id="media-kit" className="bg-[#f6f5ff] py-16 lg:py-20">
          <div className="portal-width">
            <h2 className="portal-heading">Media kit</h2>
            <div className="mt-10 grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
              <div className="space-y-5">
                <h3 className="text-2xl font-semibold tracking-tight">About Pivota</h3>
                <CopyDescription text={companyDescription} />
                <dl className="divide-y divide-black/10 border-y border-black/10 text-[15px]">
                  {[
                    ["Founder and CEO", founder.name],
                    ["Website", <a key="website" className="hover:underline" href={siteUrl}>pivota.cc</a>],
                    ["Press contact", <a key="contact" className="break-all hover:underline" href={`mailto:${pressEmail}`}>{pressEmail}</a>],
                  ].map(([label, value]) => (
                    <div key={String(label)} className="flex flex-wrap justify-between gap-x-5 gap-y-1 py-3.5">
                      <dt className="text-zinc-600">{label}</dt><dd className="font-medium">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div>
                <h3 className="text-2xl font-semibold tracking-tight">Brand assets</h3>
                <ul className="mt-4 divide-y divide-black/10">
                  {mediaFiles.map(({ name, file, preview, detail, dark }) => (
                    <li key={file}>
                      <a download href={file} className="flex items-center gap-4 py-3 hover:text-primary">
                        <span className={`grid h-16 w-20 shrink-0 place-items-center rounded-lg px-1.5 sm:h-20 sm:w-28 ${dark ? "bg-[#211f37]" : "bg-white"}`}>
                          <Image unoptimized src={preview ?? file} width={96} height={60} alt="" className="h-12 w-full object-contain sm:h-14" />
                        </span>
                        <span className="flex-1 font-medium">
                          {name}<span className="mt-1 block text-[13px] font-normal text-zinc-600">{detail}</span>
                        </span>
                        <span className="sr-only">Download</span>
                        <Download size={19} aria-hidden />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-12 grid gap-8 border-t border-black/10 pt-8 md:grid-cols-2 lg:gap-20">
              <div className="space-y-2 text-sm leading-6 text-zinc-600">
                <p>
                  The store remains the merchant of record. Its payment providers handle the funds.
                  Pivota does not hold customer funds.
                </p>
                <p>Updated <time dateTime={pressIndexModifiedIso}>{pressIndexUpdatedLabel}</time>.</p>
              </div>
              <div className="flex flex-wrap content-start items-start gap-x-6 gap-y-3">
                <Link href={routePaths.about} className={textLink}>About Pivota</Link>
                <Link href={routePaths.caseStudies} className={textLink}>Case studies</Link>
                <Link href={routePaths.developersProtocols} className={textLink}>Payment support</Link>
                <Link href={routePaths.developersVerify} className={textLink}>Verify Pivota</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
