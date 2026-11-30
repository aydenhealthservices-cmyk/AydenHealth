import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/use-auth";

export function AuthRequired({
  children,
  adminOnly = false,
}: {
  children: ReactNode;
  adminOnly?: boolean;
}) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [adminStatus, setAdminStatus] = useState<
    "not-required" | "checking" | "allowed" | "denied" | "error"
  >(adminOnly ? "checking" : "not-required");
  const [checkedUserId, setCheckedUserId] = useState<string | null>(null);
  const [adminError, setAdminError] = useState("");
  const [checkVersion, setCheckVersion] = useState(0);
  const userId = user?.id;

  useEffect(() => {
    let active = true;
    if (!adminOnly) {
      setAdminStatus("not-required");
      setCheckedUserId(null);
      return () => {
        active = false;
      };
    }
    if (!userId) {
      setAdminStatus("checking");
      setCheckedUserId(null);
      return () => {
        active = false;
      };
    }

    setAdminStatus("checking");
    setCheckedUserId(null);
    setAdminError("");
    void Promise.resolve(supabase.rpc("has_role", { _user_id: userId, _role: "admin" }))
      .then(({ data, error }) => {
        if (!active) return;
        setCheckedUserId(userId);
        if (error) {
          console.error("Failed to verify administrator access.", error);
          setAdminError(error.message);
          setAdminStatus("error");
        } else {
          setAdminStatus(data === true ? "allowed" : "denied");
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        setCheckedUserId(userId);
        const message = error instanceof Error ? error.message : String(error);
        console.error("Failed to verify administrator access.", error);
        setAdminError(message);
        setAdminStatus("error");
      });

    return () => {
      active = false;
    };
  }, [adminOnly, checkVersion, userId]);

  useEffect(() => {
    if (!loading && !user) {
      void navigate({ to: "/login", replace: true });
    } else if (user && adminOnly && adminStatus === "denied" && checkedUserId === user.id) {
      void navigate({ to: "/account", replace: true });
    }
  }, [adminOnly, adminStatus, checkedUserId, loading, navigate, user]);

  if (adminOnly && user && adminStatus === "error" && checkedUserId === user.id) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 px-4 text-center text-sm text-muted-foreground">
        <p role="alert">We couldn't verify administrator access. {adminError}</p>
        <button
          type="button"
          onClick={() => setCheckVersion((version) => version + 1)}
          className="rounded-full border border-border px-4 py-2 font-semibold text-foreground"
        >
          Try again
        </button>
      </div>
    );
  }

  if (loading || !user || (adminOnly && (adminStatus !== "allowed" || checkedUserId !== user.id))) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center px-4 text-center text-sm text-muted-foreground">
        {loading ||
        (user &&
          (adminStatus === "checking" || adminStatus === "denied" || checkedUserId !== user.id)) ? (
          <p>Loading your account…</p>
        ) : (
          <p>
            Sign in to continue.{" "}
            <Link to="/login" className="font-semibold text-primary underline">
              Go to sign in
            </Link>
          </p>
        )}
      </div>
    );
  }

  return <>{children}</>;
}
