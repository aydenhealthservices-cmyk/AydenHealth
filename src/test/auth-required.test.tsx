import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthRequired } from "@/components/auth-required";
import { supabase } from "@/integrations/supabase/client";

const authState = vi.hoisted(() => ({
  user: { id: "admin-user-id" } as { id: string } | null,
  loading: false,
  navigate: vi.fn(),
}));

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: import("react").ReactNode }) => <a>{children}</a>,
  useNavigate: () => authState.navigate,
}));
vi.mock("@/contexts/use-auth", () => ({
  useAuth: () => authState,
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { rpc: vi.fn() },
}));

describe("admin route protection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authState.user = { id: "admin-user-id" };
    authState.loading = false;
    vi.mocked(supabase.rpc).mockResolvedValue({ data: true, error: null });
  });

  afterEach(() => cleanup());

  it("checks the signed-in user's admin role and allows access", async () => {
    render(
      <AuthRequired adminOnly>
        <p>Admin dashboard</p>
      </AuthRequired>,
    );

    expect(await screen.findByText("Admin dashboard")).toBeInTheDocument();
    expect(supabase.rpc).toHaveBeenCalledWith("has_role", {
      _user_id: "admin-user-id",
      _role: "admin",
    });
  });

  it("redirects a signed-in non-admin to the member account", async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({ data: false, error: null });
    render(
      <AuthRequired adminOnly>
        <p>Admin dashboard</p>
      </AuthRequired>,
    );

    await waitFor(() => {
      expect(authState.navigate).toHaveBeenCalledWith({ to: "/account", replace: true });
    });
    expect(screen.queryByText("Admin dashboard")).not.toBeInTheDocument();
  });

  it("shows a retryable error instead of treating a role-check failure as denial", async () => {
    vi.mocked(supabase.rpc)
      .mockResolvedValueOnce({
        data: null,
        error: { message: "Role function unavailable" } as never,
      })
      .mockResolvedValueOnce({ data: true, error: null });
    render(
      <AuthRequired adminOnly>
        <p>Admin dashboard</p>
      </AuthRequired>,
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't verify administrator access. Role function unavailable",
    );
    expect(authState.navigate).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Admin dashboard")).toBeInTheDocument();
  });
});
