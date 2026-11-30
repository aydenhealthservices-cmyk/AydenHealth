import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthPage } from "@/components/auth-pages";
import { supabase } from "@/integrations/supabase/client";
import { SHARE_STORY_DESTINATION } from "@/lib/member-action";

const authState = vi.hoisted(() => ({
  user: null as { id: string } | null,
  loading: false,
  passwordRecovery: false,
  clearPasswordRecovery: vi.fn(),
}));

vi.mock("@tanstack/react-router", () => ({
  Link: () => null,
  useNavigate: () => vi.fn(),
}));

vi.mock("@/components/site-header", () => ({ SiteHeader: () => null }));
vi.mock("@/components/site-footer", () => ({ SiteFooter: () => null }));
vi.mock("@/contexts/use-auth", () => ({
  useAuth: () => authState,
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      resetPasswordForEmail: vi.fn(),
      updateUser: vi.fn(),
    },
  },
}));

describe("authentication pages", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authState.user = null;
    authState.loading = false;
    authState.passwordRecovery = false;
    vi.mocked(supabase.auth.signUp).mockResolvedValue({
      data: { user: null, session: null },
      error: null,
    });
    vi.mocked(supabase.auth.resetPasswordForEmail).mockResolvedValue({
      data: {},
      error: null,
    });
  });

  it.each(["login", "register"] as const)(
    "keeps email/password authentication available on the %s page without Google sign-in",
    (kind) => {
      render(<AuthPage kind={kind} />);

      expect(
        screen.queryByRole("button", { name: "Continue with Google" }),
      ).not.toBeInTheDocument();
      expect(screen.getByLabelText("Email")).toBeInTheDocument();
      expect(screen.getByLabelText("Password")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: kind === "login" ? "Sign in" : "Create account" }),
      ).toBeInTheDocument();
    },
  );

  it("still submits email/password login", async () => {
    window.history.replaceState({}, "", "/login");
    render(<AuthPage kind="login" />);
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "patient@example.test" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "safe-password-123" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: "patient@example.test",
        password: "safe-password-123",
      });
    });
  });

  it("explains when Google is not enabled for the Supabase project", async () => {
    window.history.replaceState(
      {},
      "",
      "/login?oauth=google&error_description=Unsupported%20provider%3A%20provider%20is%20not%20enabled",
    );
    render(<AuthPage kind="login" />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Google sign-in is not enabled for the Supabase project this app reached.",
    );
  });

  it("returns ordinary email verification to the current app account page", async () => {
    window.history.replaceState({}, "", "/register");
    render(<AuthPage kind="register" />);
    fireEvent.change(screen.getByLabelText("Display name"), {
      target: { value: "Patient One" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "patient@example.test" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "safe-password-123" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => {
      expect(supabase.auth.signUp).toHaveBeenCalledWith(
        expect.objectContaining({
          email: "patient@example.test",
          options: expect.objectContaining({
            emailRedirectTo: `${window.location.origin}/account`,
          }),
        }),
      );
    });
  });

  it("keeps the Share Your Story destination through email confirmation", async () => {
    window.history.replaceState(
      {},
      "",
      `/register?next=${encodeURIComponent(SHARE_STORY_DESTINATION)}`,
    );
    render(<AuthPage kind="register" />);
    fireEvent.change(screen.getByLabelText("Display name"), {
      target: { value: "Patient One" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "patient@example.test" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "safe-password-123" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => {
      expect(supabase.auth.signUp).toHaveBeenCalledWith(
        expect.objectContaining({
          options: expect.objectContaining({
            emailRedirectTo: `${window.location.origin}/account?returnTo=share-your-experience`,
          }),
        }),
      );
    });
  });

  it("sends password recovery back to the current app origin", async () => {
    window.history.replaceState({}, "", "/forgot-password");
    render(<AuthPage kind="forgot" />);
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "patient@example.test" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));

    await waitFor(() => {
      expect(supabase.auth.resetPasswordForEmail).toHaveBeenCalledWith("patient@example.test", {
        redirectTo: `${window.location.origin}/update-password`,
      });
    });
  });

  it("does not show the new-password form without a recovery session", () => {
    window.history.replaceState({}, "", "/update-password");
    render(<AuthPage kind="update" />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "This password reset link is invalid or expired.",
    );
    expect(screen.getByRole("link", { name: "Request another reset email" })).toHaveAttribute(
      "href",
      "/forgot-password",
    );
    expect(screen.queryByLabelText("New password")).not.toBeInTheDocument();
  });

  it("shows the new-password form after Supabase reports password recovery", () => {
    authState.user = { id: "member-id" };
    authState.passwordRecovery = true;
    window.history.replaceState({}, "", "/update-password");
    render(<AuthPage kind="update" />);

    expect(screen.getByLabelText("New password")).toBeInTheDocument();
  });
});
