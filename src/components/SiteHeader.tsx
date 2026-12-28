"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocale } from "@/components/Providers";

export function SiteHeader() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLocale();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const navItems = [
    { href: "/", label: t.nav.home, exact: true },
    { href: "/blog", label: t.nav.blog, exact: false },
    { href: "/projects", label: t.nav.projects, exact: false },
  ];

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="mb-14 flex items-center justify-between">
      <nav className="flex items-center gap-5 text-[14px]">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`transition-colors ${
              isActive(item.href, item.exact)
                ? "font-medium text-ink"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setLocale(locale === "tr" ? "en" : "tr")}
          aria-label="Toggle language"
          className="font-mono text-[11px] uppercase tracking-wider text-ink-faint transition-colors hover:text-ink"
        >
          <span className={locale === "tr" ? "text-ink font-medium" : ""}>TR</span>
          <span className="mx-1 opacity-40">/</span>
          <span className={locale === "en" ? "text-ink font-medium" : ""}>EN</span>
        </button>

        <button
          type="button"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          aria-label="Toggle color theme"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-ink-faint transition-colors hover:bg-surface hover:text-ink"
        >
          {mounted ? (
            resolvedTheme === "dark" ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )
          ) : (
            <span className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </header>
  );
}
