"use client";

import { getImageProps, type ImageProps } from "next/image";

/** Kart görselleri en fazla ~300 px çizilir; 828 px, 3x ekranlarda bile yeterlidir. */
const MAX_CARD_WIDTH = 828;

/**
 * Küçük kart görseli. next/image ile aynı çıktıyı verir, yalnızca kartta hiç kullanılmayacak
 * büyük boyutları (1080–3840 px) srcset'ten çıkarır; sayfa HTML'i küçülür. `src` değişmez.
 */
export default function CardImage(props: Omit<ImageProps, "priority" | "preload">) {
  const { props: img } = getImageProps(props);
  const srcSet = img.srcSet
    ?.split(", ")
    .filter((c) => Number(c.match(/ (\d+)w$/)?.[1] ?? 0) <= MAX_CARD_WIDTH)
    .join(", ");
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...img} alt={props.alt} srcSet={srcSet || img.srcSet} />;
}
