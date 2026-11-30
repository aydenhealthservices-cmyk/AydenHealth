import { useEffect, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { AuthRequired } from "@/components/auth-required";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useAuth } from "@/contexts/use-auth";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

type Profile = Tables<"profiles">;
type Testimonial = Tables<"testimonials">;
function PageFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 md:py-16">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

export function AccountPage() {
  return (
    <AuthRequired>
      <MemberDashboard />
    </AuthRequired>
  );
}

function MemberDashboard() {
  const { user } = useAuth();
  const userId = user?.id;
  const [profile, setProfile] = useState<Profile | null>(null);
  const [displayNameDraft, setDisplayNameDraft] = useState("");
  const [reviews, setReviews] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCheckError, setAdminCheckError] = useState("");

  async function loadMemberData() {
    if (!user) return;
    setLoading(true);
    try {
      const [profileResult, reviewResult] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase
          .from("testimonials")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
      ]);
      setProfile(profileResult.data);
      setDisplayNameDraft(profileResult.data?.display_name ?? "");
      setReviews(reviewResult.data ?? []);
      setMessage(profileResult.error?.message ?? reviewResult.error?.message ?? "");
    } catch (loadError) {
      setMessage(loadError instanceof Error ? loadError.message : String(loadError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadMemberData();
    // Load once per signed-in user; subsequent updates explicitly refresh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  useEffect(() => {
    if (!userId || typeof window === "undefined") return;
    const returnToReview =
      window.location.hash === "#share-your-experience" ||
      new URLSearchParams(window.location.search).get("returnTo") === "share-your-experience";
    if (!returnToReview) return;

    window.requestAnimationFrame(() => {
      document.getElementById("share-your-experience")?.scrollIntoView({ block: "start" });
    });
  }, [userId]);

  useEffect(() => {
    let active = true;
    if (userId) {
      setIsAdmin(false);
      setAdminCheckError("");
      void Promise.resolve(supabase.rpc("has_role", { _user_id: userId, _role: "admin" }))
        .then(({ data, error }) => {
          if (!active) return;
          if (error) {
            console.error("Failed to verify administrator access.", error);
            setAdminCheckError(error.message);
          } else {
            setIsAdmin(data === true);
          }
        })
        .catch((error: unknown) => {
          if (!active) return;
          const errorMessage = error instanceof Error ? error.message : String(error);
          console.error("Failed to verify administrator access.", error);
          setAdminCheckError(errorMessage);
        });
    }
    return () => {
      active = false;
    };
  }, [userId]);

  async function updateProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !profile) return;
    const form = new FormData(event.currentTarget);
    const displayName = String(form.get("display_name") ?? "").trim();
    if (displayName.length < 2 || displayName.length > 100) {
      setMessage("Display name must be between 2 and 100 characters.");
      return;
    }
    setSaving(true);
    setMessage("");
    try {
      const { data: updatedProfile, error } = await supabase
        .from("profiles")
        .update({
          display_name: displayName,
          phone: String(form.get("phone") ?? "").trim() || null,
          newsletter_opt_in: form.get("newsletter_opt_in") === "on",
        })
        .eq("id", user.id)
        .select("*")
        .maybeSingle();
      if (error) {
        setMessage(error.message);
        return;
      }
      if (!updatedProfile) {
        setMessage(
          "We couldn't confirm that your profile was updated. Please refresh and try again.",
        );
        return;
      }
      if (updatedProfile.display_name !== displayName) {
        setProfile(updatedProfile);
        setDisplayNameDraft(updatedProfile.display_name);
        setMessage(
          "The database returned a different display name. We restored the saved value; please try again.",
        );
        return;
      }
      setProfile(updatedProfile);
      setDisplayNameDraft(updatedProfile.display_name);
      setMessage("Your profile has been updated.");
    } catch (updateError) {
      setMessage(updateError instanceof Error ? updateError.message : String(updateError));
    } finally {
      setSaving(false);
    }
  }

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !profile) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const story = String(form.get("story") ?? "").trim();
    const rating = Number(form.get("rating"));
    const displayName = profile.display_name.trim();
    if (displayName.length < 2 || displayName.length > 100) {
      setMessage("Add a display name in your profile before submitting a review.");
      return;
    }
    if (story.length < 10 || story.length > 2000) {
      setMessage("Please write a review between 10 and 2,000 characters.");
      return;
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setMessage("Please select a rating from 1 to 5.");
      return;
    }
    setSaving(true);
    setMessage("");
    try {
      const { data: insertedReview, error } = await supabase
        .from("testimonials")
        .insert({
          user_id: user.id,
          display_name: displayName,
          service_name: String(form.get("service_name") ?? "").trim() || null,
          story,
          rating,
          display_consent: form.get("display_consent") === "on",
        })
        .select("*")
        .maybeSingle();
      if (error) {
        setMessage(error.message);
        return;
      }
      if (!insertedReview) {
        setMessage("We couldn't confirm that your review was submitted. Please try again.");
        return;
      }
      setReviews((current) => [insertedReview, ...current]);
      setMessage("Thank you. Your review is pending approval.");
      formElement.reset();
    } catch (submitError) {
      setMessage(submitError instanceof Error ? submitError.message : String(submitError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <PageFrame>
      <p className="text-xs font-semibold tracking-[0.3em] text-primary uppercase">Member area</p>
      <h1 className="mt-2 font-display text-4xl text-foreground">Your account</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Signed in as {profile?.display_name || user?.email}. Account email: {user?.email}. Your
        phone number is profile contact information and is not used for OTP sign-in.
      </p>
      {isAdmin && (
        <Link
          to="/admin"
          className="mt-4 inline-flex rounded-full border border-primary px-4 py-2 text-sm font-semibold text-primary"
        >
          Open administration
        </Link>
      )}
      {message && (
        <p role="status" className="mt-5 rounded-xl bg-secondary/60 p-3 text-sm text-foreground">
          {message}
        </p>
      )}
      {adminCheckError && (
        <p role="alert" className="mt-5 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          We couldn't check your administrator access: {adminCheckError}
        </p>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section className="rounded-3xl border border-border bg-card p-6">
          <h2 className="font-display text-2xl text-foreground">Profile details</h2>
          {loading ? (
            <p className="mt-4 text-sm text-muted-foreground">Loading profile…</p>
          ) : profile ? (
            <form className="mt-5 space-y-4" onSubmit={updateProfile}>
              <label className="block text-sm font-medium">
                Display name
                <input
                  name="display_name"
                  required
                  maxLength={100}
                  value={displayNameDraft}
                  onChange={(event) => {
                    setDisplayNameDraft(event.currentTarget.value);
                  }}
                  className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2"
                />
              </label>
              <label className="block text-sm font-medium">
                Email
                <input
                  value={profile.email}
                  readOnly
                  className="mt-1 w-full rounded-xl border border-input bg-muted px-3 py-2 text-muted-foreground"
                />
              </label>
              <label className="block text-sm font-medium">
                Phone (optional)
                <input
                  name="phone"
                  type="tel"
                  maxLength={40}
                  defaultValue={profile.phone ?? ""}
                  className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2"
                />
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  name="newsletter_opt_in"
                  type="checkbox"
                  defaultChecked={profile.newsletter_opt_in}
                />
                Send me occasional health and clinic updates
              </label>
              <button
                disabled={saving}
                className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
              >
                {saving ? "Saving…" : "Save profile"}
              </button>
            </form>
          ) : !loading ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Profile unavailable. Please try again later.
            </p>
          ) : null}
        </section>

        <section
          id="share-your-experience"
          className="scroll-mt-24 rounded-3xl border border-border bg-card p-6"
        >
          <h2 className="font-display text-2xl text-foreground">Share your experience</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Reviews are shown publicly only after clinic approval. Sharing publicly is optional.
          </p>
          <form className="mt-5 space-y-4" onSubmit={submitReview}>
            <label className="block text-sm font-medium">
              Rating
              <select
                name="rating"
                required
                defaultValue=""
                className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2"
              >
                <option value="" disabled>
                  Select 1 to 5 stars
                </option>
                {[5, 4, 3, 2, 1].map((rating) => (
                  <option value={rating} key={rating}>
                    {rating} {rating === 1 ? "star" : "stars"}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium">
              Service (optional)
              <input
                name="service_name"
                maxLength={120}
                className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2"
              />
            </label>
            <label className="block text-sm font-medium">
              Your review
              <textarea
                name="story"
                required
                minLength={10}
                maxLength={2000}
                rows={5}
                className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2"
              />
            </label>
            <label className="flex items-start gap-2 text-sm">
              <input name="display_consent" type="checkbox" className="mt-1" />I consent to the
              clinic displaying this review and my display name if it is approved.
            </label>
            <button
              disabled={saving || loading || !profile}
              className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
            >
              {saving ? "Submitting…" : "Submit for review"}
            </button>
          </form>
        </section>
      </div>

      <section className="mt-8 rounded-3xl border border-border bg-card p-6">
        <h2 className="font-display text-2xl text-foreground">Your reviews</h2>
        {loading ? (
          <p className="mt-4 text-sm text-muted-foreground">Loading reviews…</p>
        ) : reviews.length ? (
          <ul className="mt-4 space-y-3">
            {reviews.map((review) => (
              <li key={review.id} className="rounded-2xl border border-border p-4">
                <div className="flex flex-wrap justify-between gap-2 text-sm">
                  <span className="font-semibold text-primary">
                    {review.rating ? `${review.rating}/5` : "Rating not provided"}
                  </span>
                  <span className="capitalize text-muted-foreground">{review.status}</span>
                </div>
                <p className="mt-2 text-sm text-foreground">{review.story}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {new Date(review.created_at).toLocaleDateString()}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">You have not submitted a review yet.</p>
        )}
      </section>
    </PageFrame>
  );
}

export function AdminPage() {
  return (
    <AuthRequired adminOnly>
      <AdminDashboard />
    </AuthRequired>
  );
}

function AdminDashboard() {
  const [reviews, setReviews] = useState<Testimonial[]>([]);
  const [members, setMembers] = useState<
    Pick<Profile, "id" | "display_name" | "email" | "phone" | "created_at">[]
  >([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  async function loadAdminData() {
    setLoading(true);
    setError("");
    try {
      const [reviewResult, memberResult] = await Promise.all([
        supabase.from("testimonials").select("*").order("created_at", { ascending: false }),
        supabase
          .from("profiles")
          .select("id,display_name,email,phone,created_at")
          .order("created_at", { ascending: false })
          .limit(100),
      ]);
      const queryErrors = [reviewResult.error?.message, memberResult.error?.message].filter(
        (message): message is string => Boolean(message),
      );
      if (queryErrors.length) {
        setError(queryErrors.join(" "));
        return;
      }
      setReviews(reviewResult.data ?? []);
      setMembers(memberResult.data ?? []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : String(loadError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAdminData();
  }, []);

  async function moderate(reviewId: string, status: "approved" | "rejected") {
    setBusy(true);
    setError("");
    try {
      const { data: updatedReview, error: updateError } = await supabase
        .from("testimonials")
        .update({ status })
        .eq("id", reviewId)
        .select("id,status")
        .maybeSingle();
      if (updateError) {
        setError(updateError.message);
        return;
      }
      if (!updatedReview) {
        setError("We couldn't confirm that the review was updated. Please refresh and try again.");
        return;
      }
      await loadAdminData();
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : String(updateError));
    } finally {
      setBusy(false);
    }
  }

  async function deleteReview(reviewId: string) {
    if (!window.confirm("Permanently delete this review?")) return;
    setBusy(true);
    try {
      const { data: deletedReview, error: deleteError } = await supabase
        .from("testimonials")
        .delete()
        .eq("id", reviewId)
        .select("id")
        .maybeSingle();
      if (deleteError) {
        setError(deleteError.message);
        return;
      }
      if (!deletedReview) {
        setError("We couldn't confirm that the review was deleted. Please refresh and try again.");
        return;
      }
      await loadAdminData();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : String(deleteError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <PageFrame>
      <p className="text-xs font-semibold tracking-[0.3em] text-primary uppercase">
        Clinic administration
      </p>
      <h1 className="mt-2 font-display text-4xl text-foreground">Member &amp; review management</h1>
      <Link to="/account" className="mt-3 inline-flex text-sm font-semibold text-primary underline">
        Return to member account
      </Link>
      <p className="mt-2 text-sm text-muted-foreground">
        Member list is limited to the latest 100 profiles and essential contact fields.
      </p>
      {error && (
        <p role="alert" className="mt-5 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <section className="mt-8 rounded-3xl border border-border bg-card p-6">
        <h2 className="font-display text-2xl text-foreground">Review moderation</h2>
        <div className="mt-4 space-y-4">
          {loading && <p className="text-sm text-muted-foreground">Loading reviews…</p>}
          {!loading &&
            reviews.map((review) => (
              <article key={review.id} className="rounded-2xl border border-border p-4">
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="font-semibold">
                    {review.display_name} · {review.rating ? `${review.rating}/5` : "No rating"}
                  </p>
                  <span className="text-sm capitalize text-muted-foreground">
                    {review.status}
                    {review.display_consent ? " · public consent" : " · private"}
                  </span>
                </div>
                {review.service_name && (
                  <p className="mt-1 text-xs text-muted-foreground">{review.service_name}</p>
                )}
                <p className="mt-3 text-sm">{review.story}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    disabled={busy || review.status === "approved" || !review.display_consent}
                    onClick={() => void moderate(review.id, "approved")}
                    className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-50"
                  >
                    Approve for display
                  </button>
                  <button
                    disabled={busy || review.status === "rejected"}
                    onClick={() => void moderate(review.id, "rejected")}
                    className="rounded-full border border-border px-4 py-2 text-xs font-semibold disabled:opacity-50"
                  >
                    Reject
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => void deleteReview(review.id)}
                    className="rounded-full border border-destructive/40 px-4 py-2 text-xs font-semibold text-destructive disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          {!loading && !error && !reviews.length && (
            <p className="text-sm text-muted-foreground">No reviews found.</p>
          )}
        </div>
      </section>
      <section className="mt-8 rounded-3xl border border-border bg-card p-6">
        <h2 className="font-display text-2xl text-foreground">Members</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Phone</th>
                <th className="py-2">Joined</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-3 text-muted-foreground">
                    Loading members…
                  </td>
                </tr>
              ) : (
                members.map((member) => (
                  <tr key={member.id} className="border-b border-border/70">
                    <td className="py-3 pr-4">{member.display_name || "—"}</td>
                    <td className="py-3 pr-4">{member.email}</td>
                    <td className="py-3 pr-4">{member.phone || "—"}</td>
                    <td className="py-3">{new Date(member.created_at).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {!loading && !error && !members.length && (
            <p className="py-4 text-sm text-muted-foreground">No member profiles found.</p>
          )}
        </div>
      </section>
    </PageFrame>
  );
}
