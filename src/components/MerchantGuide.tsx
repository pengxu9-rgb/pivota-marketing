import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import PageChrome from "@/components/PageChrome";
import { routePaths } from "@/lib/marketing";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/schema";

type GuideLink = { label: string; href: string };

type MerchantGuideProps = {
  id: string;
  topic: string;
  path: string;
  title: string;
  description: string;
  primary: GuideLink;
  secondary: GuideLink;
  example: {
    title: string;
    rows: [label: string, value: string][];
  };
  sections: { heading: string; body: string }[];
  faqs?: { question: string; answer: string }[];
  related: GuideLink[];
};

export default function MerchantGuide({
  id,
  topic,
  path,
  title,
  description,
  primary,
  secondary,
  example,
  sections,
  faqs,
  related,
}: MerchantGuideProps) {
  const crumbs = [
    { name: "Home", path: routePaths.home },
    { name: "Merchants", path: routePaths.merchants },
    { name: topic, path },
  ];

  return (
    <div className="portal-page min-h-screen">
      <Header />
      <JsonLd id={`${id}-breadcrumb-jsonld`} data={buildBreadcrumbJsonLd(crumbs)} />
      {faqs && <JsonLd id={`${id}-faq-jsonld`} data={buildFaqJsonLd(faqs)} />}

      <main id="main-content" className="portal-width py-8 lg:pb-20">
        <PageChrome items={crumbs.map((crumb) => ({
          label: crumb.name,
          href: crumb.path === path ? undefined : crumb.path,
        }))} />

        <section className="grid items-center gap-9 py-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16 lg:py-20">
          <div>
            <h1 className="text-balance text-[clamp(2.1rem,4.65vw,4rem)] font-semibold leading-[1.06] tracking-[-0.05em]">
              {title}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-600">{description}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 font-medium">
              <Link
                href={primary.href}
                className="inline-flex items-center gap-3 rounded-[10px] bg-[var(--pv-primary)] px-5 py-3 text-white hover:bg-[var(--pv-primary-800)]"
              >
                {primary.label} <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link href={secondary.href} className="hover:text-[var(--pv-primary)] hover:underline">
                {secondary.label}
              </Link>
            </div>
          </div>

          <aside className="rounded-3xl bg-[var(--pv-primary-50)] p-6 sm:p-9">
            <p className="text-sm font-semibold text-[var(--pv-primary)]">Example</p>
            <h2 className="mt-3 text-balance text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
              {example.title}
            </h2>
            <dl className="mt-6 divide-y divide-black/10 border-t border-black/10 text-[15px] leading-6">
              {example.rows.map(([label, value]) => (
                <div key={label} className="grid gap-1 py-3 last:pb-0 sm:grid-cols-[1fr_2fr] sm:gap-4">
                  <dt className="text-zinc-600">{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </section>

        {sections.map(({ heading, body }) => (
          <section
            key={heading}
            className="grid gap-4 border-t border-black/10 py-8 md:grid-cols-[2fr_3fr] md:gap-10 lg:py-12"
          >
            <h2 className="max-w-md text-balance text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">
              {heading}
            </h2>
            <p className="max-w-2xl leading-7 text-zinc-600 lg:text-lg lg:leading-8">{body}</p>
          </section>
        ))}

        {faqs && (
          <section className="grid gap-6 border-t border-black/10 py-12 md:grid-cols-[2fr_3fr] md:gap-10 lg:py-16">
            <h2 className="text-3xl font-semibold tracking-[-0.04em]">Common questions</h2>
            <div className="divide-y divide-black/10">
              {faqs.map(({ question, answer }) => (
                <details key={question} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-medium tracking-tight hover:text-[var(--pv-primary)] group-first:pt-1 [&::-webkit-details-marker]:hidden">
                    {question}
                    <Plus className="size-5 shrink-0 group-open:rotate-45" aria-hidden />
                  </summary>
                  <p className="pb-5 pr-5 leading-7 text-zinc-600">{answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <nav aria-label="Related resources" className="flex flex-wrap gap-x-8 gap-y-4 border-t border-black/10 pt-8">
          {related.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className="inline-flex items-center gap-2 font-medium text-[var(--pv-primary)] hover:underline"
            >
              {label} <ArrowRight className="size-4 shrink-0" aria-hidden />
            </Link>
          ))}
        </nav>
      </main>

      <Footer />
    </div>
  );
}
