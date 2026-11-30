import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SiteHeader } from "@/components/site-header";
import { supabase } from "@/integrations/supabase/client";

const authState = vi.hoisted(() => ({
  user: { id: "admin-user-id" } as { id: string } | null,
}));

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
vi.mock("@/components/member-action-link", () => ({
  MemberActionLink: ({ children }: { children: import("react").ReactNode }) => <a>{children}</a>,
}));
vi.mock("@/contexts/use-auth", () => ({
  useAuth: () => ({ user: authState.user }),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { signOut: vi.fn() }, rpc: vi.fn() },
}));

describe("homepage admin navigation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authState.user = { id: "admin-user-id" };
    vi.mocked(supabase.rpc).mockResolvedValue({ data: true, error: null });
  });

  afterEach(() => cleanup());

  it("shows the admin link when the signed-in user has the admin role", async () => {
    render(<SiteHeader />);

    expect(await screen.findByRole("link", { name: "Admin" })).toHaveAttribute("href", "/admin");
    expect(supabase.rpc).toHaveBeenCalledWith("has_role", {
      _user_id: "admin-user-id",
      _role: "admin",
    });
  });

  it("does not show the admin link to an ordinary user", async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({ data: false, error: null });
    render(<SiteHeader />);

    await screen.findByRole("link", { name: "Visit Us" });
    expect(screen.queryByRole("link", { name: "Admin" })).not.toBeInTheDocument();
  });
});
