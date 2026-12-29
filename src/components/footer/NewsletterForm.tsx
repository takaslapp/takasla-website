"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

/** Bülten kaydı. Kişi, e-postasına gelen bağlantıyla onaylayana kadar abone sayılmaz. */
export default function NewsletterForm() {
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "sending") return;
    const form = e.currentTarget;
    const data = new FormData(form);
    setState("sending");
    setMessage("");
    try {
      const res = await fetch("/api/bulten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eposta: data.get("eposta"),
          onay: data.get("onay") === "on",
          web: data.get("web"),
          sayfa: window.location.pathname,
        }),
      });
      const result: { ok?: boolean; mesaj?: string } = await res.json();
      setMessage(result.mesaj ?? "");
      setState(result.ok ? "done" : "error");
      if (result.ok) form.reset();
    } catch {
      setMessage("Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.");
      setState("error");
    }
  };

  return (
    <form onSubmit={submit} className="mt-5 max-w-xl">
      <div className="flex items-center rounded-full bg-white p-1.5 focus-within:ring-4 focus-within:ring-brand/40">
        <label htmlFor="bulten-eposta" className="sr-only">
          E-posta adresin
        </label>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="ml-3.5 shrink-0 text-muted">
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="M4 7l8 6 8-6" />
        </svg>
        <input
          id="bulten-eposta"
          name="eposta"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder="E-posta adresin"
          className="h-11 min-w-0 flex-1 bg-transparent px-3 text-base text-ink placeholder:text-muted focus:outline-none"
        />
        <button type="submit" disabled={state === "sending"} className="h-11 shrink-0 rounded-full bg-brand px-5 text-sm font-semibold text-brand-ink hover:brightness-95 disabled:opacity-60 sm:px-7">
          {state === "sending" ? "Gönderiliyor" : "Kaydol"}
        </button>
      </div>
      {/* Botlar için tuzak alan; insanlara ve ekran okuyuculara kapalı */}
      <input type="text" name="web" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <label className="mt-3.5 flex cursor-pointer items-start gap-2.5 text-[13px] leading-relaxed text-white/75">
        <input type="checkbox" name="onay" required className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-brand" />
        <span>
          Takasla&apos;dan bülten ve duyuru e-postası almak istiyorum.{" "}
          <Link href="/kvkk-aydinlatma-metni#bulten" className="text-white underline underline-offset-2">
            Aydınlatma metni
          </Link>
        </span>
      </label>
      <p role="status" className={message ? `mt-3 text-sm font-medium leading-relaxed ${state === "error" ? "text-[#ffb4a8]" : "text-brand"}` : "sr-only"}>
        {message}
      </p>
    </form>
  );
}
