/**
 * Shared, Edge-compatible gate for the private Dragon Vault route.
 * The feature is available only after an explicit enable flag and a valid
 * HTTPS origin on a DNS hostname (never an IP literal or localhost).
 */
export function isVaultPublicOriginConfigured(): boolean {
  if (process.env.DRAGON_VAULT_ENABLED !== "true") return false;

  const configuredOrigin = process.env.DRAGON_VAULT_PUBLIC_ORIGIN?.trim();
  if (!configuredOrigin) return false;

  try {
    const origin = new URL(configuredOrigin);
    const hostname = origin.hostname.toLowerCase();
    const labels = hostname.split(".");
    const validDnsHostname = labels.length >= 2 && labels.every((label) =>
      label.length >= 1
      && label.length <= 63
      && /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(label)
    );

    return origin.protocol === "https:"
      && !origin.username
      && !origin.password
      && !origin.search
      && !origin.hash
      && origin.pathname === "/"
      && validDnsHostname
      && /[a-z]/i.test(labels[labels.length - 1] ?? "");
  } catch {
    return false;
  }
}
