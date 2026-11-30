import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Leaf, Menu, X } from "lucide-react";
import { clinic, whatsappUrlFor } from "@/lib/clinic";
import logoAsset from "@/assets/ayden-logo.jpg";
import { MemberActionLink } from "@/components/member-action-link";
import { useAuth } from "@/contexts/use-auth";
import { supabase } from "@/integrations/supabase/client";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Visit Us" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user } = useAuth();
  const userId = user?.id;
  const close = () => setOpen(false);
  const consultationUrl = whatsappUrlFor(
    "Hello Ayden Health Services! I would like to book a consultation regarding: ",
  );

  useEffect(() => {
    let active = true;
    setIsAdmin(false);
    if (!userId)
      return () => {
        active = false;
      };

    void Promise.resolve(supabase.rpc("has_role", { _user_id: userId, _role: "admin" }))
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          console.error("Failed to verify administrator navigation access.", error);
          return;
        }
        setIsAdmin(data === true);
      })
      .catch((error: unknown) => {
        if (!active) return;
        console.error("Failed to verify administrator navigation access.", error);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  return (
    <header className="sticky top-0 z-50 border-b border-primary/15 bg-background/95 backdrop-blur">
      {/* Announcement strip */}
      <div className="bg-forest-deep text-center text-[0.72rem] tracking-[0.18em] text-forest-foreground/90 uppercase">
        <span className="inline-flex items-center gap-2 py-2">
          <Leaf className="size-3.5 text-harvest" aria-hidden />
          {clinic.strapline}
        </span>
      </div>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link to="/" onClick={close} className="flex items-center gap-2.5">
          <img
            src={logoAsset}
            alt={`${clinic.name} logo`}
            className="size-11 rounded-full border border-primary/20 object-cover"
            width={44}
            height={44}
          />
          <span className="leading-tight">
            <span className="block font-display text-xl tracking-wide text-primary">
              AYDEN<span className="text-accent-foreground">.</span>
            </span>
            <span className="block text-[0.6rem] font-medium tracking-[0.28em] text-muted-foreground uppercase">
              Health Services
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={
                "rounded-full px-4 py-2 text-sm font-medium transition-colors " +
                (pathname === l.to
                  ? "bg-secondary text-primary"
                  : "text-foreground/80 hover:bg-secondary/60 hover:text-primary")
              }
            >
              {l.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              to="/admin"
              className={
                "rounded-full px-4 py-2 text-sm font-medium transition-colors " +
                (pathname === "/admin"
                  ? "bg-secondary text-primary"
                  : "text-foreground/80 hover:bg-secondary/60 hover:text-primary")
              }
            >
              Admin
            </Link>
          )}
          <MemberActionLink
            href={consultationUrl}
            target="_blank"
            rel="noreferrer"
            className="ml-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-forest-deep"
          >
            Book a Consultation
          </MemberActionLink>
          {user ? (
            <>
              <Link
                to="/account"
                className="ml-1 rounded-full px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary"
              >
                My account
              </Link>
              <button
                type="button"
                onClick={() => void supabase.auth.signOut()}
                className="rounded-full px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary"
              >
                Sign out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="ml-1 rounded-full px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary"
            >
              Sign in
            </Link>
          )}
        </nav>

        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-full border border-border text-foreground md:hidden"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <nav
          className="border-t border-border bg-background px-4 pt-2 pb-4 md:hidden"
          aria-label="Mobile"
        >
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={close}
              className="block rounded-xl px-4 py-3 text-base font-medium text-foreground hover:bg-secondary"
            >
              {l.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              to="/admin"
              onClick={close}
              className="block rounded-xl px-4 py-3 text-base font-medium text-foreground hover:bg-secondary"
            >
              Admin
            </Link>
          )}
          <MemberActionLink
            href={consultationUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-2 block rounded-xl bg-primary px-4 py-3 text-center text-base font-medium text-primary-foreground"
          >
            Book a Consultation
          </MemberActionLink>
          {user ? (
            <>
              <Link
                to="/account"
                onClick={close}
                className="mt-2 block rounded-xl px-4 py-3 text-center text-base font-medium text-foreground hover:bg-secondary"
              >
                My account
              </Link>
              <button
                type="button"
                onClick={() => {
                  close();
                  void supabase.auth.signOut();
                }}
                className="mt-1 block w-full rounded-xl px-4 py-3 text-center text-base font-medium text-foreground hover:bg-secondary"
              >
                Sign out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              onClick={close}
              className="mt-2 block rounded-xl px-4 py-3 text-center text-base font-medium text-foreground hover:bg-secondary"
            >
              Sign in / Register
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
