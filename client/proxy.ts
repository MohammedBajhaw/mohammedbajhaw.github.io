import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, LOCALES, LOCALE_COOKIE, isLocale, type Locale } from "@/lib/i18n/config";

const LEGACY_PATHS: Record<string, string> = {
  "/projects/autonomous-medical-search-rescue-robot": "/projects/offline-multi-sensor-ai-payload-for-usar",
  "/publications/2": "/publications/6aff742530839dbff66d07b5",
};

/** Pick the visitor's locale: saved choice first, then the browser's Accept-Language, then English. */
function preferredLocale(request: NextRequest): Locale {
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(saved)) return saved;

  const header = request.headers.get("accept-language") ?? "";
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { base: tag.toLowerCase().split("-")[0], q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const { base } of ranked) if (isLocale(base)) return base;
  return DEFAULT_LOCALE;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const matchedLocale = LOCALES.find((locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`));
  const rest = matchedLocale ? pathname.slice(matchedLocale.length + 1) || "/" : pathname;
  const normalizedRest = rest.length > 1 ? rest.replace(/\/+$/, "") : rest;
  const mappedRest = LEGACY_PATHS[normalizedRest];

  if (matchedLocale && !mappedRest) return;

  const targetLocale = matchedLocale ?? preferredLocale(request);
  const targetRest = mappedRest ?? rest;
  const url = request.nextUrl.clone();
  url.pathname = `/${targetLocale}${targetRest === "/" ? "" : targetRest}`;

  // Use 301 so search engines permanently consolidate legacy unprefixed/renamed URLs into localized canonicals.
  return NextResponse.redirect(url, {
    status: 301,
    headers: {
      "Cache-Control": "private, no-store",
      Vary: "Accept-Language, Cookie",
    },
  });
}

export const config = {
  // Skip Next internals, metadata routes and any file with an extension (images, fonts, PDFs).
  matcher: ["/((?!_next|api|admin|uploads|robots.txt|sitemap.xml|.*\\..*).*)"],
};
