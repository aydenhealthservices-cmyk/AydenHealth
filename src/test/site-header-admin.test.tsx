import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SiteHeader } from "@/components/site-header";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    children,
    onClick,
  }: {
    to: string;
    children: import("react").ReactNode;
    onClick?: () => void;
  }) => (
    <a href={to} onClick={onClick}>
      {children}
    </a>
  ),
  useRouterState: ({ select }: { select: (state: { location: { pathname: string } }) => string }) =>
    select({ location: { pathname: "/" } }),
}));

describe("public site navigation", () => {
  afterEach(() => cleanup());

  it("shows marketing navigation and direct WhatsApp contact without account controls", () => {
    render(<SiteHeader />);

    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Services" })).toHaveAttribute("href", "/services");
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
    expect(screen.getByRole("link", { name: "Visit Us" })).toHaveAttribute("href", "/contact");
    expect(screen.getByRole("link", { name: "Book a Consultation" }).getAttribute("href")).toMatch(
      /^https:\/\/wa\.me\/2347038354743\?text=/,
    );
    expect(screen.queryByRole("link", { name: "Admin" })).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /sign in|register|my account/i }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Sign out" })).not.toBeInTheDocument();
  });
});
