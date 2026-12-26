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

function BrandAssets() {
  const logos = [
    {
      name: "Pivota wordmark",
      detail: "PNG · 2048 × 655",
      light: "/pivota-brand/wordmarks/wordmark-ink-2048.png",
      dark: "/pivota-brand/wordmarks/wordmark-white-2048.png",
    },
    {
      name: "MerchPaz logo",
      detail: "SVG",
      light: "/merchpaz/merchpaz-lockup-light.svg",
      dark: "/merchpaz/merchpaz-lockup-dark.svg",
    },
    {
      name: "AgenPaz logo",
      detail: "SVG",
      light: "/agenpaz/agenpaz-lockup-light.svg",
      dark: "/agenpaz/agenpaz-lockup-dark.svg",
    },
  ];
  const artwork = [
    { name: "App icon", file: "/pivota-brand/icons/icon-gradient-1024.png", preview: "/pivota-brand/icons/icon-gradient-128.png", size: "1024 × 1024" },
    { name: "Pivota mark", file: "/pivota-brand/icons/mark-white-1024.png", size: "1024 × 1024", dark: true },
    { name: "Company artwork", file: defaultOgImage, size: "1200 × 630" },
  ];

  return (
    <div>
      <h3 className="text-2xl font-semibold tracking-tight">Brand assets</h3>
      <ul className="mt-2 divide-y divide-black/10">
        {logos.map((logo) => (
          <li key={logo.name} className="grid grid-cols-2 items-center gap-3 py-4 sm:grid-cols-[1.15fr_1fr_1fr]">
            <div className="col-span-2 flex flex-wrap items-baseline justify-between gap-x-2 sm:col-span-1 sm:block">
              <p className="font-medium">{logo.name}</p>
              <p className="text-[13px] text-zinc-600 sm:mt-1">{logo.detail}</p>
            </div>
            {(["light", "dark"] as const).map((theme) => (
              <a
                key={theme}
                download
                href={logo[theme]}
                aria-label={`Download ${logo.name} for ${theme} backgrounds`}
                className="group text-[13px] font-medium text-zinc-600 hover:text-primary"
              >
                <span className={`grid h-16 place-items-center rounded-lg px-3 group-hover:ring-1 group-hover:ring-primary ${theme === "dark" ? "bg-[#211f37]" : "bg-white"}`}>
                  <Image unoptimized src={logo[theme]} width={140} height={44} alt="" className="h-11 w-full object-contain" />
                </span>
                <span className="mt-1.5 flex items-center justify-between">
                  On {theme} <Download size={15} aria-hidden />
                </span>
              </a>
            ))}
          </li>
        ))}
      </ul>
      <ul className="grid grid-cols-2 gap-3 border-t border-black/10 pt-5 sm:grid-cols-3">
        {artwork.map(({ name, file, preview, size, dark }) => (
          <li key={file} className="last:col-span-2 sm:last:col-span-1">
            <a
              download
              href={file}
              className={`group text-sm font-medium hover:text-primary ${file === defaultOgImage ? "grid grid-cols-2 items-center gap-3 sm:block" : "block"}`}
            >
              <span className={`grid h-20 place-items-center rounded-lg px-2 group-hover:ring-1 group-hover:ring-primary ${dark ? "bg-[#211f37]" : "bg-white"}`}>
                <Image unoptimized src={preview ?? file} width={128} height={64} alt="" className="h-16 w-full object-contain" />
              </span>
              <span className="mt-2 block">
                <span className="flex items-center justify-between gap-1">
                  <span className="sr-only">Download </span>{name} <Download size={15} className="shrink-0" aria-hidden />
                </span>
                <span className="mt-1 block text-xs font-normal text-zinc-600">PNG · {size}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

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
              <BrandAssets />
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
                <Link href={routePaths.developersMerchPaz + "#cps"} className={textLink}>Commission eligibility</Link>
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
