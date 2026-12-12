import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import { buildMarketingMetadata, routePaths, valueProposition } from "@/lib/marketing";
import { founder, pressAnnouncements, pressArticlePath, pressEmail } from "@/lib/press";
import { buildBreadcrumbJsonLd } from "@/lib/schema";
import styles from "../home.module.css";

export const metadata = buildMarketingMetadata({
  title: `About Pivota | ${valueProposition}`,
  description:
    "Learn how MerchPaz helps AI agents choose merchant offers and how AgenPaz automates checkout for purchases the buyer approves.",
  path: routePaths.about,
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: routePaths.home },
  { name: "About", path: routePaths.about },
]);

const stories = [
  {
    title: "What can I buy?",
    href: "/#merchpaz",
    link: "Explore MerchPaz",
    text: "An agent can use MerchPaz to compare the same shade across stores, check which offers are in stock and recommend a seller. When a recommendation leads to a qualifying sale, the agent platform earns a commission.",
  },
  {
    title: "Who decides what I spend?",
    href: "/#agenpaz",
    link: "Explore AgenPaz",
    text: "You do. With AgenPaz, you review the item, seller, delivery details and spending limit for each order. Once you approve, a payment partner helps complete checkout. The store ships your order and handles returns.",
  },
];

export default function AboutPage() {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <JsonLd id="about-breadcrumb-jsonld" data={breadcrumbJsonLd} />
      <main id="main-content" className="portal-width">
        <section className="grid items-center gap-10 py-14 lg:grid-cols-[1.08fr_1fr] lg:gap-16 lg:py-24">
          <div>
            <p className={styles.eyebrow}>About Pivota</p>
            <h1 className="portal-title">{valueProposition}</h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-600">
              When you ask an AI agent to buy your favorite lipstick, it needs to find
              your exact shade, check the price and get your approval. We build the tools
              that let it do all three and place the order for you.
            </p>
            <div className={styles.actions}>
              <Link href={routePaths.howPivotaWorks} className={styles.primary}>How it works <ArrowRight aria-hidden /></Link>
              <Link href={routePaths.press}>Newsroom</Link>
            </div>
          </div>
          <Image src="/press/beauty.webp" width={1200} height={675} unoptimized priority alt="" className="aspect-[1.55] w-full rounded-2xl object-cover" />
        </section>
        <div className="grid gap-10 border-y border-border py-14 md:grid-cols-2 lg:gap-24 lg:py-20">
          {stories.map(({ title, text, link, href }) => (
            <section key={href} className="flex flex-col items-start">
              <h2 className="text-3xl font-semibold tracking-[-0.04em]">{title}</h2>
              <p className="mb-6 mt-4 leading-7 text-zinc-600">{text}</p>
              <Link href={href} className="mt-auto inline-flex items-center gap-2 font-medium text-primary hover:underline">
                {link}<ArrowRight size={16} aria-hidden />
              </Link>
            </section>
          ))}
        </div>
        <section className="grid gap-10 py-14 lg:grid-cols-[1fr_1.35fr] lg:py-20">
          <div>
            <h2 className="portal-heading">Company news</h2>
            <p className="mt-5 text-zinc-600">{founder.name} · {founder.jobTitle}</p>
            <div className="mt-6 flex flex-wrap gap-6 font-medium text-primary">
              <Link href="/press#media-kit" className="hover:underline">Media kit</Link>
              <a href={`mailto:${pressEmail}`} className="hover:underline">{pressEmail}</a>
            </div>
          </div>
          <ul className="divide-y divide-border">
            {pressAnnouncements.map((item) => (
              <li key={item.id}>
                <Link href={item.slug ? pressArticlePath(item.slug) : item.caseStudyPath ?? item.url}
                  className="block py-5 text-xl font-medium leading-snug tracking-tight hover:text-primary">
                  <time dateTime={item.dateIso} className="mb-2 block text-sm font-normal text-zinc-600">{item.dateLabel}</time>
                  {item.headline}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </div>
  );
}
