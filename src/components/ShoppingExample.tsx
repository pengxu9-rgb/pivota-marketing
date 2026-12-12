"use client";

import Image from "next/image";
import { Check, CheckCircle2, ChevronRight, Sparkles } from "lucide-react";
import { ProductMark } from "@/components/ProductLogo";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import runner from "@/assets/runner.webp";

const steps = [
  {
    id: "find",
    title: "Find a matching product",
    body: "MerchPaz matches the shopper’s request to the right product and size across connected stores.",
    prompt: "Find me orange sneakers in size 9 for under $30.",
  },
  {
    id: "compare",
    title: "Compare offers",
    body: "The agent uses MerchPaz to compare the same pair at two stores. Both have size 9, so it recommends the lower price.",
    prompt: "Which store has the best price in my size?",
  },
  {
    id: "approval",
    title: "Ask for approval",
    body: "AgenPaz shows the buyer the store, item, shipping details, and maximum charge. Only the buyer can approve this purchase.",
    prompt: "Let’s go with the $22 pair.",
  },
  {
    id: "checkout",
    title: "Place the order",
    body: "After approval, AgenPaz places the order through a payment partner and returns the result. MerchPaz credits eligible sales to the referring agent for commission.",
    prompt: "I’ve approved the purchase in AgenPaz.",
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

export default function ShoppingExample() {
  return (
    <Tabs
      defaultValue="find"
      orientation="vertical"
      className="mt-10 grid items-center gap-8 md:grid-cols-[0.85fr_1.15fr] lg:gap-20"
    >
      <TabsList
        aria-label="Example shopping journey"
        className="h-auto flex-col items-stretch justify-start rounded-none border-t border-black/10 bg-transparent p-0"
      >
        {steps.map((step, index) => (
          <TabsTrigger
            key={step.id}
            value={step.id}
            className="group grid grid-cols-[auto_1fr_auto] items-center justify-start gap-x-4 gap-y-2 whitespace-normal rounded-none border-b border-black/10 px-0 py-5 text-left text-zinc-600 data-[state=active]:text-[var(--pv-primary)] data-[state=active]:shadow-none lg:py-7"
          >
            <span className="font-mono text-sm">0{index + 1}</span>
            <span className="text-lg font-semibold tracking-tight group-hover:text-[var(--pv-primary)] lg:text-2xl">
              {step.title}
            </span>
            <ChevronRight className="size-5 group-data-[state=active]:rotate-90" aria-hidden />
            <span className="col-start-2 hidden text-base font-normal leading-7 text-zinc-600 group-data-[state=active]:block">
              {step.body}
            </span>
          </TabsTrigger>
        ))}
      </TabsList>
      <div className="grid min-h-[420px] content-center rounded-3xl bg-[#f1f0ff] p-4 sm:min-h-[470px] sm:p-8">
        {steps.map(({ id, prompt }) => (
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
                    MerchPaz found size 9 in stock at both stores.
                  </p>
                </>
              )}
              {id === "approval" && (
                <>
                  <ProductSummary />
                  <div className="my-4 flex justify-between border-y border-black/10 py-4">
                    Stride Supply <strong>$22</strong>
                  </div>
                  <p className="flex items-start gap-2 text-sm leading-6 text-zinc-600">
                    <ProductMark product="AgenPaz" />
                    Review your delivery address and approve up to $28, including tax and shipping, in
                    AgenPaz.
                  </p>
                </>
              )}
              {id === "checkout" && (
                <>
                  <ProductSummary />
                  <div className="my-4 flex justify-between border-y border-black/10 py-4">
                    Stride Supply <strong>$26.50 paid</strong>
                  </div>
                  <p className="flex items-center gap-2 text-sm font-medium text-[var(--pv-teal-icon)]">
                    <CheckCircle2 className="size-4 shrink-0" aria-hidden /> Order confirmed by the store
                  </p>
                  <p className="mt-2 text-sm text-zinc-600">
                    Your total includes $4.50 for shipping and tax.
                  </p>
                </>
              )}
            </div>
          </TabsContent>
        ))}
      </div>
    </Tabs>
  );
}
