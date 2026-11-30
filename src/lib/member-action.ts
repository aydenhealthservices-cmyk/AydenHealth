const WHATSAPP_ORIGIN = "https://wa.me";
const CLINIC_WHATSAPP_PATH = "/2347038354743";

export const SHARE_STORY_DESTINATION = "/account#share-your-experience";

export function isAllowedWhatsAppTarget(target: string | null | undefined) {
  if (!target) return false;
  try {
    const url = new URL(target);
    return (
      url.origin === WHATSAPP_ORIGIN &&
      url.pathname === CLINIC_WHATSAPP_PATH &&
      url.searchParams.getAll("text").length === 1 &&
      [...url.searchParams.keys()].every((key) => key === "text") &&
      url.hash === ""
    );
  } catch {
    return false;
  }
}

export function getAllowedAuthDestination(target: string | null | undefined) {
  if (target === SHARE_STORY_DESTINATION) return target;
  return isAllowedWhatsAppTarget(target) ? target : null;
}

export function authPathWithNext(path: string, target: string | null | undefined) {
  const next = getAllowedAuthDestination(target);
  return next ? `${path}?next=${encodeURIComponent(next)}` : path;
}

export function authOAuthRedirectUrl(
  origin: string,
  path: "/login" | "/register",
  target: string | null | undefined,
) {
  const redirectUrl = new URL(path, origin);
  redirectUrl.searchParams.set("oauth", "google");
  const next = getAllowedAuthDestination(target);
  if (next) redirectUrl.searchParams.set("next", next);
  return redirectUrl.toString();
}
