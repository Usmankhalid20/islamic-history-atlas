"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  BookOpen,
  Clock,
  Landmark,
  Swords,
  Crown,
  Navigation,
  GraduationCap,
  Building2,
  ShieldAlert,
  GitCompare,
  AlertTriangle,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Map", icon: Clock },
  { href: "/compare", label: "Compare", icon: GitCompare },
  { href: "/events", label: "Events", icon: Swords },
  { href: "/campaigns", label: "Campaigns", icon: ShieldAlert },
  { href: "/routes", label: "Routes", icon: Navigation },
  { href: "/monuments", label: "Monuments", icon: Landmark },
  { href: "/scholars", label: "Scholars", icon: GraduationCap },
  { href: "/rulers", label: "Rulers", icon: Crown },
  { href: "/polities", label: "Polities", icon: Building2 },
  { href: "/sources", label: "Sources", icon: BookOpen },
  { href: "/uncertainty", label: "Uncertainty", icon: AlertTriangle },
];

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Lock body scroll while the drawer is open.
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="border-b border-archival-border bg-archival-surface/90 backdrop-blur-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-serif text-lg tracking-tight text-archival-ink hover:text-archival-gold transition-colors focus-visible:rounded shrink-0 whitespace-nowrap"
        >
          <Compass className="w-6 h-6 text-archival-gold shrink-0" aria-hidden="true" />
          <span className="font-semibold">Islamic History Atlas</span>
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Main Navigation"
          className="hidden xl:flex items-center gap-x-[1.1rem] 2xl:gap-x-6"
        >
          {NAV_ITEMS.map(({ href, label }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`text-sm font-medium transition-colors focus-visible:rounded py-1 shrink-0 ${
                  active
                    ? "text-archival-gold"
                    : "text-archival-muted hover:text-archival-ink"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-archival-ink hover:bg-archival-bg border border-archival-border transition-colors"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <>
          <div
            className="xl:hidden fixed inset-0 top-16 bg-black/20 z-30"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <nav
            id="mobile-nav"
            aria-label="Main Navigation"
            className="xl:hidden absolute top-16 inset-x-0 bg-archival-surface border-b border-archival-border shadow-lg z-40 max-h-[calc(100vh-4rem)] overflow-y-auto"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 grid grid-cols-2 sm:grid-cols-3 gap-1">
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                const active = isActive(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-2.5 text-sm font-medium rounded-lg px-3 py-2.5 transition-colors ${
                      active
                        ? "bg-archival-gold/10 text-archival-gold"
                        : "text-archival-ink hover:bg-archival-bg"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
