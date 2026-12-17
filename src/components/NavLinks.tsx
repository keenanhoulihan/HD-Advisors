"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { basePath } from "@/lib/locale";
import { edit } from "@/lib/tina-live";
import { navItems, useSite } from "./SiteLive";

type NavItem = ReturnType<typeof navItems>[number];

/**
 * Inline links from xl up. Below xl seven links don't fit beside the logo, so a
 * Menu button lets a soft purple gradient flow down over the page, with the
 * same links following it one by one (`.menu-sheet` in globals.css).
 */
export function NavLinks() {
  const siteData = useSite();
  const items = navItems(siteData);
  const pathname = usePathname();
  // Switching language keeps the menu open: it is still the same page.
  const page = basePath(pathname);
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(page);
  const panelId = useId();
  const button = useRef<HTMLButtonElement>(null);

  // Close the panel after navigating.
  if (open && openedAt !== page) setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const link = (item: NavItem, className: string) => {
    const active = pathname === item.href;
    return (
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        {...edit(siteData.site.nav, item.field)}
        className={cn("link-underline font-medium", active ? "text-purple" : "text-charcoal hover:text-purple", className)}
      >
        {item.label}
      </Link>
    );
  };

  return (
    <nav aria-label={siteData.ui.mainNav}>
      <ul className="hidden items-center gap-8 text-base whitespace-nowrap xl:flex">
        {items.map((item) => (
          <li key={item.href}>{link(item, "text-base")}</li>
        ))}
      </ul>

      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          setOpenedAt(page);
          setOpen((value) => !value);
        }}
        className="-mr-2 flex items-center gap-3 p-2 font-medium text-charcoal xl:hidden"
      >
        {open ? siteData.ui.close : siteData.ui.menu}
        <span aria-hidden="true" className="flex w-5 flex-col gap-[5px]">
          <span className={cn("h-[1.5px] bg-purple transition-transform duration-500 ease-out motion-reduce:transition-none", open && "translate-y-[3.25px] rotate-45")} />
          <span className={cn("h-[1.5px] bg-purple transition-transform duration-500 ease-out motion-reduce:transition-none", open && "-translate-y-[3.25px] -rotate-45")} />
        </span>
      </button>

      {/* A tap on a link or on the open space closes it. */}
      <div id={panelId} data-open={open || undefined} onClick={() => setOpen(false)} className="menu-sheet absolute inset-x-0 top-0 -z-10 h-dvh overflow-y-auto xl:hidden">
        <ul className="page-wrap pt-24 pb-28 sm:pt-32 [@media(max-height:30rem)]:grid [@media(max-height:30rem)]:grid-cols-2 [@media(max-height:30rem)]:pt-20 [@media(max-height:30rem)]:pb-6">
          {items.map((item, i) => (
            <li key={item.href} className="menu-item" style={{ "--i": i } as CSSProperties}>
              {link(item, "inline-block py-3 text-[1.75rem] leading-tight tracking-[-0.015em] sm:text-[2.25rem]")}
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
