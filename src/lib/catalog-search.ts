const digitMap: Record<string, string> = {
  "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4",
  "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9",
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
  "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
};

const persianAliases: Array<[RegExp, string]> = [
  [/آیفون|ایفون/g, "iphone"],
  [/اپل/g, "apple"],
  [/سامسونگ/g, "samsung"],
  [/شیائومی|شیاومی/g, "xiaomi"],
  [/ردمی/g, "redmi"],
  [/پلی\s*استیشن/g, "playstation"],
  [/ایکس\s*باکس/g, "xbox"],
  [/لنوو/g, "lenovo"],
  [/ایسوس/g, "asus"],
  [/گیگابایت/g, "gigabyte"],
  [/اینتل/g, "intel"],
  [/ای\s*ام\s*دی/g, "amd"],
];

export function normalizeCatalogSearch(value: string): string {
  let normalized = value.normalize("NFKC").toLocaleLowerCase("en-US");
  normalized = normalized
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[۰-۹٠-٩]/g, (digit) => digitMap[digit] ?? digit)
    .replace(/[\u200c\u200e\u200f\u0640]/g, " ");

  for (const [pattern, replacement] of persianAliases) {
    normalized = normalized.replace(pattern, replacement);
  }

  return normalized
    .replace(/([a-z])([0-9])/g, "$1 $2")
    .replace(/([0-9])([a-z])/g, "$1 $2")
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function catalogSearchTokens(query: string): string[] {
  return [...new Set(normalizeCatalogSearch(query).split(" ").filter(Boolean))];
}

export function catalogSearchScore(query: string, searchableValues: Array<string | null | undefined>): number {
  const tokens = catalogSearchTokens(query);
  if (!tokens.length) return 0;
  const corpus = normalizeCatalogSearch(searchableValues.filter(Boolean).join(" "));
  return tokens.reduce((score, token) => score + (corpus.includes(token) ? 1 : 0), 0);
}

export function matchesCatalogSearch(query: string, searchableValues: Array<string | null | undefined>): boolean {
  const tokens = catalogSearchTokens(query);
  if (!tokens.length) return true;
  const corpus = normalizeCatalogSearch(searchableValues.filter(Boolean).join(" "));
  return tokens.every((token) => corpus.includes(token));
}
