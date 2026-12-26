"use client";

import { useState } from "react";
import { Check, Copy, FileText } from "lucide-react";

export default function GuideActions({ markdownUrl }: { markdownUrl: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(markdownUrl);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium">
      <a href="/agents.md" className="inline-flex items-center gap-2 py-2 text-primary hover:underline">
        <FileText size={16} aria-hidden /> Read as Markdown
      </a>
      <button
        type="button"
        onClick={copyUrl}
        onBlur={() => { if (status === "copied") setStatus("idle"); }}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-white hover:bg-[var(--pv-primary-800)]"
      >
        {status === "copied" ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
        <span aria-live="polite">{status === "copied" ? "URL copied" : "Copy guide URL"}</span>
      </button>
      {status === "manual" && (
        <p role="status" className="basis-full">Copy this link manually <code className="select-all">{markdownUrl}</code></p>
      )}
    </div>
  );
}
