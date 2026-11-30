import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Leaf, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { clinic, detoxBenefits, disclaimer, services, whatsappUrlFor } from "@/lib/clinic";
import detoxPoster from "@/assets/ayden-detox-poster.jpg";
import smoothiesPoster from "@/assets/ayden-smoothies-poster.jpg";
import { MemberActionLink } from "@/components/member-action-link";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      {
        title: `Our Services — ${clinic.name}`,
      },
      {
        name: "description",
        content:
          "Urgent outpatient tests with instant results, outpatient treatment, Ayden Anti-Ulcer, fruit-herb smoothies, mixed herbs & spices, online consultation and total body ionic detoxification in Bwari, Abuja.",
      },
      {
        property: "og:title",
        content: `Our Services — ${clinic.name}`,
      },
      {
        property: "og:description",
        content:
          "Orthodox care and natural health solutions under one roof: tests, treatment, herbal remedies and detox therapy.",
      },
      { property: "og:url", content: "/services" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/services" }],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main className="flex-1">
        {/* Header band */}
        <section className="bg-forest-deep text-forest-foreground">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
            <p className="text-xs font-semibold tracking-[0.3em] text-harvest uppercase">
              Our services
            </p>
            <h1 className="mt-3 max-w-2xl font-display text-4xl sm:text-5xl md:text-6xl">
              Everything your well-being needs, in one clinic
            </h1>
            <p className="mt-4 max-w-xl text-base opacity-85">
              Urgent answers, effective treatment, and natural solutions prepared in-house — all
              delivered with personal, unhurried care.
            </p>
          </div>
        </section>

        {/* Service list */}
        <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 md:py-20">
          <div className="space-y-4">
            {services.map((s, i) => (
              <article
                key={s.slug}
                className="rounded-3xl border border-border bg-card p-6 transition-shadow hover:shadow-md sm:p-8"
              >
                <div className="flex items-start gap-4">
                  <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary font-display text-lg text-primary">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h2 className="font-display text-2xl text-foreground">{s.title}</h2>
                    <p className="mt-1 text-sm font-medium text-primary">{s.summary}</p>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.detail}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Detox benefits */}
        <section className="bg-sage/40 py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid items-start gap-10 md:grid-cols-2">
              <div>
                <p className="text-xs font-semibold tracking-[0.3em] text-primary uppercase">
                  Detox therapy
                </p>
                <h2 className="mt-3 font-display text-4xl text-foreground">
                  Health benefits of detox
                </h2>
                <p className="mt-4 text-muted-foreground">
                  Our total body ionic detoxification sessions are gentle, relaxing and designed to
                  help your body reset naturally.
                </p>
                <div className="mt-6 flex gap-4">
                  <img
                    src={detoxPoster}
                    alt="Ayden Total Body Detoxification poster"
                    className="w-36 rounded-2xl border border-border object-cover shadow-sm sm:w-44"
                    loading="lazy"
                  />
                  <img
                    src={smoothiesPoster}
                    alt="Ayden Fruit-Herb Smoothies poster"
                    className="w-36 rounded-2xl border border-border object-cover shadow-sm sm:w-44"
                    loading="lazy"
                  />
                </div>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2">
                {detoxBenefits.map((b) => (
                  <li
                    key={b}
                    className="flex items-center gap-2.5 rounded-2xl border border-border bg-card px-4 py-3 text-sm font-medium text-foreground"
                  >
                    <Leaf className="size-4 shrink-0 text-leaf" aria-hidden />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Booking CTA */}
        <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 md:py-20">
          <h2 className="font-display text-4xl text-foreground">Ready when you are</h2>
          <p className="mt-3 text-muted-foreground">
            Walk in during opening hours, or contact us by phone or WhatsApp to plan your visit.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <MemberActionLink
              href={whatsappUrlFor(
                "Hello Ayden Health Services! I'm looking at your services and would like to consult about: ",
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-forest-deep"
            >
              <Phone className="size-4" aria-hidden />
              Book a Consultation
            </MemberActionLink>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-primary px-6 py-3 text-sm font-semibold text-primary transition-colors hover:bg-secondary"
            >
              Plan your visit
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-4 pb-12 text-center sm:px-6">
          <p className="text-xs leading-relaxed text-muted-foreground">{disclaimer}</p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
