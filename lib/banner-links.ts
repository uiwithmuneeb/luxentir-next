export function normalizeBannerLink(
  value: unknown
): string | null {
  if (value === undefined || value === null) {
    return "";
  }

  if (typeof value !== "string") {
    return null;
  }

  const link = value.trim();

  if (!link) {
    return "";
  }

  if (/[\u0000-\u001F\u007F\\]/.test(link)) {
    return null;
  }

  const isRelative =
    link.startsWith("/") && !link.startsWith("//");

  const isAbsolute = /^https:\/\//i.test(link);

  if (!isRelative && !isAbsolute) {
    return null;
  }

  try {
    const url = new URL(link, "https://luxentir.com");

    const allowedOrigins = [
      "https://luxentir.com",
      "https://www.luxentir.com",
    ];

    if (
      !allowedOrigins.includes(url.origin) ||
      url.username ||
      url.password ||
      url.pathname.startsWith("//")
    ) {
      return null;
    }

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}