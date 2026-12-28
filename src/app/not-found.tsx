import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-start gap-3 py-16">
      <span className="font-mono text-[12px] text-ink-faint">404</span>
      <h1 className="text-2xl font-medium tracking-tight text-ink">
        Bu sayfa bulunamadı.
      </h1>
      <p className="text-[14.5px] text-ink-muted">
        Aradığınız yazı taşınmış veya silinmiş olabilir.
      </p>
      <Link
        href="/"
        className="mt-2 rounded-full border border-border px-4 py-1.5 text-[13px] text-ink transition-colors hover:bg-surface"
      >
        Anasayfaya dön
      </Link>
    </div>
  );
}
