export function getWhatsAppDestination(value: string): string | null {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }

  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;

  const number = url.hostname === "wa.me"
    ? /^\/([1-9]\d{6,14})\/?$/.exec(url.pathname)?.[1]
    : (url.hostname === "api.whatsapp.com" || url.hostname === "web.whatsapp.com") && url.pathname === "/send"
      ? url.searchParams.get("phone")
      : null;

  return number && /^[1-9]\d{6,14}$/.test(number) ? `https://wa.me/${number}` : null;
}
