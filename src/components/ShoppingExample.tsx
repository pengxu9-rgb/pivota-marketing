"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, Check, RotateCcw, Sparkles } from "lucide-react";
import { AgenPazDemo } from "@/components/AgenPazDemo";
import { ProductMark } from "@/components/ProductLogo";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import runner from "@/assets/runner.webp";
import styles from "./ShoppingExample.module.css";

const conversation = [
  {
    id: "find",
    label: "Find",
    title: "Find a matching product",
    body: "A reader shares a product link from a running guide. MerchPaz matches the Orange / Cream Retro Runner in US 9 across stores.",
    prompt: "Can you find these shoes from my running guide in US 9 for under $30?",
  },
  {
    id: "compare",
    label: "Compare",
    title: "Compare offers",
    body: "Both stores have the exact pair. The agent recommends Stride Supply at $22, saving $4 before shipping and tax.",
    prompt: "Which store has the best price in my size?",
  },
  {
    id: "approval",
    label: "Review",
    title: "Ask for approval",
    body: "The agent sends an AgenPaz card in the chat. Open it to review the shoes, shipping address, and maximum charge.",
    prompt: "Let’s go with the $22 pair.",
  },
] as const;

const steps = [
  ...conversation,
  {
    id: "checkout",
    label: "Approve",
    title: "Place the order",
    body: "The buyer approves up to $28, including shipping and tax. AgenPaz then places the order through a payment partner.",
  },
  {
    id: "confirmation",
    label: "Receipt",
    title: "Order confirmation",
    body: "Stride Supply confirms the order at $26.50. The agent gets the order number.",
  },
] as const;

function ProductSummary() {
  return (
    <div className="flex items-center gap-3">
      <Image src={runner} unoptimized alt="" className="w-[30%]" />
      <div>
        <p className="font-semibold tracking-tight">Retro Runner</p>
        <p className="mt-1 text-sm text-zinc-600">Orange / Cream · US 9</p>
      </div>
    </div>
  );
}

