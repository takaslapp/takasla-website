import Link from "next/link";
import type { InfoSection } from "@/lib/swap-summary";

/** Liste altındaki bilgilendirici metinler (kategori, şehir ve ürün sayfaları). */
export default function InfoSections({ sections }: { sections: InfoSection[] }) {
  if (sections.length === 0) return null;
  return (
    <section className="mt-14 grid gap-8 border-t border-line pt-8 text-[14px] leading-relaxed text-muted md:grid-cols-2">
      {sections.map((sec) => (
        <div key={sec.heading}>
          <h2 className="font-semibold text-ink">{sec.heading}</h2>
          <p className="mt-2">{sec.text}</p>
          {sec.links && (
            <ul className="mt-2 space-y-1">
              {sec.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} prefetch={false} className="text-ink underline underline-offset-2 hover:text-link">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </section>
  );
}
