import { Link } from "@tanstack/react-router";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { clinic, whatsappUrlFor } from "@/lib/clinic";
import logoAsset from "@/assets/ayden-logo.jpg";
import { MemberActionLink } from "@/components/member-action-link";

export function SiteFooter() {
  return (
    <footer className="bg-forest-deep text-forest-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <img
              src={logoAsset}
              alt={`${clinic.name} logo`}
              className="size-12 rounded-full bg-white object-cover"
              width={48}
              height={48}
            />
            <div className="leading-tight">
              <p className="font-display text-2xl">Ayden</p>
              <p className="text-[0.62rem] tracking-[0.3em] uppercase opacity-80">
                Health Services
              </p>
            </div>
          </div>
          <p className="mt-4 font-display text-lg text-harvest italic">{clinic.tagline}</p>
          <p className="mt-3 max-w-xs text-sm opacity-80">
            An outpatient consultation clinic offering orthodox and natural health solutions,
            operating from our private clinic in Bwari, Abuja for over ten years.
          </p>
          <p className="mt-3 text-xs tracking-wider uppercase opacity-60">
            Registered · {clinic.rc}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold tracking-[0.2em] uppercase opacity-90">Visit us</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-harvest" aria-hidden />
              <span>
                {clinic.addressLine}
                <span className="block opacity-75">{clinic.addressDetail}</span>
              </span>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 size-4 shrink-0 text-harvest" aria-hidden />
              <span>
                {clinic.hours.map((h) => (
                  <span key={h.days} className="block">
                    {h.days}: {h.time}
                  </span>
                ))}
              </span>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold tracking-[0.2em] uppercase opacity-90">
            Talk to us
          </h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-harvest" aria-hidden />
              <span>
                <a href={`tel:${clinic.phoneIntl}`} className="hover:underline">
                  {clinic.phoneDisplay}
                </a>
                <span className="opacity-70"> · </span>
                <MemberActionLink
                  href={whatsappUrlFor(
                    "Hello Ayden Health Services! I am reaching out regarding: ",
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:underline"
                >
                  WhatsApp
                </MemberActionLink>
              </span>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-harvest" aria-hidden />
              <a href={`mailto:${clinic.email}`} className="break-all hover:underline">
                {clinic.email}
              </a>
            </li>
          </ul>
          <nav className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm" aria-label="Footer">
            <Link to="/" className="hover:underline">
              Home
            </Link>
            <Link to="/services" className="hover:underline">
              Services
            </Link>
            <Link to="/about" className="hover:underline">
              About
            </Link>
            <Link to="/contact" className="hover:underline">
              Visit Us
            </Link>
          </nav>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs opacity-70">
        © {new Date().getFullYear()} {clinic.name} · {clinic.tagline}
        <p className="mt-2 text-[0.65rem] tracking-wider uppercase">
          DEV BY AYDEN TECH{" "}
          <a href="tel:09066684880" className="hover:underline">
            09066684880
          </a>
        </p>
      </div>
    </footer>
  );
}