export default function ShoppingExample({ children }: { children?: ReactNode }) {
  const [step, setStep] = useState("find");
  const [horizontal, setHorizontal] = useState(false);
  const [placing, setPlacing] = useState(false);
  const preview = useRef<HTMLDivElement>(null);
  const followDemo = useRef(false);
  const checkout = step === "checkout" || step === "confirmation";

  useEffect(() => {
    // Keep Radix keyboard navigation aligned with the visible step controls.
    const narrow = window.matchMedia("(max-width: 959px)");
    const update = () => setHorizontal(narrow.matches);
    update();
    narrow.addEventListener("change", update);
    return () => narrow.removeEventListener("change", update);
  }, []);

  function selectStep(next: string) {
    setPlacing(false);
    setStep(next);
  }

  function advance(next: string) {
    followDemo.current = true;
    selectStep(next);
  }

  useEffect(() => {
    if (!placing) return;
    const timer = window.setTimeout(() => {
      // Only follow the receipt if the visitor is still watching this demo.
      const panel = preview.current;
      if (panel?.contains(document.activeElement)) {
        const { top, bottom } = panel.getBoundingClientRect();
        followDemo.current = top < window.innerHeight && bottom > 80;
      }
      setPlacing(false);
      setStep("confirmation");
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [placing]);

  useEffect(() => {
    if (!followDemo.current && !placing) return;
    followDemo.current = false;
    const panel = preview.current?.querySelector<HTMLElement>('[role="tabpanel"][data-state="active"]');
    panel?.focus({ preventScroll: true });
    panel?.scrollIntoView({ block: "nearest" });
  }, [step, placing]);

  return (
    <Tabs
      value={step}
      onValueChange={selectStep}
      orientation={horizontal ? "horizontal" : "vertical"}
      className={styles.journey}
    >
      <div className={children ? "min-[960px]:pt-4" : "self-center"}>
        {children}
        <TabsList aria-label="Example shopping journey" className={styles.steps}>
          {steps.map(({ id, title, label, body }, index) => (
            <TabsTrigger key={id} value={id} className={styles.step}>
              <span className={styles.number} aria-hidden>{index + 1}</span>
              <span className={styles.short}>{label}</span>
              <span className={styles.title}>{title}</span>
              <span className={styles.description}>{body}</span>
            </TabsTrigger>
          ))}
        </TabsList>
        <p className={styles.caption}>{steps.find(({ id }) => id === step)?.body}</p>
      </div>
      <div ref={preview} className={styles.preview} data-checkout={checkout}>
        <span className="sr-only" aria-live="polite">
          {placing ? "Placing the sample order." : step === "confirmation" ? "Sample order confirmed for $26.50." : ""}
        </span>
        {conversation.map(({ id, prompt }) => (
          <TabsContent key={id} value={id} className="mx-auto mt-0 w-full max-w-[25rem]">
            <p className="mb-4 text-center text-xs font-medium uppercase tracking-[0.14em] text-[var(--pv-primary-800)]">
              Example conversation
            </p>
            <p className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-sm bg-[var(--pv-primary)] px-5 py-3 text-[15px] leading-6 text-white">
              {prompt}
            </p>
            <div className="mr-auto mt-4 w-[95%] rounded-2xl rounded-tl-sm bg-white p-5 shadow-[var(--pv-shadow-pop)]">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[var(--pv-primary)]">
                <Sparkles className="size-4" aria-hidden /> AI assistant
              </div>
              {id === "find" && (
                <>
                  <Image
                    src={runner} unoptimized
                    alt="Orange and cream running shoe"
                    className="mx-auto w-[65%]"
                  />
                  <div className="mt-2 flex items-center justify-between font-semibold tracking-tight">
                    <span>Retro Runner</span>
                    <span>From $22</span>
                  </div>
                  <p className="mt-1 text-sm text-zinc-600">Orange / Cream · US 9 · 2 stores</p>
                </>
              )}
              {id === "compare" && (
                <>
                  <ProductSummary />
                  <div className="my-4 flex items-center gap-2 border-t border-black/10 pt-4 text-[var(--pv-teal-icon)]">
                    <Check className="size-4" aria-hidden /> Stride Supply
                    <strong className="ml-auto">$22</strong>
                  </div>
                  <div className="flex justify-between pl-6">
                    City Sport <span>$26</span>
                  </div>
                  <p className="mt-4 flex items-start gap-2 text-sm leading-6 text-zinc-600">
                    <ProductMark product="MerchPaz" />
                    MerchPaz found your size at both stores. We may earn a commission if you buy from Stride Supply.
                  </p>
                </>
              )}
              {id === "approval" && (
                <>
                  <p className="mb-3 text-[15px] leading-6">
                    Review the $22 pair at Stride Supply and approve up to $28 with shipping and tax.
                  </p>
                  <button
                    type="button"
                    onClick={() => advance("checkout")}
                    className="group block w-full overflow-hidden rounded-xl border border-black/10 text-left transition-shadow hover:shadow-md"
                  >
                    <Image
                      src="/agenpaz/agenpaz-link-preview-1200x630-white.png"
                      alt="AgenPaz. Secure checkout, started in chat."
                      width={1200}
                      height={630}
                      unoptimized
                      className="h-auto w-full"
                    />
                    <span className="block border-t border-black/5 bg-zinc-50 p-3">
                      <span className="flex items-center justify-between gap-2 text-sm font-semibold group-hover:text-primary">
                        Review your purchase on AgenPaz <ArrowUpRight className="size-4 shrink-0" aria-hidden />
                      </span>
                      <span className="mt-1 block text-[13px] text-zinc-600">Stride Supply · 1 item · $28.00</span>
                    </span>
                  </button>
                </>
              )}
            </div>
          </TabsContent>
        ))}
        {(["checkout", "confirmation"] as const).map((id) => (
          <TabsContent key={id} value={id} className="mt-0 rounded-2xl">
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-[13px]">
              <p className="font-medium text-primary">Demo only · No real charge</p>
              <button
                type="button"
                onClick={() => advance("approval")}
                className="inline-flex min-h-8 items-center gap-1.5 px-1 hover:text-primary"
              >
                <RotateCcw size={14} aria-hidden /> Replay
              </button>
            </div>
            <AgenPazDemo
              step={id === "confirmation" ? "done" : placing ? "placing" : "approve"}
              onApprove={() => setPlacing(true)}
            />
            {id === "confirmation" && (
              <p className="mt-3 text-sm leading-6 text-zinc-700">
                <strong>Partner commission.</strong> Pivota separately checks whether the sale qualifies
                and which partner brought the buyer. A cancellation or return can reverse credit.
                This example creates no order or earnings.
              </p>
            )}
          </TabsContent>
        ))}
      </div>
    </Tabs>
  );
}
