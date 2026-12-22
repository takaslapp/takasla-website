"use client";

import { useSyncExternalStore } from "react";

/**
 * Üyeliksiz favoriler: yalnızca ilan numaraları, yalnızca bu tarayıcıda (localStorage) saklanır.
 * Sunucuya kayıt yapılmaz. Çerez Politikası bu kaydı anlatır.
 */
const KEY = "takasla_favoriler";
const MAX = 100;
const EMPTY: number[] = [];

const listeners = new Set<() => void>();
let raw: string | null = null;
let list: number[] = EMPTY;

function read(): number[] {
  let next: string | null;
  try {
    next = localStorage.getItem(KEY);
  } catch {
    return list; // depolama kapalıysa yalnızca açık sayfada geçerli
  }
  if (next !== raw) {
    raw = next;
    try {
      const v: unknown = JSON.parse(next ?? "[]");
      list = Array.isArray(v) ? v.filter((n): n is number => Number.isInteger(n)) : EMPTY;
    } catch {
      list = EMPTY;
    }
  }
  return list;
}

function write(next: number[]) {
  list = next.slice(0, MAX);
  try {
    raw = JSON.stringify(list);
    localStorage.setItem(KEY, raw);
  } catch {}
  listeners.forEach((l) => l());
}

export function toggleFavorite(no: number) {
  const now = read();
  write(now.includes(no) ? now.filter((n) => n !== no) : [no, ...now]);
}

export function removeFavorites(nos: number[]) {
  write(read().filter((n) => !nos.includes(n)));
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb); // diğer sekmeler
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

/** Favori ilan numaraları, en son eklenen önce. Sunucuda ve ilk çizimde null (henüz bilinmiyor). */
export function useFavorites(): number[] | null {
  return useSyncExternalStore<number[] | null>(subscribe, read, () => null);
}
