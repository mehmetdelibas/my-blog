"use client";

import { useLocale } from "@/components/Providers";
import { SITE_CONFIG } from "@/lib/site";

export function SiteFooter() {
  const { t } = useLocale();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 flex flex-col gap-3 border-t border-border pt-6 text-[13px] text-ink-faint sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <a
          href={SITE_CONFIG.github}
          target="_blank"
          rel="noreferrer"
          className="transition-colors hover:text-ink"
        >
          GitHub
        </a>
        <a
          href={SITE_CONFIG.linkedin}
          target="_blank"
          rel="noreferrer"
          className="transition-colors hover:text-ink"
        >
          LinkedIn
        </a>
        <a
          href={`mailto:${SITE_CONFIG.email}`}
          className="transition-colors hover:text-ink"
        >
          Email
        </a>
      </div>

      <p className="font-mono text-[12px]">
        © {year} {SITE_CONFIG.name} · {t.footer.note}
      </p>
    </footer>
  );
}
