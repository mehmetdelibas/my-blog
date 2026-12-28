import React from "react";

interface PageHeaderProps {
  title: string;
  subtitle: string;
  meta?: string;
  children?: React.ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  meta,
  children,
}: PageHeaderProps) {
  return (
    <header className="space-y-3">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="text-[22px] font-medium tracking-[-0.02em] text-ink">
          {title}
        </h1>
        {meta && (
          <span className="shrink-0 font-mono text-[12px] text-ink-faint">
            {meta}
          </span>
        )}
      </div>
      <p className="text-[15px] leading-relaxed text-ink-muted">{subtitle}</p>
      {children}
    </header>
  );
}
