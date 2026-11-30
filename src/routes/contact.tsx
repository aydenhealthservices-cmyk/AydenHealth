import { createFileRoute } from "@tanstack/react-router";
import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { clinic, whatsappUrlFor } from "@/lib/clinic";
import { MemberActionLink } from "@/components/member-action-link";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      {
        title: `Visit Us — ${clinic.name}, Bwari, Abuja`,
      },
      {
        name: "description",
        content:
          "Find Ayden Health Services: House 5B, Rabo Crescent, Bwari One, Bwari, Abuja — beside Residences Hotel, off Law School Road. Open Mondays to Saturdays 9AM–6PM. Call or WhatsApp 0703 835 4743.",
      },
      {
        property: "og:title",
        content: `Visit Us — ${clinic.name}, Bwari, Abuja`,
      },
      {
        property: "og:description",
        content:
          "Address, opening hours, phone and WhatsApp for Ayden Health Services in Bwari, Abuja.",
      },
      { property: "og:url", content: "/contact" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: ContactPage,
});

// Google Maps embed of the clinic's shared location (9.280708, 7.365604).
// Uses the Maps Embed API browser key when the Google Maps connection is
// linked; otherwise falls back to a plain location card with a map link.
function ClinicMap() {
  const [supportsManagedMap, setSupportsManagedMap] = useState(false);
  const browserKey = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY as
    string | undefined;

  useEffect(() => {
    const hostname = window.location.hostname;
    setSupportsManagedMap(
      hostname.endsWith(".lovable.app") || hostname.endsWith(".lovableproject.com"),
    );
  }, []);

  if (browserKey && supportsManagedMap) {
    const src = `https://www.google.com/maps/embed/v1/view?key=${browserKey}&center=${clinic.lat},${clinic.lng}&zoom=17&maptype=roadmap`;
    return (
      <iframe
        title={`Map showing ${clinic.name}, Bwari, Abuja`}
        src={src}
        className="h-full min-h-[420px] w-full rounded-3xl border border-border"
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    );
  }

  return (
    <div className="flex h-full min-h-[420px] flex-col items-center justify-center gap-4 rounded-3xl border border-border bg-sage/40 p-8 text-center">
      <span className="inline-flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
        <MapPin className="size-7" aria-hidden />
      </span>
      <p className="font-display text-2xl text-foreground">{clinic.addressLine}</p>
      <p className="text-sm text-muted-foreground">{clinic.addressDetail}</p>
      <a
        href={clinic.directionsUrl}
        target="_blank"
        rel="noreferrer"
        className="mt-2 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-forest-deep"
      >
        <Navigation className="size-4" aria-hidden />
        Open in Google Maps
      </a>
    </div>
  );
}

function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-forest-deep text-forest-foreground">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
            <p className="text-xs font-semibold tracking-[0.3em] text-harvest uppercase">
              Visit us
            </p>
            <h1 className="mt-3 max-w-2xl font-display text-4xl sm:text-5xl md:text-6xl">
              We're easy to find in Bwari
            </h1>
            <p className="mt-4 max-w-xl text-base opacity-85">
              Walk in during opening hours, or call or WhatsApp ahead — we look forward to receiving
              you.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <div className="grid gap-10 lg:grid-cols-2">
            <ClinicMap />

            <div className="space-y-6">
              <div className="rounded-3xl border border-border bg-card p-6">
                <h2 className="flex items-center gap-2 font-display text-2xl text-foreground">
                  <MapPin className="size-5 text-primary" aria-hidden />
                  Address
                </h2>
                <p className="mt-3 font-medium text-foreground">{clinic.addressLine}</p>
                <p className="text-sm text-muted-foreground">{clinic.addressDetail}</p>
                <a
                  href={clinic.directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                >
                  <Navigation className="size-4" aria-hidden />
                  Get directions on Google Maps
                </a>
              </div>

              <div className="rounded-3xl border border-border bg-card p-6">
                <h2 className="flex items-center gap-2 font-display text-2xl text-foreground">
                  <Clock className="size-5 text-primary" aria-hidden />
                  Opening hours
                </h2>
                <ul className="mt-3 space-y-2 text-sm">
                  {clinic.hours.map((h) => (
                    <li key={h.days} className="flex justify-between gap-4">
                      <span className="text-muted-foreground">{h.days}</span>
                      <span className="font-medium text-foreground">{h.time}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-3xl border border-border bg-card p-6">
                <h2 className="flex items-center gap-2 font-display text-2xl text-foreground">
                  <Phone className="size-5 text-primary" aria-hidden />
                  Talk to us
                </h2>
                <ul className="mt-3 space-y-2 text-sm">
                  <li>
                    <a
                      href={`tel:${clinic.phoneIntl}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {clinic.phoneDisplay}
                    </a>
                    <span className="text-muted-foreground"> · Phone</span>
                  </li>
                  <li>
                    <MemberActionLink
                      href={whatsappUrlFor(
                        "Hello Ayden Health Services! I am planning a visit to your clinic and would like to check: ",
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-primary hover:underline"
                    >
                      WhatsApp us
                    </MemberActionLink>
                  </li>
                  <li>
                    <a
                      href={`mailto:${clinic.email}`}
                      className="break-all font-medium text-primary hover:underline"
                    >
                      {clinic.email}
                    </a>
                    <span className="text-muted-foreground"> · Email</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-sage/40 py-16 md:py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2 className="text-center font-display text-4xl text-foreground">How to locate us</h2>
            <ol className="mt-8 space-y-4">
              {clinic.howToLocate.map((step, i) => (
                <li key={i} className="flex gap-4">
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary font-display text-sm text-primary-foreground">
                    {i + 1}
                  </span>
                  <p className="pt-1.5 text-sm leading-relaxed text-muted-foreground">{step}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
