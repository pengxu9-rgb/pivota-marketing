"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, Layers, Menu, Network, X } from "lucide-react";
import { AgenPazMark } from "@/components/AgenPazLogo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { emitMarketingEvent } from "@/lib/analytics";
import {
  developerLoginPath,
  developerSignupPath,
  headerNavItems,
  merchantSignupPath,
  resourceNavItems,
  routePaths,
} from "@/lib/marketing";

function normalizePath(pathname: string | null): string {
  if (!pathname) return "/";
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname;
}

function normalizeCampaignValue(value: string | null) {
  return value?.trim().toLowerCase() ?? "";
}

function isAiReadinessAdTraffic(search: string) {
  const params = new URLSearchParams(search);
  const utmSource = normalizeCampaignValue(params.get("utm_source"));
  const utmMedium = normalizeCampaignValue(params.get("utm_medium"));
  const source = normalizeCampaignValue(params.get("source"));

  return (
    utmSource === "instagram" ||
    utmSource === "ig" ||
    utmSource === "tiktok" ||
    utmMedium === "paid_social" ||
    source === "ai-readiness-ads"
  );
}

const productNavItems = [
  { label: "MerchPaz", icon: <Network aria-hidden className="size-5 text-[var(--pv-primary)]" />, href: "/#merchpaz" },
  { label: "AgenPaz", icon: <AgenPazMark />, href: "/#agenpaz" },
  { label: "Platform overview", icon: <Layers aria-hidden className="size-5" />, href: routePaths.merchantGateway },
] as const;

const about = { label: "About", href: routePaths.about };
const logins = [
  { label: "Developer login", href: developerLoginPath },
  { label: "Merchant login", href: "https://merchant.pivota.cc/login" },
];

