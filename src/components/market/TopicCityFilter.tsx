"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cityBySlug, locative } from "@/lib/taxonomy";

/**
 * Ürün sayfalarında (/takas/ps5) üstteki konum seçimi ?sehir= olarak gelir. Sayfa statik
 * kalsın diye ilanlar sunucuda süzülmez; bu bileşen seçilen ilde olmayan kartları gizler.
 * Seçilen ilde hiç ilan yoksa liste olduğu gibi kalır ve kullanıcıya söylenir.
 */
export default function TopicCityFilter({
  targetId,
  topicName,
  basePath,
  cityCounts,
}: {
  targetId: string;
  topicName: string;
  basePath: string;
  /** Listedeki ilanların illere göre sayısı (il slug'ı → adet) */
  cityCounts: Record<string, number>;
}) {
  const slug = useSearchParams().get("sehir");
  const city = slug ? cityBySlug(slug) : undefined;
  const shown = city ? (cityCounts[city.slug] ?? 0) : 0;

  useEffect(() => {
    document.querySelectorAll<HTMLElement>(`#${targetId} li[data-city]`).forEach((el) => {
      el.hidden = Boolean(city) && shown > 0 && el.dataset.city !== city?.slug;
    });
  }, [city, shown, targetId]);

  if (!city) return null;
  const name = topicName;
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg bg-surface px-4 py-3 text-sm" role="status">
      <span>
        {shown > 0
          ? `${locative(city.name)} ${shown} ${name} ilanı gösteriliyor.`
          : `${locative(city.name)} şu an ${name} ilanı yok; Türkiye genelindeki ilanlar gösteriliyor.`}
      </span>
      {shown > 0 && (
        <Link href={basePath} className="font-medium text-link underline underline-offset-2">
          Tüm Türkiye&apos;yi göster
        </Link>
      )}
    </div>
  );
}
