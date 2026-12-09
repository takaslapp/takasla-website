"use client";

import { useState } from "react";

export default function CopyLinkButton({ url, iconOnly = false }: { url: string; iconOnly?: boolean }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      return;
    }
    setDone(true);
    setTimeout(() => setDone(false), 1800);
  };
  const label = done ? "Kopyalandı" : "Bağlantıyı kopyala";
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      className={
        iconOnly
          ? "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-ink"
          : "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-line px-3 text-sm hover:border-ink"
      }
    >
      {done ? (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true" className="text-link">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      ) : (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
        </svg>
      )}
      {iconOnly ? (
        <span className="sr-only" aria-live="polite">
          {done ? "Bağlantı kopyalandı" : ""}
        </span>
      ) : (
        <span aria-live="polite">{label}</span>
      )}
    </button>
  );
}
