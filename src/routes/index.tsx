import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Clock,
  Leaf,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { clinic, products, services, disclaimer, whatsappUrlFor } from "@/lib/clinic";
import heroForest from "@/assets/hero-forest.jpg";
import ulcerPhoto from "@/assets/ayden-ulcer-solution.jpg";
import smoothiesPhoto from "@/assets/ayden-smoothies-photo.jpg";
import detoxPoster from "@/assets/ayden-detox-poster.jpg";
import herbsPhoto from "@/assets/ayden-mixed-herbs-flyer.jpg";
import { MemberActionLink } from "@/components/member-action-link";
import { PatientReviews } from "@/components/patient-reviews";

const productImages = {
  ulcer: ulcerPhoto,
  smoothies: smoothiesPhoto,
  herbs: herbsPhoto,
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        title: `${clinic.name} — Outpatient Clinic & Natural Health, Abuja`,
      },
      {
        name: "description",
        content:
          "Licensed outpatient clinic in Bwari, Abuja: instant medical tests, effective treatment, natural ulcer solutions, fruit-herb smoothies, mixed herbs and total body ionic detox.",
      },
      {
        property: "og:title",
        content: `${clinic.name} — Outpatient Clinic & Natural Health, Abuja`,
      },
      {
        property: "og:description",
        content:
          "Professional outpatient care and natural health solutions, thoughtfully brought together with your well-being at heart.",
      },
      { property: "og:url", content: "/" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main className="flex-1">
        {/* ── Hero ─────────────────────────────────────────── */}
        <section className="relative isolate overflow-hidden">
          <img
            src={heroForest}
            alt="A green forest path in soft morning light"
            className="absolute inset-0 -z-10 size-full object-cover"
            width={1600}
            height={1000}
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-forest-deep/80 via-forest-deep/60 to-forest-deep/85" />

          <div className="mx-auto flex max-w-6xl flex-col px-4 pt-16 pb-14 text-forest-foreground sm:px-6 md:pt-24 md:pb-20">
            <p className="flex items-center gap-2 text-[0.7rem] font-medium tracking-[0.28em] uppercase opacity-90">
              <Leaf className="size-3.5 text-harvest" aria-hidden />A more natural approach to
              health
            </p>
            <h1 className="mt-4 max-w-2xl font-display text-5xl leading-[1.05] sm:text-6xl md:text-7xl">
              Ayden Health
              <br />
              Services<span className="text-harvest">.</span>
            </h1>
            <p className="mt-4 font-display text-2xl text-harvest italic sm:text-3xl">
              Think People, <span className="text-forest-foreground/90">Think Nature</span>
              <span className="text-harvest">.</span>
            </p>
            <p className="mt-5 max-w-xl text-base leading-relaxed opacity-90 sm:text-lg">
              Professional outpatient care and natural health solutions, thoughtfully brought
              together, with your well-being at heart.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <MemberActionLink
                href={whatsappUrlFor(
                  "Hello Ayden Health Services! I would like to book a consultation regarding: ",
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-background px-6 py-3 text-sm font-semibold text-forest-deep shadow-lg transition-transform hover:-translate-y-0.5"
              >
                Book a Consultation
                <ArrowUpRight className="size-4" aria-hidden />
              </MemberActionLink>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 text-sm font-semibold text-forest-foreground transition-colors hover:bg-white/10"
              >
                Explore Our Services
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>

            <a
              href={clinic.directionsUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-harvest hover:underline"
            >
              <MapPin className="size-4" aria-hidden />
              Get Directions
              <ArrowUpRight className="size-3.5" aria-hidden />
            </a>

            <div className="mt-12 grid max-w-3xl gap-6 border-t border-white/20 pt-8 sm:grid-cols-3">
              {[
                { icon: BadgeCheck, title: "Over 10 years", sub: "of care and commitment" },
                { icon: ShieldCheck, title: "Licensed doctor", sub: "15+ years of experience" },
                { icon: Clock, title: "Instant results", sub: "urgent outpatient tests" },
              ].map((s) => (
                <div key={s.title} className="flex items-start gap-3">
                  <s.icon className="mt-0.5 size-6 shrink-0 text-harvest" aria-hidden />
                  <div>
                    <p className="font-semibold">{s.title}</p>
                    <p className="text-sm opacity-80">{s.sub}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[0.68rem] tracking-[0.25em] uppercase opacity-60">
              Registered · {clinic.rc}
            </p>
          </div>
        </section>

        {/* ── Services preview ─────────────────────────────── */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
          <div className="text-center">
            <p className="text-xs font-semibold tracking-[0.3em] text-primary uppercase">
              What we offer
            </p>
            <h2 className="mt-3 font-display text-4xl text-foreground sm:text-5xl">
              Orthodox care, natural healing
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
              Everything we do pairs licensed medical practice with trusted natural remedies, under
              one roof in Bwari, Abuja.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <Link
                key={s.slug}
                to="/services"
                className="group rounded-3xl border border-border bg-card p-6 transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
              >
                <span className="inline-flex size-11 items-center justify-center rounded-full bg-secondary text-primary">
                  <Leaf className="size-5" aria-hidden />
                </span>
                <h3 className="mt-4 font-display text-xl text-foreground">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.summary}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                  Learn more <ArrowRight className="size-3.5" aria-hidden />
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-forest-deep"
            >
              See all our services
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </section>

        {/* ── Natural products ─────────────────────────────── */}
        <section className="bg-sage/40 py-16 md:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="text-center">
              <p className="text-xs font-semibold tracking-[0.3em] text-primary uppercase">
                From nature, for you
              </p>
              <h2 className="mt-3 font-display text-4xl text-foreground sm:text-5xl">
                Our natural remedies
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
                Prepared in-house from natural ingredients — 100% natural, tried and trusted.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {products.map((p) => (
                <figure
                  key={p.name}
                  className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm"
                >
                  <img
                    src={productImages[p.asset]}
                    alt={p.name}
                    className="h-56 w-full object-cover"
                    loading="lazy"
                    width={1024}
                    height={768}
                  />
                  <figcaption className="p-6">
                    <h3 className="font-display text-xl text-foreground">{p.name}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{p.blurb}</p>
                  </figcaption>
                </figure>
              ))}
            </div>

            <div className="mt-8 text-center">
              <MemberActionLink
                href={whatsappUrlFor(
                  "Hello Ayden Health Services! I would like to order or ask about: ",
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-primary px-6 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <Phone className="size-4" aria-hidden />
                Order &amp; inquiries: {clinic.phoneDisplay}
              </MemberActionLink>
            </div>
          </div>
        </section>

        {/* ── Detox strip ──────────────────────────────────── */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div>
              <p className="text-xs font-semibold tracking-[0.3em] text-primary uppercase">
                Total body ionic detoxification
              </p>
              <h2 className="mt-3 font-display text-4xl text-foreground sm:text-5xl">
                Restore balance. Cleanse naturally. Feel renewed.
              </h2>
              <p className="mt-4 text-muted-foreground">
                Our detox service combines ionic foot detox with vibration therapy — a gentle
                session that leaves you refreshed and re-energised. Each session is guided by our
                team, and the full list of benefits is shown on the flyer.
              </p>
              <MemberActionLink
                href={whatsappUrlFor(
                  "Hello Ayden Health Services! I'd like to book an ionic detox session. My preferred day or health goal is: ",
                )}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-forest-deep"
              >
                Book your session today
                <ArrowUpRight className="size-4" aria-hidden />
              </MemberActionLink>
            </div>
            <figure className="mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-border bg-card shadow-lg">
              <img
                src={detoxPoster}
                alt="Ayden total body ionic detoxification: liver and kidney cleansing, clears free radicals, improves circulation and supports weight loss"
                className="h-auto w-full"
                loading="lazy"
              />
            </figure>
          </div>
        </section>

        <PatientReviews />

        {/* ── Visit us teaser ──────────────────────────────── */}
        <section className="bg-forest-deep text-forest-foreground">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 sm:px-6 md:grid-cols-[1.2fr_1fr] md:py-20">
            <div>
              <p className="text-xs font-semibold tracking-[0.3em] text-harvest uppercase">
                Find the clinic
              </p>
              <h2 className="mt-3 font-display text-4xl">{clinic.addressLine}</h2>
              <p className="mt-3 text-sm opacity-85">{clinic.addressDetail}</p>
              <p className="mt-4 max-w-md text-sm opacity-85">
                Just after NIPCO Filling Station on the way to Law School Bwari, past the four
                network masts, right onto Bwari One Road, past Nova Studio and second right into
                Rabo Crescent — House 5B, third house on the left, with the milk-coloured roof and
                gate.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={clinic.directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-background px-6 py-3 text-sm font-semibold text-forest-deep transition-transform hover:-translate-y-0.5"
                >
                  <MapPin className="size-4" aria-hidden />
                  Get Directions
                </a>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 text-sm font-semibold transition-colors hover:bg-white/10"
                >
                  Full visit details
                </Link>
              </div>
            </div>
            <div className="rounded-3xl border border-white/15 bg-white/5 p-6">
              <h3 className="text-sm font-semibold tracking-[0.2em] uppercase opacity-90">
                Opening hours
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                {clinic.hours.map((h) => (
                  <li key={h.days} className="flex items-start justify-between gap-4">
                    <span className="opacity-85">{h.days}</span>
                    <span className="font-medium">{h.time}</span>
                  </li>
                ))}
              </ul>
              <MemberActionLink
                href={whatsappUrlFor(
                  "Hello Ayden Health Services! I am planning a visit to your clinic and would like to check: ",
                )}
                target="_blank"
                rel="noreferrer"
                className="mt-6 flex items-center justify-center gap-2 rounded-full bg-harvest px-5 py-3 text-sm font-semibold text-accent-foreground transition-transform hover:-translate-y-0.5"
              >
                <Phone className="size-4" aria-hidden />
                Call or WhatsApp {clinic.phoneDisplay}
              </MemberActionLink>
            </div>
          </div>
        </section>

        {/* ── Disclaimer ───────────────────────────────────── */}
        <section className="mx-auto max-w-3xl px-4 py-10 text-center sm:px-6">
          <p className="text-xs leading-relaxed text-muted-foreground">{disclaimer}</p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
