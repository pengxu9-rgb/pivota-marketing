import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { mdToHtml, readAgentGuide } from "@/lib/markdown";
import { buildMarketingMetadata, routePaths, toAbsoluteUrl } from "@/lib/marketing";
import GuideActions from "./GuideActions";
import styles from "./guide.module.css";

const markdownUrl = toAbsoluteUrl(routePaths.agents + ".md");
const pageMetadata = buildMarketingMetadata({
  title: "How to integrate with Pivota | Agent and partner guide",
  description:
    "Start with your own product URL, check eligibility with AgenPaz and track a buyer-approved order. Compare offers with MerchPaz and check commission rules.",
  path: routePaths.agents,
});

export const metadata = {
  ...pageMetadata,
  alternates: { ...pageMetadata.alternates, types: { "text/markdown": markdownUrl } },
};

export default async function AgentsPage() {
  const { html } = await mdToHtml(readAgentGuide());
  return (
    <div className="portal-page">
      <Header />
      <main id="main-content" className="portal-width max-w-5xl py-8 sm:py-14">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <p className="font-semibold text-primary">Agent and partner guide</p>
          <GuideActions markdownUrl={markdownUrl} />
        </div>
        <article className={styles.guide} dangerouslySetInnerHTML={{ __html: html }} />
      </main>
      <Footer />
    </div>
  );
}
