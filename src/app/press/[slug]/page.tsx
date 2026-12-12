import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import { buildMarketingMetadata, routePaths, siteUrl } from "@/lib/marketing";
import { pressArticlePath, pressArticles, pressEmail } from "@/lib/press";
import { buildBreadcrumbJsonLd } from "@/lib/schema";

type ArticlePageProps = { params: Promise<{ slug: string }> };

const linkClass = "text-foreground underline underline-offset-4 hover:decoration-primary";

export const dynamicParams = false;

export function generateStaticParams() {
  return pressArticles.map(({ slug }) => ({ slug }));
}

async function getArticle({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = pressArticles.find((item) => item.slug === slug);
  if (!article) notFound();
  return article;
}

export async function generateMetadata(props: ArticlePageProps): Promise<Metadata> {
  const article = await getArticle(props);
  const metadata = buildMarketingMetadata({
    title: `${article.title} | Pivota`,
    description: article.summary,
    path: pressArticlePath(article.slug),
    ogTitle: article.title,
    ogImage: article.image,
  });

  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      publishedTime: article.dateIso,
      section: article.category,
      images: [{ url: article.image, width: 1200, height: 675, alt: article.headline }],
    },
  };
}

export default async function PressArticlePage(props: ArticlePageProps) {
  const article = await getArticle(props);
  const path = pressArticlePath(article.slug);
  const url = `${siteUrl}${path}`;
  const organization = { "@id": `${siteUrl}/#organization` };
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "@id": `${url}#article`,
    url,
    mainEntityOfPage: url,
    headline: article.title,
    image: `${siteUrl}${article.image}`,
    description: article.summary,
    inLanguage: "en",
    datePublished: article.dateIso,
    dateModified: article.modifiedIso,
    articleSection: article.category,
    author: organization,
    publisher: organization,
    citation: {
      "@type": "NewsArticle",
      url: article.url,
      publisher: { "@type": "Organization", name: article.publisher },
    },
  };

  const breadcrumbs = [
    { name: "Home", path: routePaths.home },
    { name: "Press", path: routePaths.press },
    { name: article.breadcrumbLabel, path },
  ];
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(breadcrumbs);

  return (
    <div className="portal-page min-h-screen">
      <Header />
      <JsonLd id="press-article-jsonld" data={articleJsonLd} />
      <JsonLd id="press-breadcrumb-jsonld" data={breadcrumbJsonLd} />

      <main id="main-content" className="portal-width py-10 sm:py-14">
        <Link className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline" href={routePaths.press}>
          <ArrowLeft size={16} aria-hidden /> All news
        </Link>
        <article>
          <header className="grid items-center gap-8 border-b border-border py-10 lg:grid-cols-[1.12fr_1fr] lg:gap-14 lg:pb-14">
            <div className="space-y-5">
              <p className="text-sm font-medium text-primary">
                <time dateTime={article.dateIso}>{article.dateLabel}</time> · {article.category}
              </p>
              <h1 className="text-balance text-[clamp(2.05rem,3.55vw,3.25rem)] font-semibold leading-[1.08] tracking-[-0.045em]">
                {article.title}
              </h1>
              <p className="max-w-3xl text-lg leading-8 text-zinc-600">{article.summary}</p>
            </div>
            <Image src={article.image} priority unoptimized width={1200} height={675} alt="" className="w-full rounded-2xl" />
          </header>
          <div className="grid gap-12 py-12 lg:grid-cols-[2fr_1fr] lg:gap-24 lg:py-16">
            <div className="max-w-3xl space-y-10">
              {article.sections.map((section) => (
                <section key={section.heading} className="space-y-4">
                  <h2 className="text-2xl font-semibold tracking-tight">{section.heading}</h2>
                  {section.roles && (
                    <dl className="divide-y divide-border border-y border-border">
                      {section.roles.map(({ party, role }) => (
                        <div key={party} className="grid gap-1 py-4 leading-7 sm:grid-cols-[10rem_1fr]">
                          <dt className="font-medium">{party}</dt><dd className="text-zinc-600">{role}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph} className="text-lg leading-8 text-zinc-600">{paragraph}</p>
                  ))}
                </section>
              ))}
              {article.sources.map((source) => (
                <a key={source.href} href={source.href} className="inline-flex items-center gap-2 font-semibold text-primary hover:underline">
                  {source.label} <ArrowUpRight size={16} aria-hidden />
                </a>
              ))}
            </div>
            <aside className="space-y-6 text-[15px]">
              <h2 className="text-xl font-semibold tracking-tight">More about Pivota</h2>
              <ul className="space-y-4">
                <li><Link href={routePaths.about} className={linkClass}>About Pivota</Link></li>
                {article.relatedLinks.map((link) => (
                  <li key={link.href}><Link href={link.href} className={linkClass}>{link.label}</Link></li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-x-5 gap-y-3 border-t border-border pt-5 font-medium text-primary">
                <Link href={`${routePaths.press}#media-kit`} className="hover:underline">Media kit</Link>
                <a href={`mailto:${pressEmail}`} className="hover:underline">Contact press</a>
              </div>
            </aside>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}
