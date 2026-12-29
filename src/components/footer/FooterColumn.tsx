"use client";

import { useId, useState } from "react";
import Link from "next/link";

export type FooterLink = { href: string; label: string };

/**
 * Altbilgi bağlantı grubu. Telefonda başlığa dokununca açılır, geniş ekranda hep açıktır.
 * Bağlantılar kapalıyken de HTML'dedir (arama motorları için).
 */
export default function FooterColumn({ title, links }: { title: string; links: FooterLink[] }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="border-b border-white/10 lg:border-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between py-4 text-left text-[15px] font-semibold text-white lg:hidden"
      >
        {title}
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
          className={`shrink-0 text-white/60 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      <p className="mb-4 hidden text-sm font-semibold text-brand lg:block">{title}</p>
      <ul id={id} className={`${open ? "block" : "hidden"} pb-4 lg:block lg:space-y-1 lg:pb-0`}>
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="inline-block py-2 text-sm leading-snug text-white/75 hover:text-white hover:underline lg:py-1">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
