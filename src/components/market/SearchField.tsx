"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Suggestion } from "@/lib/search";

/** Arama kutusunda sırayla gösterilen popüler takas aramaları. */
const TERMS = ["iPhone", "PlayStation 5", "Bisiklet", "Bebek arabası"];
const INTERVAL = 2600;
const LIST_ID = "site-search-oneriler";

/**
 * Arama kutusu: boşken "Ne takaslamak istiyorsun?" ve popüler eşyaları aşağıdan yukarı
 * kayan bir animasyonla dönüşümlü gösterir. Yazarken ürün, kategori, şehir ve ilan önerir;
 * öneriler ok tuşlarıyla da seçilir. Enter her zaman normal aramayı çalıştırır.
 */
export default function SearchField({ defaultValue = "" }: { defaultValue?: string }) {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);
  const [focused, setFocused] = useState(false);
  const [index, setIndex] = useState(-1); // -1: ilk ifade
  const [items, setItems] = useState<Suggestion[]>([]);
  const [selected, setSelected] = useState(-1);
  const [open, setOpen] = useState(false);
  const request = useRef<{ timer?: ReturnType<typeof setTimeout>; ctrl?: AbortController }>({});

  const show = !value && !focused;

  useEffect(() => {
    if (!show || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % TERMS.length), INTERVAL);
    return () => clearInterval(t);
  }, [show]);

  const cancel = () => {
    clearTimeout(request.current.timer);
    request.current.ctrl?.abort();
  };
  useEffect(() => cancel, []);

  const type = (text: string) => {
    setValue(text);
    setSelected(-1);
    cancel();
    const q = text.trim();
    if (q.length < 2) {
      setItems([]);
      setOpen(false);
      return;
    }
    request.current.timer = setTimeout(async () => {
      const ctrl = new AbortController();
      request.current.ctrl = ctrl;
      try {
        const res = await fetch(`/api/oneri?q=${encodeURIComponent(q)}`, { signal: ctrl.signal });
        if (!res.ok) return;
        const data: { items: Suggestion[] } = await res.json();
        setItems(data.items);
        setOpen(true);
      } catch {} // öneri gelmezse arama yine çalışır
    }, 180);
  };

  const close = () => {
    cancel();
    setOpen(false);
    setSelected(-1);
  };

  const text = index < 0 ? null : TERMS[index];
  const expanded = open && focused && items.length > 0;

  return (
    <div className="relative min-w-0 flex-1">
      <input
        id="site-search"
        name="q"
        type="search"
        autoComplete="off"
        role="combobox"
        aria-expanded={expanded}
        aria-controls={LIST_ID}
        aria-autocomplete="list"
        aria-activedescendant={expanded && selected >= 0 ? `${LIST_ID}-${selected}` : undefined}
        value={value}
        onChange={(e) => type(e.target.value)}
        onFocus={() => {
          setFocused(true);
          if (items.length > 0) setOpen(true);
        }}
        onBlur={() => {
          setFocused(false);
          close();
        }}
        onKeyDown={(e) => {
          if (!expanded) return;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            const step = e.key === "ArrowDown" ? 1 : -1;
            // -1 (kutunun kendisi) da sıranın bir parçası
            const n = items.length + 1;
            setSelected((s) => ((s + 1 + step + n) % n) - 1);
          } else if (e.key === "Enter" && selected >= 0) {
            e.preventDefault();
            close();
            router.push(items[selected].href);
          } else if (e.key === "Escape") {
            e.preventDefault();
            close();
          }
        }}
        placeholder={focused ? "Ne takaslamak istiyorsun?" : ""}
        className="h-10 w-full min-w-0 rounded-l-lg border border-r-0 border-line bg-surface px-3 text-base outline-none! placeholder:text-muted focus:border-ink focus:bg-white focus-visible:outline-none sm:text-sm"
      />
      {show && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-3 right-2 flex items-center overflow-hidden text-base text-muted sm:text-sm"
        >
          {text === null ? (
            <span key="ilk" className="search-hint-in truncate">
              Ne takaslamak istiyorsun?
            </span>
          ) : (
            <span key={text} className="search-hint-in truncate">
              <span className="hidden sm:inline">Takasla&apos;da ara: </span>
              <span className="font-medium text-ink">{text}</span>
            </span>
          )}
        </span>
      )}
      <ul
        id={LIST_ID}
        role="listbox"
        aria-label="Arama önerileri"
        hidden={!expanded}
        className="absolute left-0 right-0 top-11 z-50 min-w-[16rem] overflow-hidden rounded-lg border border-line bg-white py-1 text-sm shadow-lg"
      >
        {expanded &&
          items.map((s, i) => (
            <li
              key={s.href}
              id={`${LIST_ID}-${i}`}
              role="option"
              aria-selected={i === selected}
              // Tıklama tamamlanmadan kutu odağı kaybedip listeyi kapatmasın
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                close();
                router.push(s.href);
              }}
              className={`flex cursor-pointer items-center justify-between gap-3 px-3 py-2.5 hover:bg-surface ${i === selected ? "bg-surface" : ""}`}
            >
              <span className="truncate">{s.label}</span>
              <span className="shrink-0 text-xs text-muted">{s.hint}</span>
            </li>
          ))}
      </ul>
    </div>
  );
}
