import * as Flags from "country-flag-icons/react/3x2";

// Matches the admin's Origin dropdown (Settings → product page →
// Specifications / Key Features → Origin) — mapped to the ISO 3166-1
// alpha-2 code country-flag-icons needs. An unlisted/custom-typed value
// just shows no flag rather than breaking.
const COUNTRY_CODES: Partial<Record<string, keyof typeof Flags>> = {
  Bangladesh: "BD",
  India: "IN",
  Thailand: "TH",
  China: "CN",
  Indonesia: "ID",
  Malaysia: "MY",
  USA: "US",
  UK: "GB",
  Germany: "DE",
  Japan: "JP",
  Pakistan: "PK",
  "Sri Lanka": "LK",
  Singapore: "SG",
  UAE: "AE",
  Myanmar: "MM",
  Cambodia: "KH",
  Vietnam: "VN",
};

// A real SVG flag, not the Unicode flag emoji — regional-indicator emoji
// only reliably render as an actual flag on phones; most desktop OS/browser
// combos show plain letters or a blank box instead. An SVG renders
// identically everywhere.
export function CountryFlag({ country, className }: { country: string; className?: string }) {
  const code = COUNTRY_CODES[country];
  const Flag = code ? Flags[code] : undefined;
  if (!Flag) return null;
  return <Flag title={country} className={className ?? "h-3 w-4 shrink-0 rounded-[2px] object-cover"} />;
}
