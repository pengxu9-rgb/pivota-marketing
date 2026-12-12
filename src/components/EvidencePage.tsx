import Link from "next/link";
import { Plus } from "lucide-react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import PageChrome from "@/components/PageChrome";
import { routePaths } from "@/lib/marketing";
import { buildFaqJsonLd } from "@/lib/schema";

export type EvidenceSection = { title: string; body: string };

type EvidencePageProps = {
  title: string;
  summary: string;
  sections: readonly EvidenceSection[];
  sources: readonly { title: string; url: string }[];
  faqs: readonly { question: string; answer: string }[];
};

export default function EvidencePage({ title, summary, sections, sources, faqs }: EvidencePageProps) {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <JsonLd id="evidence-faq" data={buildFaqJsonLd(faqs)} />
      <main id="main-content" className="portal-width py-10 lg:py-16">
        <PageChrome
          items={[
            { label: "Home", href: routePaths.home },
            { label: "Agent integration", href: routePaths.agentIntegration },
            { label: "Decisions and execution" },
          ]}
        />
        <div className="my-10 max-w-4xl lg:my-16">
          <h1 className="text-4xl font-semibold tracking-[-0.05em] sm:text-6xl">{title}</h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-muted-foreground">{summary}</p>
        </div>
        <div className="divide-y border-y">
          {sections.map((section) => (
            <section key={section.title} className="grid gap-4 py-8 md:grid-cols-[1fr_1.8fr] md:gap-12">
              <h2 className="text-2xl font-semibold tracking-tight">{section.title}</h2>
              <p className="leading-8 text-muted-foreground">{section.body}</p>
            </section>
          ))}
        </div>
        <div className="grid gap-12 py-12 md:grid-cols-[1fr_1.8fr]">
          <nav aria-label="Sources and verification">
            <h2 className="text-2xl font-semibold tracking-tight">Sources and verification</h2>
            <p className="mb-5 mt-2 text-sm text-muted-foreground">Evidence reviewed 7 October 2026</p>
            <ul className="space-y-3">
              {sources.map((source) => (
                <li key={source.url}>
                  <Link href={source.url} className="font-medium text-primary hover:underline">{source.title}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <section>
            <h2 className="text-2xl font-semibold tracking-tight">Questions and answers</h2>
            <div className="mt-3 divide-y border-b">
              {faqs.map(({ question, answer }) => (
                <details key={question} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 text-lg font-medium tracking-tight hover:text-primary [&::-webkit-details-marker]:hidden">
                    {question}
                    <Plus className="size-5 shrink-0 group-open:rotate-45" aria-hidden />
                  </summary>
                  <p className="pb-6 pr-5 leading-7 text-muted-foreground">{answer}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
        <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
          The store remains the merchant of record and handles the sale with its payment providers.
          Pivota does not hold customer funds. Persistent commerce identity requires separate explicit opt-in.
        </p>
      </main>
      <Footer />
    </div>
  );
}
