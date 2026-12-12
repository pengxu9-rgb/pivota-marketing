import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import { getPostBySlug } from "@/lib/blog";
import { siteUrl, demotedBlogSlugs } from "@/lib/marketing";

type ParamsPromise = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: ParamsPromise): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug("en", slug);
  if (!post) notFound();
  const isDemoted = demotedBlogSlugs.includes(slug as (typeof demotedBlogSlugs)[number]);
  return {
    title: post.title,
    description: post.description,
    robots: isDemoted ? { index: false, follow: true } : undefined,
    alternates: {
      canonical: `/blog/${post.slug}`,
      languages: { en: `/blog/${post.slug}`, "x-default": `/blog/${post.slug}` },
    },
    openGraph: {
      title: post.title,
      description: post.description,
      images: post.ogImage ? [{ url: post.ogImage, width: 1200, height: 630 }] : undefined,
      type: "article",
    },
  };
}

export default async function BlogPostPage({ params }: ParamsPromise) {
  const { slug } = await params;
  const post = await getPostBySlug("en", slug);
  if (!post) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    author: { "@type": "Organization", name: post.author },
    publisher: { "@id": `${siteUrl}/#organization` },
    image: post.ogImage ? [new URL(post.ogImage, siteUrl).href] : undefined,
  } as const;

  return (
    <main id="main-content" className="portal-width py-10 sm:py-16">
      <JsonLd id="article-jsonld" data={jsonLd} />
      <div className="mx-auto mb-8 max-w-3xl">
        <Link href="/blog" className="font-medium text-primary hover:underline">← All articles</Link>
      </div>
      <article className="prose prose-neutral mx-auto max-w-3xl prose-h1:tracking-[-0.045em] prose-h1:font-semibold prose-h1:text-[clamp(2rem,4vw,3.25rem)] prose-headings:text-foreground prose-p:text-muted-foreground prose-li:text-muted-foreground prose-strong:text-foreground prose-a:text-foreground prose-a:underline prose-a:underline-offset-4 prose-code:rounded prose-code:bg-background/80 prose-code:px-1.5 prose-code:py-0.5 prose-code:text-foreground prose-pre:border prose-pre:border-border/70 prose-pre:bg-background/80 prose-pre:text-foreground">
        <h1>{post.title}</h1>
        <p className="text-sm text-muted-foreground">
          {new Date(post.date).toLocaleDateString()} · {(post.readingMinutes ?? 3)} min read
        </p>
        {post.tags && post.tags.length > 0 && (
          <p className="mt-2 text-xs text-muted-foreground">
            {post.tags.map((t) => (
              <span key={t} className="mr-2 inline-block rounded border border-border/70 bg-background/70 px-2 py-0.5 text-muted-foreground">#{t}</span>
            ))}
          </p>
        )}
        <div className="mt-6" dangerouslySetInnerHTML={{ __html: post.body }} />
      </article>
    </main>
  );
}
