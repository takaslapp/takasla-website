import Link from "next/link";
import Image from "next/image";

export interface CategoryTile {
  name: string;
  slug: string;
  count: number;
  imageUrl: string | null;
}

/** Ana sayfadaki kategori vitrini: her kategoriden bir ilan görseli ve ilan sayısı. */
export default function CategoryTiles({ tiles }: { tiles: CategoryTile[] }) {
  if (tiles.length === 0) return null;
  return (
    <section aria-labelledby="kategoriler" className="mx-auto max-w-6xl px-4 pt-8">
      <h2 id="kategoriler" className="mb-3 text-lg font-semibold">
        Kategoriler
      </h2>
      <ul className="relative flex snap-x gap-3 overflow-x-auto pb-2 [scrollbar-width:none] sm:grid sm:grid-cols-4 sm:overflow-visible lg:grid-cols-7">
        {tiles.map((t) => (
          <li key={t.slug} className="w-[30%] shrink-0 snap-start sm:w-auto">
            <Link href={`/kategori/${t.slug}`} className="group block">
              <div className="relative aspect-square overflow-hidden rounded-xl bg-surface">
                {t.imageUrl && (
                  <Image
                    src={t.imageUrl}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 180px, (min-width: 640px) 25vw, 30vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                )}
              </div>
              <p className="mt-2 line-clamp-2 text-[13px] font-medium leading-snug group-hover:underline sm:text-sm">
                {t.name}
              </p>
              <p className="text-xs text-muted">{t.count} ilan</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
