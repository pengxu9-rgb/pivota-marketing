"use client";

import { Check, Copy } from "lucide-react";
import { useRef, useState } from "react";

export default function CopyDescription({ text }: { text: string }) {
  const paragraph = useRef<HTMLParagraphElement>(null);
  const [label, setLabel] = useState("Copy description");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setLabel("Copied");
    } catch {
      const selection = window.getSelection();
      if (selection && paragraph.current) {
        selection.selectAllChildren(paragraph.current);
        setLabel("Text selected. Use your device’s copy command.");
      } else {
        setLabel("Select and copy the paragraph above.");
      }
    }
  }

  return (
    <div>
      <p className="mb-5 text-lg leading-8 text-zinc-700" ref={paragraph}>{text}</p>
      <button
        type="button"
        onClick={copy}
        onBlur={() => setLabel("Copy description")}
        className="inline-flex items-center gap-2 text-left text-sm font-semibold text-primary hover:underline"
      >
        {label === "Copied" ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
        <span aria-live="polite">{label}</span>
      </button>
    </div>
  );
}
