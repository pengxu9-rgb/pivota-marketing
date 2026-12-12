import Link from "next/link";
import { footerColumns, routePaths, valueProposition } from "@/lib/marketing";

export default function Footer() {
  return (
    <footer className="border-t border-black/10 bg-white text-sm text-zinc-600">
      <div className="portal-width">
        <div className="grid grid-cols-2 gap-x-5 gap-y-10 py-14 lg:grid-cols-[1.5fr_1fr_1fr_0.85fr]">
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" className="pv-lockup" aria-label="Pivota home">
              <span className="pv-logo pv-logo--gradient pv-logo--md" aria-hidden />
              <span className="pv-wordmark">Pivota</span>
            </Link>
            <p className="mb-5 mt-4 max-w-[15rem] text-base text-zinc-900">{valueProposition}</p>
            <a href="mailto:contact@pivota.cc" className="hover:underline">
              contact@pivota.cc
            </a>
          </div>
          {footerColumns.map((column) => (
            <div key={column.title} className="flex flex-col items-start gap-3">
              <h2 className="mb-1 font-semibold text-zinc-950">{column.title}</h2>
              {column.links.map((link) => (
                <Link
                  href={link.href}
                  key={link.href}
                  className="hover:text-[var(--pv-primary)] hover:underline"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 border-t border-black/10 py-7 text-[13px]">
          <p className="mr-auto w-full sm:w-auto">© 2026 Pivota. All rights reserved.</p>
          <Link href={routePaths.merchantGateway} className="hover:underline">
            Product
          </Link>
          <Link href={routePaths.about} className="hover:underline">
            About
          </Link>
          <Link href="/privacy/merchant-app" className="hover:underline">
            Privacy policy
          </Link>
          <Link href="/terms" className="hover:underline">
            Service terms
          </Link>
        </div>
      </div>
    </footer>
  );
}
