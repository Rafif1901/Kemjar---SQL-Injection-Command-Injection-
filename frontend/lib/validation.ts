export const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,50}$/;
export const NAME_REGEX = /^[a-zA-Z0-9\s.-]{1,100}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const IPV4_REGEX =
  /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;

const HOSTNAME_REGEX =
  /^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)*[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;

function isValidIPv6(host: string): boolean {
  if (!host.includes(":") || host.includes(":::")) return false;
  if (!/^[0-9a-fA-F:]+$/.test(host)) return false;
  const doubleColons = host.split("::").length - 1;
  if (doubleColons > 1) return false;
  const groups = host.split(":").filter((g) => g.length > 0);
  if (doubleColons === 0 && groups.length !== 8) return false;
  if (doubleColons === 1 && groups.length > 7) return false;
  return groups.every((g) => g.length <= 4);
}

export function isValidHost(raw: string): boolean {
  const host = raw.trim();
  if (!host || host.length > 253 || host.startsWith("-")) return false;
  if (/^[0-9.]+$/.test(host)) return IPV4_REGEX.test(host);
  return isValidIPv6(host) || HOSTNAME_REGEX.test(host);
}

export function isValidSearchTerm(raw: string): boolean {
  const term = raw.trim();
  return term.length > 0 && NAME_REGEX.test(term) && !term.includes("--");
}
