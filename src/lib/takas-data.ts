import "server-only";
import { cache } from "react";
import { getAllListings, type Listing } from "./listings";
import { TAKAS_TOPICS, matchesTopic, type TakasTopic } from "./takas-topics";

export interface TopicListings {
  /** Başlığı bu ürünle eşleşen ilanlar */
  own: Listing[];
  /** Karşılığında bu ürünü isteyen (ama kendisi bu ürün olmayan) ilanlar */
  wanting: Listing[];
}

export const getTopicListings = cache(async (t: TakasTopic): Promise<TopicListings> => {
  const all = await getAllListings();
  const own = all.filter((l) => matchesTopic(l.title, t));
  const wanting = all.filter((l) => !matchesTopic(l.title, t) && matchesTopic(l.wantedItem, t));
  return { own, wanting };
});

/** Her konu için eşleşen ilan sayısı (merkez sayfa, sitemap ve iç bağlantılar için). */
export const getTopicCounts = cache(async (): Promise<Map<string, number>> => {
  const all = await getAllListings();
  return new Map(TAKAS_TOPICS.map((t) => [t.slug, all.filter((l) => matchesTopic(l.title, t)).length]));
});

/** Her konu için karşılığında o ürünü isteyen ilan sayısı ("Elindeki eşyayı isteyenler" kısayolları). */
export const getWantingCounts = cache(async (): Promise<Map<string, number>> => {
  const all = await getAllListings();
  return new Map(
    TAKAS_TOPICS.map((t) => [t.slug, all.filter((l) => !matchesTopic(l.title, t) && matchesTopic(l.wantedItem, t)).length]),
  );
});
