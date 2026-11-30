import { describe, expect, it } from "vitest";
import { whatsappUrlFor } from "@/lib/clinic";
import {
  authOAuthRedirectUrl,
  authPathWithNext,
  getAllowedAuthDestination,
  isAllowedWhatsAppTarget,
  SHARE_STORY_DESTINATION,
} from "@/lib/member-action";

describe("WhatsApp contact links", () => {
  it("opens Ayden's number with the selected link context in the message", () => {
    const message = "Hello Ayden Health Services! I would like to order or ask about: ";
    const url = new URL(whatsappUrlFor(message));

    expect(url.origin + url.pathname).toBe("https://wa.me/2347038354743");
    expect(url.searchParams.get("text")).toBe(message);
  });

  it("only accepts the clinic WhatsApp destination for post-login navigation", () => {
    expect(isAllowedWhatsAppTarget(whatsappUrlFor("Hello"))).toBe(true);
    expect(isAllowedWhatsAppTarget("https://example.com/")).toBe(false);
    expect(isAllowedWhatsAppTarget("https://wa.me/2340000000000?text=Hello")).toBe(false);
    expect(
      isAllowedWhatsAppTarget("https://wa.me/2347038354743?redirect=https://example.com"),
    ).toBe(false);
  });

  it("allows only the review form and existing clinic WhatsApp destinations after auth", () => {
    expect(getAllowedAuthDestination(SHARE_STORY_DESTINATION)).toBe(SHARE_STORY_DESTINATION);
    expect(getAllowedAuthDestination(whatsappUrlFor("Hello"))).toBe(whatsappUrlFor("Hello"));
    expect(getAllowedAuthDestination("/account")).toBeNull();
    expect(getAllowedAuthDestination("/admin")).toBeNull();
    expect(getAllowedAuthDestination("https://example.com/")).toBeNull();
  });

  it("preserves only approved destinations in authentication links", () => {
    expect(authPathWithNext("/register", SHARE_STORY_DESTINATION)).toBe(
      "/register?next=%2Faccount%23share-your-experience",
    );
    expect(authPathWithNext("/login", "https://example.com/")).toBe("/login");
  });

  it("builds Google OAuth return URLs with only approved next destinations", () => {
    expect(authOAuthRedirectUrl("http://localhost:8081", "/login", SHARE_STORY_DESTINATION)).toBe(
      "http://localhost:8081/login?oauth=google&next=%2Faccount%23share-your-experience",
    );
    expect(authOAuthRedirectUrl("http://localhost:8081", "/register", "https://example.com")).toBe(
      "http://localhost:8081/register?oauth=google",
    );
  });
});
