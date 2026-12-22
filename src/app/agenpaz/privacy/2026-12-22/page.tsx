import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

// AgenPaz privacy notice, version privacy-2026-12-22. A consent record names this version and
// this URL, so once published this page's text and address never change: a new version gets a new page.
export const metadata: Metadata = {
  title: "AgenPaz privacy notice | Pivota",
  description: "Privacy notice for AgenPaz.",
  alternates: {
    canonical: "https://pivota.cc/agenpaz/privacy/2026-12-22",
  },
  robots: { index: false, follow: false },
};

export default function AgenPazPrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main-content" className="container-max mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight">AgenPaz privacy notice</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Version <code>privacy-2026-12-22</code> · Applies when you accept this notice for a purchase
          </p>

          <div className="prose mt-10 max-w-none prose-neutral prose-a:text-foreground prose-a:underline prose-a:underline-offset-4 prose-headings:text-foreground prose-p:text-muted-foreground prose-li:text-muted-foreground prose-strong:text-foreground">
            <ol>
              <li>
                <strong>Who is responsible.</strong> CARVANAUT LIMITED runs AgenPaz. Contact:{" "}
                <a href="mailto:support@pivota.cc">support@pivota.cc</a>.
              </li>
              <li>
                <strong>What we collect, and how long we keep it.</strong>
                <ul>
                  <li>
                    Your email, name, phone and shipping address, from you or your agent, so the store can ship and
                    contact you. We delete our copy when the purchase ends, and at the latest 72 hours after it began.
                  </li>
                  <li>
                    Purchase details: the store, item, quantity, price, maximum, final total, the store’s order number
                    and status. We use them to run the purchase and help with problems, and keep them for as long as the
                    law requires us to keep such records, for example for tax and accounting.
                  </li>
                  <li>
                    Our payment partner’s reference numbers for your card and payment, to match a payment to a purchase.
                    Same period as purchase details.
                  </li>
                  <li>
                    Your card’s brand and last four digits, so you can recognise it. Same period as purchase details.
                  </li>
                  <li>
                    Consent records: which version of these terms and this notice you accepted, for which step, and
                    when. They do not include your IP address, browser details or email. Same period as purchase
                    details.
                  </li>
                  <li>
                    Which agent started the purchase, and a coded reference that links your saved card to that agent,
                    or to this browser if you let it remember your card. Kept with no end date, so your saved card can be
                    reused; email us to have it deleted.
                  </li>
                  <li>
                    A random code in a cookie, if you let this browser remember your card. We keep only a scrambled copy
                    of the code, linked to your saved card, so the card also works when you buy through another AI agent
                    in this browser. The cookie lasts 180 days from the last time you used it to add or choose a card. To
                    stop, choose “Don’t remember” or “Not you?” on the card page and continue, or clear this browser’s
                    cookies. Your card stays saved with our payment partner until you email us to delete it.
                  </li>
                  <li>
                    Routine server and security logs, which can include your IP address and browser details, kept for
                    as long as the law requires us to keep them.
                  </li>
                </ul>
              </li>
              <li>
                <strong>What we do not collect.</strong> We never receive your real card number or your card’s own
                security code. The single-use card number and one-time code used for each purchase pass through our
                system to our payment partner without being saved.
              </li>
              <li>
                <strong>Who we share it with.</strong> Only what each needs to complete your purchase:
                <ul>
                  <li>
                    our payment partner, which receives your contact details, the store, the item, the maximum amount
                    and your name as cardholder;
                  </li>
                  <li>
                    the store, which receives your contact details, the order and the payment through our payment
                    partner’s checkout;
                  </li>
                  <li>
                    the AI agent you use, which receives the purchase’s item, quantity, totals and maximum, its status
                    and error codes, the store’s order number and the links to your AgenPaz pages;
                  </li>
                  <li>our hosting providers, under contract;</li>
                  <li>authorities, when the law requires it.</li>
                </ul>
                <p>We do not sell your information or use it for advertising.</p>
              </li>
              <li>
                <strong>Your choices.</strong> You can decline any step, and nothing is charged without your approval.
                To see or delete what we hold about you, email{" "}
                <a href="mailto:support@pivota.cc">support@pivota.cc</a>.
              </li>
              <li>
                <strong>Changes.</strong> A new version applies to purchases approved after you accept it. Earlier
                versions stay available at their own URL.
              </li>
            </ol>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
