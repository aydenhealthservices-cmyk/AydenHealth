import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/use-auth";
import { authPathWithNext, SHARE_STORY_DESTINATION } from "@/lib/member-action";
import type { Tables } from "@/integrations/supabase/types";

type PublicReview = Pick<
  Tables<"testimonials">,
  "id" | "display_name" | "service_name" | "story" | "created_at" | "rating"
>;

const REVIEWS_PER_ROTATION = 3;
const REVIEW_REFRESH_INTERVAL = 30_000;
const REVIEW_ROTATION_INTERVAL = 5_000;

export function PatientReviews() {
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const latestReviewId = useRef<string | null>(null);
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    let active = true;
    async function loadReviews() {
      try {
        const { data, error } = await supabase
          .from("testimonials")
          .select("id,display_name,service_name,story,created_at,rating")
          .eq("status", "approved")
          .eq("display_consent", true)
          .order("created_at", { ascending: false })
          .limit(12);

        if (!active) return;
        if (error) {
          console.error("Failed to load approved patient reviews.", error);
          setLoadError("Patient experiences couldn't be loaded. Please try again shortly.");
          return;
        }

        const latestId = data?.[0]?.id ?? null;
        if (latestId !== latestReviewId.current) {
          latestReviewId.current = latestId;
          setActiveIndex(0);
        }
        setReviews(data ?? []);
        setLoadError("");
      } catch (error) {
        if (active) {
          console.error("Failed to load approved patient reviews.", error);
          setLoadError("Patient experiences couldn't be loaded. Please try again shortly.");
        }
      } finally {
        if (active) setLoaded(true);
      }
    }

    function refreshWhenVisible() {
      if (document.visibilityState === "visible") void loadReviews();
    }

    void loadReviews();
    document.addEventListener("visibilitychange", refreshWhenVisible);
    const refreshTimer = window.setInterval(() => {
      if (document.visibilityState === "visible") void loadReviews();
    }, REVIEW_REFRESH_INTERVAL);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      window.clearInterval(refreshTimer);
    };
  }, []);

  useEffect(() => {
    if (!window.matchMedia) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion || reviews.length < 2) return;
    const rotationTimer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % reviews.length);
    }, REVIEW_ROTATION_INTERVAL);
    return () => window.clearInterval(rotationTimer);
  }, [paused, reducedMotion, reviews.length]);

  const visibleReviews =
    reviews.length > 0
      ? Array.from(
          { length: Math.min(REVIEWS_PER_ROTATION, reviews.length) },
          (_, offset) => reviews[(activeIndex + offset) % reviews.length],
        ).filter((review): review is PublicReview => review !== undefined)
      : [];

  return (
    <section className="bg-sage/40 py-16 md:py-20" aria-labelledby="patient-reviews-title">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-semibold tracking-[0.3em] text-primary uppercase">
            Kind words
          </p>
          <h2
            id="patient-reviews-title"
            className="mt-3 font-display text-4xl text-foreground sm:text-5xl"
          >
            What Our Patients Say
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Thoughts shared by patients who chose to let us share their experience.
          </p>
        </div>
        {loadError && (
          <p role="alert" className="mx-auto mt-4 max-w-xl text-center text-sm text-destructive">
            {loadError}
          </p>
        )}
        {reviews.length ? (
          <div aria-roledescription="carousel" aria-label="Patient experiences">
            <div
              key={activeIndex}
              aria-live="off"
              className="mt-10 grid gap-5 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-500 md:grid-cols-3"
            >
              {visibleReviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-3xl border border-border bg-card p-6 shadow-sm"
                >
                  {review.rating && (
                    <div
                      className="flex gap-1 text-accent-foreground"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: review.rating }, (_, index) => (
                        <Star key={index} className="size-4 fill-current" aria-hidden />
                      ))}
                    </div>
                  )}
                  <blockquote className="mt-3 text-sm leading-relaxed text-foreground">
                    “{review.story}”
                  </blockquote>
                  <p className="mt-5 font-semibold text-primary">{review.display_name}</p>
                  {review.service_name && (
                    <p className="mt-1 text-xs text-muted-foreground">{review.service_name}</p>
                  )}
                </article>
              ))}
            </div>
            {reviews.length > 1 && (
              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  aria-label="Previous patient review"
                  onClick={() =>
                    setActiveIndex((current) => (current - 1 + reviews.length) % reviews.length)
                  }
                  className="rounded-full border border-primary p-2 text-primary transition-colors hover:bg-background"
                >
                  <ChevronLeft className="size-4" aria-hidden />
                </button>
                {!reducedMotion && (
                  <button
                    type="button"
                    aria-label={
                      paused
                        ? "Resume automatic review rotation"
                        : "Pause automatic review rotation"
                    }
                    onClick={() => setPaused((current) => !current)}
                    className="rounded-full border border-primary p-2 text-primary transition-colors hover:bg-background"
                  >
                    {paused ? (
                      <Play className="size-4" aria-hidden />
                    ) : (
                      <Pause className="size-4" aria-hidden />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Next patient review"
                  onClick={() => setActiveIndex((current) => (current + 1) % reviews.length)}
                  className="rounded-full border border-primary p-2 text-primary transition-colors hover:bg-background"
                >
                  <ChevronRight className="size-4" aria-hidden />
                </button>
              </div>
            )}
          </div>
        ) : loadError ? null : (
          <p className="mx-auto mt-8 max-w-xl text-center text-sm text-muted-foreground">
            {loaded
              ? "Patient experiences will appear here after review and with the patient's permission."
              : "Patient reviews loading…"}
          </p>
        )}
        <div className="mt-8 text-center">
          <a
            href={
              user
                ? SHARE_STORY_DESTINATION
                : authPathWithNext("/register", SHARE_STORY_DESTINATION)
            }
            aria-disabled={authLoading}
            onClick={(event) => {
              if (authLoading) event.preventDefault();
            }}
            className="inline-flex items-center gap-2 rounded-full border border-primary px-6 py-3 text-sm font-semibold text-primary transition-colors hover:bg-background"
          >
            Share your experience
          </a>
        </div>
      </div>
    </section>
  );
}
