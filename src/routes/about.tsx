import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, HeartHandshake, Sprout, Stethoscope } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { clinic, whatsappUrlFor } from "@/lib/clinic";
import clinicPortrait from "@/assets/ayden-clinic-portrait.png";
import { MemberActionLink } from "@/components/member-action-link";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      {
        title: `About Us — ${clinic.name}`,
      },
      {
        name: "description",
        content:
          "Learn about Ayden Health Services' belief in thoughtful, ethical care that brings orthodox medicine and nature-inspired approaches together in Bwari, Abuja.",
      },
      {
        property: "og:title",
        content: `About Us — ${clinic.name}`,
      },
      {
        property: "og:description",
        content:
          "Our story and guiding belief: thoughtful care can bring science and nature together. Think People, Think Nature.",
      },
      { property: "og:url", content: "/about" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: AboutPage,
});

const values = [
  {
    icon: Sprout,
    title: "Inspired by nature",
    text: "We value the thoughtful use of natural approaches as part of a broader conversation about health.",
  },
  {
    icon: Stethoscope,
    title: "Grounded in science",
    text: "We believe careful research and orthodox medicine have an important place in healthcare.",
  },
  {
    icon: HeartHandshake,
    title: "People at the heart",
    text: "Our purpose is to support people with thoughtful, ethical care and respect for their well-being.",
  },
];

function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main className="flex-1">
        <section className="bg-forest-deep text-forest-foreground">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
            <p className="text-xs font-semibold tracking-[0.3em] text-harvest uppercase">
              About us
            </p>
            <h1 className="mt-3 max-w-2xl font-display text-4xl sm:text-5xl md:text-6xl">
              Think People, Think Nature
            </h1>
            <p className="mt-4 max-w-xl text-base opacity-85">
              We believe thoughtful care can bring orthodox medicine and nature-inspired approaches
              together, with people at the heart of every decision.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 md:py-20">
          <div className="grid items-center gap-8 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-12">
            <img
              src={clinicPortrait}
              alt="Ayden Health Services clinician seated at the clinic"
              className="aspect-[3/4] w-full rounded-3xl border border-border object-cover shadow-sm"
              loading="lazy"
            />
            <div className="space-y-5 text-muted-foreground">
              <p className="text-xs font-semibold tracking-[0.25em] text-primary uppercase">
                What we believe
              </p>
              <blockquote className="border-l-2 border-primary pl-5 font-display text-2xl leading-snug text-foreground">
                “In order for your body to return to nature, you must return to nature.”
              </blockquote>
              <p>
                At Ayden, we believe in God, the thoughtful use of science, and the force of nature.
                Herbs are part of where we began, and we continue to explore how natural approaches
                can complement orthodox care.
              </p>
              <p>
                Our intention is to help people enjoy better health. We are guided by ethical care,
                continued learning and research, and respect for each person’s well-being.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-sage/40 py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-center font-display text-4xl text-foreground">What we stand for</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {values.map((v) => (
                <div
                  key={v.title}
                  className="rounded-3xl border border-border bg-card p-7 text-center shadow-sm"
                >
                  <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
                    <v.icon className="size-6" aria-hidden />
                  </span>
                  <h3 className="mt-4 font-display text-xl text-foreground">{v.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{v.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 md:py-20">
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-primary/20 bg-secondary/40 p-8 text-center">
            <BadgeCheck className="size-10 text-primary" aria-hidden />
            <h2 className="font-display text-3xl text-foreground">
              Care that brings worlds together
            </h2>
            <p className="max-w-xl text-sm text-muted-foreground">
              There is often more than one way to care for your health. We’re here to help you
              explore your options and make informed choices.
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              <MemberActionLink
                href={whatsappUrlFor(
                  "Hello Ayden Health Services! I would like to book a consultation regarding: ",
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-forest-deep"
              >
                Book a Consultation
              </MemberActionLink>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-primary px-6 py-3 text-sm font-semibold text-primary transition-colors hover:bg-background"
              >
                Visit the clinic
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
