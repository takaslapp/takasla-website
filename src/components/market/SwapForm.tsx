import { TAKAS_TOPICS } from "@/lib/takas-topics";

/** "Bende … var, … istiyorum" formu. JavaScript gerektirmez. */
export default function SwapForm({ have = "", want = "" }: { have?: string; want?: string }) {
  const input =
    "mt-1 h-12 w-full min-w-0 rounded-lg border border-line bg-white px-3 text-base outline-none! placeholder:text-muted focus:border-ink";
  return (
    <form action="/eslestir" method="get" className="grid gap-3 sm:grid-cols-[1fr_auto_1fr_auto] sm:items-end">
      <label className="min-w-0 text-sm font-medium">
        Bende bu var
        <input name="var" defaultValue={have} list="takas-urunleri" maxLength={80} autoComplete="off" placeholder="Örn. laptop" className={input} />
      </label>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="mx-auto rotate-90 text-link sm:mb-3.5 sm:rotate-0">
        <path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" />
      </svg>
      <label className="min-w-0 text-sm font-medium">
        Bunu istiyorum
        <input name="istiyorum" defaultValue={want} list="takas-urunleri" maxLength={80} autoComplete="off" placeholder="Örn. PS5" className={input} />
      </label>
      <button type="submit" className="h-12 cursor-pointer rounded-lg bg-ink px-6 text-sm font-semibold text-white hover:bg-black">
        Eşleştir
      </button>
      <datalist id="takas-urunleri">
        {TAKAS_TOPICS.map((t) => (
          <option key={t.slug} value={t.name} />
        ))}
      </datalist>
    </form>
  );
}
