import { appStoreLink, playStoreLink } from "@/lib/store-links";

/** Apple'ın resmi "App Store'dan İndirin" rozeti (Apple Marketing Tools üzerinden). */
const APP_STORE_BADGE =
  "https://toolbox.marketingtools.apple.com/api/v2/badges/download-on-the-app-store/black/tr-tr?releaseDate=1758844800";

export function AppStoreBadge({ height = 40, source }: { height?: number; source?: string }) {
  return (
    <a href={appStoreLink(source)} target="_blank" rel="noopener noreferrer" className="inline-block shrink-0">
      <img
        src={APP_STORE_BADGE}
        alt="App Store'dan İndirin"
        height={height}
        width={Math.round(height * 3)}
        style={{ height, width: "auto" }}
      />
    </a>
  );
}

/** Google'ın resmi "Google Play'den alın" rozeti. */
const GOOGLE_PLAY_BADGE = "https://play.google.com/intl/en_us/badges/static/images/badges/tr_badge_web_generic.png";

export function GooglePlayBadge({ height = 40, source, campaign }: { height?: number; source?: string; campaign?: string }) {
  // Resmi rozet görselinde kenar boşluğu var; App Store rozetiyle aynı boyda görünmesi için büyütülüp kırpılır.
  const imgH = Math.round(height * 1.45);
  return (
    <a href={playStoreLink(source, campaign)} target="_blank" rel="noopener noreferrer" className="inline-block shrink-0">
      <span className="inline-block overflow-hidden rounded-[7px]" style={{ height, width: Math.round(height * 3.37) }}>
        <img
          src={GOOGLE_PLAY_BADGE}
          alt="Google Play'den alın"
          height={imgH}
          width={Math.round(imgH * 3.87)}
          style={{ height: imgH, width: "auto", maxWidth: "none", margin: `${-(imgH - height) / 2}px 0 0 ${-Math.round(height * 0.2)}px` }}
        />
      </span>
    </a>
  );
}

/** App Store ve Google Play rozetleri yan yana. */
export function StoreBadges({ height = 40, className = "" }: { height?: number; className?: string }) {
  return (
    <div className={`flex-wrap items-center gap-2.5 ${className || "flex"}`}>
      <AppStoreBadge height={height} />
      <GooglePlayBadge height={height} />
    </div>
  );
}

export function InstagramIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.25" />
      <circle cx="17.6" cy="6.4" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function XIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  );
}

export function LinkedInIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="4" />
      <path d="M7.75 10.75v5.75" />
      <circle cx="7.75" cy="7.4" r="1.1" fill="currentColor" stroke="none" />
      <path d="M11.5 16.5v-5.75M11.5 13.25c0-1.55 1.05-2.5 2.4-2.5s2.35.95 2.35 2.5v3.25" />
    </svg>
  );
}