function MenuLinks({
  label,
  items,
}: {
  label: string;
  items: readonly { label: string; href: string; icon?: ReactNode }[];
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex items-center gap-1.5 py-2 hover:text-[var(--pv-primary)] data-[state=open]:text-[var(--pv-primary)]">
        {label}
        <ChevronDown className="size-3.5" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        sideOffset={8}
        className="min-w-48 rounded-xl border-black/10 bg-white p-1.5"
      >
        {items.map((item) => (
          <DropdownMenuItem
            key={item.href}
            asChild
            className="cursor-pointer rounded-lg px-3 py-2.5 focus:bg-[var(--pv-primary-50)] focus:text-[var(--pv-primary-800)]"
          >
            <Link href={item.href} className="gap-2.5">
              {item.icon}{item.label}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [hasTrackedCampaignHeader, setHasTrackedCampaignHeader] = useState(false);
  const [isAiReadinessCampaignMode, setIsAiReadinessCampaignMode] = useState(false);
  const pathname = normalizePath(usePathname());
  const isAiReadinessPage = pathname === routePaths.aiReadiness;
  const isDeveloperPage =
    pathname === routePaths.agentIntegration ||
    pathname === routePaths.developers ||
    pathname.startsWith(`${routePaths.developers}/`);
  const isMerchantPage = [
    routePaths.merchants, routePaths.merchantOnboarding, routePaths.merchantNativeCheckout,
    routePaths.promotionReadiness, routePaths.aiReadiness, routePaths.skincareBeautyMerchants,
    routePaths.doINeedToRebuildMyStore, routePaths.makeProductsDiscoverable,
    routePaths.startBeforeMerchantNativeCheckout, routePaths.pivotaImplementationEffort,
    routePaths.pivotaVsShopify, "/help/merchant-app",
  ].some((url) => pathname === url || pathname.startsWith(`${url}/`));
  const startHref = isDeveloperPage
    ? developerSignupPath
    : isMerchantPage
      ? merchantSignupPath
      : pathname === routePaths.home ? "#get-started" : "/#get-started";

  useEffect(() => {
    if (!isAiReadinessPage || typeof window === "undefined") {
      setIsAiReadinessCampaignMode(false);
      return;
    }

    setIsAiReadinessCampaignMode(isAiReadinessAdTraffic(window.location.search));
  }, [isAiReadinessPage]);

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        menuButton.current?.focus();
      }
    };
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeMenu = () => setIsOpen(false);
    desktop.addEventListener("change", closeMenu);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previous;
      desktop.removeEventListener("change", closeMenu);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isAiReadinessCampaignMode && isOpen) {
      setIsOpen(false);
    }
  }, [isAiReadinessCampaignMode, isOpen]);

  useEffect(() => {
    if (
      !isAiReadinessCampaignMode ||
      hasTrackedCampaignHeader ||
      typeof window === "undefined" ||
      !window.matchMedia("(max-width: 1023px)").matches
    ) {
      return;
    }

    emitMarketingEvent({
      event: "ai_readiness_mobile_campaign_header_active",
      page: routePaths.aiReadiness,
      placement: "campaign_header",
    });
    setHasTrackedCampaignHeader(true);
  }, [hasTrackedCampaignHeader, isAiReadinessCampaignMode]);

  const navItems = [...headerNavItems, about].map((item) => ({
    ...item,
    active: [item.href, ...("aliases" in item ? item.aliases : [])].some(
      (url) => pathname === url || pathname.startsWith(`${url}/`),
    ),
  }));

  return (
    <header
      className="portal-header sticky top-0 z-50 border-b border-black/[0.07] bg-white/95 backdrop-blur-lg"
      onBlur={(event) => {
        if (isOpen && !event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
      }}
    >
      <nav
        aria-label="Main"
        className={`portal-width flex items-center justify-between text-[15px] font-medium tracking-[-0.02em] text-zinc-800 ${isAiReadinessPage ? "h-12" : "h-16 lg:h-20"}`}
      >
        <Link href="/" className="pv-lockup" aria-label="Pivota home" onClick={() => setIsOpen(false)}>
          <span className="pv-logo pv-logo--gradient pv-logo--md" aria-hidden />
          <span className="pv-wordmark">Pivota</span>
        </Link>

        <div className="hidden items-center gap-7 lg:flex xl:gap-9">
          <MenuLinks label="Products" items={productNavItems} />
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className={`py-2 transition-colors hover:text-[var(--pv-primary)] ${item.active ? "text-[var(--pv-primary)]" : ""}`}
            >
              {item.label}
            </Link>
          ))}
          <MenuLinks label="Resources" items={resourceNavItems} />
        </div>

        <div className="hidden items-center gap-6 lg:flex">
          <MenuLinks label="Log in" items={logins} />
          <Button
            asChild
            className="rounded-[10px] bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-[var(--pv-primary)]"
          >
            <a href={startHref}>
              Get started <ArrowRight aria-hidden />
            </a>
          </Button>
        </div>
        {!isAiReadinessCampaignMode && (
          <button
            ref={menuButton}
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            className="-mr-2 p-2 lg:hidden"
            aria-label={isOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
          >
            {isOpen ? <X /> : <Menu />}
          </button>
        )}
      </nav>
      {isOpen && !isAiReadinessCampaignMode && (
        <nav
          aria-label="Mobile"
          id="mobile-navigation"
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-y border-black/10 bg-white shadow-xl lg:hidden"
        >
          <div className="portal-width grid pb-6 pt-2 text-zinc-900">
            {[...productNavItems, ...navItems, ...resourceNavItems].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                aria-current={pathname === item.href ? "page" : undefined}
                className="flex items-center gap-2.5 py-2.5 text-base font-medium aria-[current=page]:text-[var(--pv-primary)]"
              >
                {"icon" in item && item.icon}
                {item.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2 text-center text-sm font-medium">
              {logins.map((item) => (
                <a key={item.href} href={item.href} className="rounded-lg border border-black/15 py-3">
                  {item.label}
                </a>
              ))}
              <a
                href={startHref}
                onClick={() => setIsOpen(false)}
                className="col-span-2 rounded-lg bg-zinc-950 py-3 text-white"
              >
                Get started
              </a>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
};

export default Header;
