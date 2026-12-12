import Link from "next/link";
import { ArrowRight } from "lucide-react";
import styles from "@/app/home.module.css";
import AgentSurfacesSwitcher from "@/components/AgentSurfacesSwitcher";
import { AgenPazLogo } from "@/components/AgenPazLogo";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { routePaths } from "@/lib/marketing";

export default function CreatorAgentsContent() {
  return (
    <div className="portal-page min-h-screen">
      <Header />
      <main id="main-content" className="portal-width py-12 lg:py-20">
        <AgentSurfacesSwitcher />
        <section className="grid items-center gap-10 py-12 lg:grid-cols-2 lg:gap-16 lg:py-16">
          <div>
            <h1 className={styles.heading}>Pivota Creator Agents</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">
              When a follower asks about a product in a tutorial, a creator’s AI agent can show
              them the exact shade, find a store that carries it, and help them place an order.
            </p>
            <div className={styles.actions}>
              <Link href="/#contact" className={styles.primary}>Talk to us <ArrowRight aria-hidden /></Link>
              <Link href={routePaths.agentIntegration}>Developer docs</Link>
            </div>
          </div>
          <figure className="rounded-3xl bg-[var(--pv-primary-50)] p-6 sm:p-10">
            <figcaption className="text-sm font-medium text-primary">Example conversation</figcaption>
            <blockquote className="my-6 max-w-md text-balance text-2xl font-medium tracking-tight sm:text-3xl">
              “Which lipstick did you use in the tutorial? Where can I buy it?”
            </blockquote>
            <div className="flex items-center gap-4 border-t border-black/10 pt-6">
              <span className="size-12 shrink-0 rounded-full bg-[#a65568]" aria-hidden />
              <div>
                <p className="font-semibold">Rosewood · Satin finish</p>
                <p className="mt-1 text-sm text-muted-foreground">Two stores have this shade in stock.</p>
              </div>
            </div>
          </figure>
        </section>

        <div className="grid gap-10 border-t border-black/10 pt-12 md:grid-cols-2 lg:gap-20 lg:pt-16">
          <section className={styles.product}>
            <h2>MerchPaz</h2>
            <h3 className={styles.subheading}>Connect the recommendation to a sale.</h3>
            <p>
              The creator shares the product and shade. MerchPaz connects that variant to
              merchant offers, so the agent can compare prices. If a follower buys an eligible
              offer, the referring agent platform earns a cost-per-sale (CPS) commission under
              the merchant’s terms.
            </p>
            <Link href={routePaths.merchantGateway}>Explore the platform <ArrowRight aria-hidden /></Link>
          </section>
          <section className={styles.product}>
            <h2><AgenPazLogo /></h2>
            <h3 className={styles.subheading}>Let the follower decide.</h3>
            <p>
              At participating stores, AgenPaz shows the follower the order details and maximum
              charge for review. Only the buyer can approve. A payment partner then completes
              checkout with the store, which handles delivery and returns.
            </p>
            <Link href={routePaths.merchantNativeCheckout}>Explore merchant checkout <ArrowRight aria-hidden /></Link>
          </section>
        </div>
        <div className={`mt-12 border-t border-black/10 pt-8 ${styles.links}`}>
          <Link href={routePaths.skincareBeautyMerchants}>Skincare and beauty stores <ArrowRight aria-hidden /></Link>
          <Link href={routePaths.about}>About Pivota <ArrowRight aria-hidden /></Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
