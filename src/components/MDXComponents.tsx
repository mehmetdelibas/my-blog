import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

function CustomLink({
  href = "",
  children,
  ...props
}: ComponentPropsWithoutRef<"a">) {
  const isInternal = href.startsWith("/") || href.startsWith("#");
  if (isInternal) {
    return (
      <Link href={href} className="editorial-link" {...props}>
        {children}
      </Link>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="editorial-link"
      {...props}
    >
      {children}
    </a>
  );
}

function Callout({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <aside className="my-6 rounded-xl border border-border bg-surface/60 px-4 py-3.5 text-[14px] leading-relaxed text-ink-muted">
      {title && (
        <p className="mb-1 text-[12px] font-semibold uppercase tracking-wider text-ink">
          {title}
        </p>
      )}
      <div className="[&>p]:my-0">{children}</div>
    </aside>
  );
}

function Note({ children }: { children: ReactNode }) {
  return (
    <div className="my-6 border-l-2 border-ink/25 pl-4 text-[14.5px] italic text-ink-muted">
      {children}
    </div>
  );
}

export const MDXComponents = {
  a: CustomLink,
  Callout,
  Note,
  hr: () => <hr className="my-10 border-border" />,
  table: (props: ComponentPropsWithoutRef<"table">) => (
    <div className="my-6 overflow-x-auto rounded-lg border border-border">
      <table className="my-0 w-full text-left text-[13.5px]" {...props} />
    </div>
  ),
  th: (props: ComponentPropsWithoutRef<"th">) => (
    <th
      className="border-b border-border bg-surface/70 px-3.5 py-2 font-medium text-ink"
      {...props}
    />
  ),
  td: (props: ComponentPropsWithoutRef<"td">) => (
    <td className="border-b border-border/60 px-3.5 py-2 text-ink-muted" {...props} />
  ),
  img: ({
    alt = "",
    ...props
  }: ComponentPropsWithoutRef<"img">) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={alt}
      className="my-6 rounded-xl border border-border"
      {...props}
    />
  ),
};
