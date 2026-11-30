import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useAuth } from "@/contexts/use-auth";
import { supabase } from "@/integrations/supabase/client";
import {
  authPathWithNext as buildAuthPathWithNext,
  getAllowedAuthDestination,
  SHARE_STORY_DESTINATION,
} from "@/lib/member-action";

type AuthPageKind = "login" | "register" | "forgot" | "update";

function getOAuthErrorMessage(message: string) {
  if (/unsupported provider.*not enabled/i.test(message)) {
    return "Google sign-in is not enabled for the Supabase project this app reached. Check that the app is using the intended project, then enable Google under Authentication > Sign In / Providers.";
  }
  return message;
}

function getSafeNext() {
  if (typeof window === "undefined") return null;
  const target = new URLSearchParams(window.location.search).get("next");
  return getAllowedAuthDestination(target);
}

function authPathWithNext(path: string) {
  return buildAuthPathWithNext(path, getSafeNext());
}

function AuthFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-xl flex-1 items-center px-4 py-12 sm:px-6">
        <div className="w-full rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
          {children}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function AuthPage({ kind }: { kind: AuthPageKind }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const { user, loading, passwordRecovery, clearPasswordRecovery } = useAuth();
  const navigate = useNavigate();
  const recoveryReady = passwordRecovery && Boolean(user) && !loading;
  const title = {
    login: "Welcome back",
    register: "Create your member account",
    forgot: "Reset your password",
    update: "Choose a new password",
  }[kind];

  function continueAfterAuth() {
    const next = getSafeNext();
    if (next) window.location.assign(next);
    else void navigate({ to: "/account", replace: true });
  }

  useEffect(() => {
    if (kind !== "login" && kind !== "register") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("oauth") !== "google") return;
    const oauthError = params.get("error_description") ?? params.get("error");
    if (oauthError) {
      setError(getOAuthErrorMessage(oauthError));
      setBusy(false);
      return;
    }
    if (loading || !user) return;
    continueAfterAuth();
    // Continue only after a Google OAuth redirect has restored a session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, loading, user]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const form = new FormData(event.currentTarget);
      const email = String(form.get("email") ?? "")
        .trim()
        .toLowerCase();
      const password = String(form.get("password") ?? "");

      if (kind === "login" || kind === "register") {
        if (password.length < 8) {
          setError("Password must be at least 8 characters.");
          return;
        }
        if (kind === "login") {
          const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
          if (authError) {
            setError(authError.message);
          } else {
            continueAfterAuth();
          }
        } else {
          const displayName = String(form.get("display_name") ?? "").trim();
          if (displayName.length < 2) {
            setError("Please enter your name.");
            return;
          }
          const safeNext = getSafeNext();
          const confirmationRedirect =
            typeof window === "undefined"
              ? undefined
              : safeNext === SHARE_STORY_DESTINATION
                ? `${window.location.origin}/account?returnTo=share-your-experience`
                : `${window.location.origin}/account`;
          const { data, error: authError } = await supabase.auth.signUp({
            email,
            password,
            options: {
              ...(confirmationRedirect ? { emailRedirectTo: confirmationRedirect } : {}),
              data: {
                display_name: displayName,
                phone: String(form.get("phone") ?? "").trim() || null,
                newsletter_opt_in: form.get("newsletter_opt_in") === "on",
              },
            },
          });
          if (authError) {
            setError(authError.message);
          } else if (data.session) {
            continueAfterAuth();
          } else {
            setMessage(
              "Account created. Check your email to confirm your address, then sign in. Your phone number is profile contact information, not OTP authentication.",
            );
          }
        }
      } else if (kind === "forgot") {
        const options =
          typeof window === "undefined"
            ? {}
            : {
                redirectTo: `${window.location.origin}${authPathWithNext("/update-password")}`,
              };
        const { error: authError } = await supabase.auth.resetPasswordForEmail(email, options);
        if (authError) setError(authError.message);
        else
          setMessage("If an account exists for that email, a password reset link is on its way.");
      } else {
        if (!recoveryReady) {
          setError("This password reset link is invalid or expired. Request a new reset email.");
          return;
        }
        const newPassword = String(form.get("new_password") ?? "");
        if (newPassword.length < 8) {
          setError("Password must be at least 8 characters.");
        } else {
          const { error: authError } = await supabase.auth.updateUser({ password: newPassword });
          if (authError) setError(authError.message);
          else {
            clearPasswordRecovery();
            setMessage("Password updated. You can continue to your member account.");
            continueAfterAuth();
          }
        }
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : String(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthFrame>
      <p className="text-xs font-semibold tracking-[0.3em] text-primary uppercase">
        Ayden Health Services
      </p>
      <h1 className="mt-2 font-display text-3xl text-foreground">{title}</h1>
      {user && kind !== "update" && (
        <p className="mt-3 text-sm text-muted-foreground">
          You are already signed in.{" "}
          <Link to="/account" className="text-primary underline">
            Open your account
          </Link>
          .
        </p>
      )}
      {kind === "register" && (
        <p className="mt-2 text-sm text-muted-foreground">
          Create a secure account using your email and password. Phone is optional profile contact
          information and is not used for OTP sign-in.
        </p>
      )}
      {kind === "update" && (
        <p className="mt-2 text-sm text-muted-foreground">
          Use the password reset link sent to your email to choose a new password.
        </p>
      )}
      {kind === "update" && loading && (
        <p role="status" className="mt-4 text-sm text-muted-foreground">
          Checking your password reset link…
        </p>
      )}
      {kind === "update" && !loading && !recoveryReady && (
        <p role="alert" className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          This password reset link is invalid or expired.{" "}
          <a href={authPathWithNext("/forgot-password")} className="underline">
            Request another reset email
          </a>
          .
        </p>
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="mt-4 rounded-xl bg-secondary/60 p-3 text-sm text-foreground">
          {message}
        </p>
      )}
      {(kind !== "update" || recoveryReady) && (
        <form className="mt-6 space-y-4" onSubmit={submit}>
          {kind === "register" && (
            <>
              <label className="block text-sm font-medium">
                Display name
                <input
                  name="display_name"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2.5"
                />
              </label>
              <label className="block text-sm font-medium">
                Phone (optional)
                <input
                  name="phone"
                  type="tel"
                  maxLength={40}
                  autoComplete="tel"
                  className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2.5"
                />
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input name="newsletter_opt_in" type="checkbox" />
                Send me occasional health and clinic updates
              </label>
            </>
          )}
          {kind !== "update" && (
            <label className="block text-sm font-medium">
              Email
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2.5"
              />
            </label>
          )}
          {(kind === "login" || kind === "register") && (
            <label className="block text-sm font-medium">
              Password
              <span className="relative mt-1 block">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete={kind === "login" ? "current-password" : "new-password"}
                  className="w-full rounded-xl border border-input bg-background px-3 py-2.5 pr-12"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((shown) => !shown)}
                  className="absolute inset-y-0 right-3 inline-flex items-center text-muted-foreground"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </span>
            </label>
          )}
          {kind === "update" && (
            <label className="block text-sm font-medium">
              New password
              <span className="relative mt-1 block">
                <input
                  name="new_password"
                  type={showNewPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-input bg-background px-3 py-2.5 pr-12"
                />
                <button
                  type="button"
                  aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                  aria-pressed={showNewPassword}
                  onClick={() => setShowNewPassword((shown) => !shown)}
                  className="absolute inset-y-0 right-3 inline-flex items-center text-muted-foreground"
                >
                  {showNewPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </span>
            </label>
          )}
          <button
            disabled={busy}
            className="w-full rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            {busy
              ? "Please wait…"
              : kind === "login"
                ? "Sign in"
                : kind === "register"
                  ? "Create account"
                  : kind === "forgot"
                    ? "Send reset link"
                    : "Update password"}
          </button>
        </form>
      )}
      <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm">
        {kind === "login" && (
          <>
            <a href={authPathWithNext("/forgot-password")} className="text-primary underline">
              Forgot password?
            </a>
            <a href={authPathWithNext("/register")} className="text-primary underline">
              Create an account
            </a>
          </>
        )}
        {kind === "register" && (
          <a href={authPathWithNext("/login")} className="text-primary underline">
            Already a member? Sign in
          </a>
        )}
        {(kind === "forgot" || kind === "update") && (
          <a href={authPathWithNext("/login")} className="text-primary underline">
            Return to sign in
          </a>
        )}
      </div>
    </AuthFrame>
  );
}
