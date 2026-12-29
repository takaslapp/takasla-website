"use client";

import { useEffect } from "react";

type Gtag = (command: "event", name: string, params: Record<string, string>) => void;

/** Tıklanan bağlantının ölçüm adı. data-olay verilmişse o, yoksa adresten anlaşılır. */
function eventFor(a: HTMLAnchorElement): { name: string; magaza?: string } | null {
  if (a.dataset.olay) return { name: a.dataset.olay };
  const href = a.getAttribute("href") ?? "";
  if (href.startsWith("https://apps.apple.com/")) return { name: "magaza_tikla", magaza: "app_store" };
  if (href.startsWith("https://play.google.com/")) return { name: "magaza_tikla", magaza: "google_play" };
  if (href.startsWith("https://wa.me/")) return { name: "whatsapp_paylas" };
  if (href === "/indir") return { name: "ilan_ver" };
  return null;
}

/**
 * Teklif, mağaza, "İlan ver" ve WhatsApp tıklamalarını Google Analytics'e bildirir.
 * gtag yalnızca ziyaretçi analiz çerezlerini kabul ettiyse vardır (bkz. CookieBanner); yoksa hiçbir şey
 * kaydedilmez ve gönderilmez. Kişisel bilgi eklenmez.
 */
export default function ClickTracking() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const gtag = (window as unknown as { gtag?: Gtag }).gtag;
      if (typeof gtag !== "function") return;
      const a = (e.target as Element | null)?.closest?.("a");
      const event = a && eventFor(a);
      if (!event) return;
      gtag("event", event.name, {
        sayfa_turu: window.location.pathname.split("/")[1] || "ana-sayfa",
        yer: a.dataset.yer || (a.closest("header") ? "ust-menu" : a.closest("footer") ? "altbilgi" : "sayfa"),
        ...(event.magaza ? { magaza: event.magaza } : {}),
        transport_type: "beacon",
      });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
