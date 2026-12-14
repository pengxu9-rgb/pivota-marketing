"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function McpExample({ name, command, compact = false }: { name: string; command: string; compact?: boolean }) {
  const [status, setStatus] = useState("Copy");

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setStatus("Copied");
    } catch {
      setStatus("Select and copy manually");
    }
  }

  return (
    <div className={`min-w-0 overflow-hidden bg-[#211f37] text-white ${compact ? "flex items-center rounded-xl" : "rounded-2xl"}`}>
      <div className={compact ? "order-last shrink-0 p-2" : "flex flex-wrap items-center justify-between gap-2 border-b border-white/15 px-4 py-2 sm:px-6"}>
        {!compact && <span className="font-mono text-sm text-[#ccc7ff]">{name}</span>}
        <button
          type="button"
          onClick={copy}
          onBlur={() => setStatus("Copy")}
          className="inline-flex min-h-9 max-w-32 items-center gap-2 rounded-lg px-2 text-sm hover:bg-white/10"
        >
          {status === "Copied" ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
          <span aria-live="polite">{status}</span>
        </button>
      </div>
      <pre aria-label={name + (command.startsWith("curl ") ? " curl command" : " command")} className={`min-w-0 flex-1 whitespace-pre-wrap break-words p-4 text-xs leading-5 tracking-normal sm:text-sm sm:leading-[1.45] ${compact ? "pr-0" : "sm:p-6"}`}>
        <code>{command}</code>
      </pre>
    </div>
  );
}
