import type { Item } from "./types";

export function normalizeUrl(raw: string): URL {
  const trimmed = raw.trim();
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  return new URL(withScheme);
}

export function canonicalUrlKey(url: URL): string {
  const host = url.host.toLowerCase().replace(/^www\.(?=[^:]+\.)/, "");
  const pathname = url.pathname.replace(/\/+$/, "");
  return `${host}${pathname}`;
}

export function hasDuplicateUrl(items: readonly Pick<Item, "url">[], target: URL): boolean {
  const targetKey = canonicalUrlKey(target);
  return items.some((item) => {
    try {
      return canonicalUrlKey(normalizeUrl(item.url)) === targetKey;
    } catch {
      return false;
    }
  });
}
