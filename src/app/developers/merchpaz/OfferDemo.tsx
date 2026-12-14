"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import runner from "@/assets/runner.webp";

const offers = [
  { store: "Stride Supply", price: 22, days: 4, eligible: true, id: "sample-stride" },
  { store: "City Sport", price: 26, days: 2, eligible: false, id: "sample-city" },
];

type Stage = "ready" | "sale" | "return";

export default function OfferDemo() {
  const [fastest, setFastest] = useState(false);
  const [tracking, setTracking] = useState(true);
  const [stage, setStage] = useState<Stage>("ready");
  const [winner, other] = [...offers].sort((a, b) => fastest ? a.days - b.days : a.price - b.price);
  const tracked = winner.eligible && tracking;
  const state = stage === "ready" ? "No sale yet" : !tracked ? "No credit" : stage === "return" ? "Reversed" : "Pending";
  const reason = !winner.eligible ? "This store has no active program in the example."
    : !tracking ? "The referral was lost when the link changed."
    : stage === "return" ? "The return reversed the pending credit."
    : stage === "sale" ? "The sale matched the referring agent. The commission still needs to settle."
    : "An eligible sale through the original link can earn a commission.";

  return (
    <section id="attribution" aria-label="MerchPaz referral simulator"
      className="grid scroll-mt-24 overflow-hidden rounded-2xl border border-zinc-200 lg:grid-cols-[1.12fr_1fr]">
      <div className="px-5 py-6 sm:p-8">
        <div className="flex items-center gap-5">
          <Image src={runner} alt="" unoptimized className="w-[29%] max-w-36" />
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Retro Runner</h2>
            <p className="mt-1 text-sm text-zinc-600">Orange / Cream · US 9</p>
            <p className="mt-1 text-sm text-zinc-600">2 stores · In stock</p>
          </div>
        </div>
        <fieldset className="mt-6">
          <legend className="mb-2 text-sm font-medium">What matters most to the buyer?</legend>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-zinc-100 p-1">
            {["Lowest price", "Fastest delivery"].map((label, i) => (
              <button type="button" key={label} aria-pressed={fastest === Boolean(i)}
                onClick={() => { if (fastest !== Boolean(i)) { setFastest(Boolean(i)); setStage("ready"); } }}
                className="rounded-lg px-1 py-2.5 text-sm font-medium text-zinc-600 aria-pressed:bg-white aria-pressed:text-primary aria-pressed:shadow-sm">
                {label}
              </button>
            ))}
          </div>
        </fieldset>
        <ul className="mt-4 divide-y divide-border">
          {offers.map(offer => (
            <li key={offer.id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <span className="font-semibold tracking-tight">{offer.store}</span>
                <p className="mt-1 text-sm text-zinc-600">{offer.days} days · {offer.eligible ? "CPS eligible" : "No CPS program"}</p>
              </div>
              <div className="flex items-center gap-2">
                {winner === offer && <Check aria-hidden className="size-5 text-teal-700" />}
                <span className="font-semibold tabular-nums">${offer.price}.00</span>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-2 rounded-xl bg-teal-50 p-4 text-sm leading-6 text-teal-950" aria-live="polite">
          <strong>Recommend {winner.store}.</strong>{" "}
          {fastest ? `It arrives ${other.days - winner.days} days earlier.` : `It saves the buyer $${other.price - winner.price} before shipping and tax.`}
        </p>
      </div>
      <div className="flex flex-col bg-[#211f37] px-5 py-6 text-white sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-tight">Sample referral</h2>
          <button type="button" onClick={() => { setStage("ready"); setFastest(false); setTracking(true); }}
            className="inline-flex items-center gap-2 py-2 text-sm text-[#dedaff] hover:underline">
            <RotateCcw size={15} aria-hidden /> Reset
          </button>
        </div>
        <p className="mt-2 text-sm leading-6 text-zinc-300">
          This example runs in your browser. It creates no order, referral or earnings in your account.
        </p>
        <dl className="my-5 divide-y divide-white/15 text-sm">
          {[
            ["Agent", "demo-agent"],
            ["Offer", winner.id],
            ["Sale", stage === "ready" ? "—" : "sample-001"],
            ["Commission", state],
          ].map(([name, value]) => (
            <div key={name} className="flex justify-between gap-2 py-2.5">
              <dt className="text-zinc-300">{name}</dt><dd className="font-mono">{value}</dd>
            </div>
          ))}
        </dl>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="size-4 accent-teal-300" checked={tracking}
            onChange={e => { setTracking(e.target.checked); setStage("ready"); }} />
          Keep the referral link unchanged
        </label>
        <p className="mb-5 mt-3 text-sm leading-6 text-[#b5f5e2]" role="status">
          <strong>{state}.</strong> {reason}
        </p>
        <button type="button" className="mt-auto flex min-h-12 items-center justify-center gap-3 rounded-xl bg-white px-4 text-sm font-semibold text-[#211f37] hover:bg-zinc-100"
          onClick={() => setStage(stage === "ready" ? "sale" : stage === "sale" && tracked ? "return" : "ready")}>
          {stage === "ready" ? "Simulate a sale" : stage === "sale" && tracked ? "Simulate a return" : "Try another sale"}
          <ArrowRight aria-hidden size={17} />
        </button>
      </div>
    </section>
  );
}
