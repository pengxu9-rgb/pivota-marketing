import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PageChrome from "@/components/PageChrome";
import { getAllPosts } from "@/lib/blog";
import { buildMarketingMetadata, demotedBlogSlugs, routePaths } from "@/lib/marketing";

export const metadata = buildMarketingMetadata({
  title: "The Pivota blog | Shopping with AI agents",
  description:
    "Read how AI agents compare offers, how merchants keep control of checkout, and how participating creators can earn commissions on qualifying sales.",
  path: routePaths.blog,
});

const guides = [
  { href: routePaths.howPivotaWorks, label: "How Pivota works" },
  { href: routePaths.developersProtocols, label: "Current payment and protocol support" },
  { href: routePaths.whatIsAgenticCommerce, label: "Agentic commerce for merchants" },
  { href: routePaths.whatIsAgentNativeCommerce, label: "Agent-native commerce" },
  { href: routePaths.merchantGateway, label: "Platform overview" },
  { href: routePaths.faq, label: "FAQ" },
];

const publicationDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export default async function BlogIndex() {
  const posts = (await getAllPosts("en")).filter(
    (post) => !demotedBlogSlugs.includes(post.slug as (typeof demotedBlogSlugs)[number]),
  );

  return (
    <main id="main-content" className="portal-width py-10 lg:py-16">
      <PageChrome items={[{ label: "Home", href: routePaths.home }, { label: "Blog" }]} />

      <div className="my-10 max-w-3xl lg:my-16">
        <h1 className="text-5xl font-semibold tracking-[-0.055em] sm:text-6xl lg:text-7xl">
          The Pivota <span className="text-primary">blog</span>
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
          How AI agents find the right offer, how merchants keep control of checkout,
          and how participating creators can earn commission on qualifying sales.
        </p>
      </div>

      <div className="grid gap-12 border-t lg:grid-cols-[1fr_18rem] lg:gap-20">
        <section aria-label="Articles" className="divide-y">
          {posts.map((post) => (
            <article key={post.slug} className="py-8">
              <p className="mb-3 text-sm text-muted-foreground">
                <time dateTime={new Date(post.date).toISOString()}>{publicationDate.format(new Date(post.date))}</time>
                {" · "}{post.readingMinutes ?? 3} min read
              </p>
              <h2 className="text-2xl font-semibold leading-tight tracking-[-0.035em] sm:text-3xl">
                <Link href={`/blog/${post.slug}`} className="flex items-start gap-4 hover:text-primary">
                  {post.title}
                  <ArrowRight aria-hidden className="ml-auto mt-1 size-6 shrink-0 text-primary" />
                </Link>
              </h2>
              <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">{post.description}</p>
              {post.tags?.length ? (
                <p className="mt-4 text-sm text-muted-foreground">{post.tags.join(" · ")}</p>
              ) : null}
            </article>
          ))}
        </section>
        <nav aria-label="Guides" className="border-t py-8 lg:border-t-0">
          <h2 className="mb-5 text-xl font-semibold tracking-tight">Pivota guides</h2>
          <div className="grid justify-items-start gap-4">
            {guides.map(({ href, label }) => (
              <Link key={href} href={href} className="font-medium text-primary hover:underline">
                {label}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </main>
  );
}
