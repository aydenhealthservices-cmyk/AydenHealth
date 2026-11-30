// Single source of truth for Ayden Health Services business facts.
// Sourced from the clinic's own information document (Nov 2026).

export function whatsappUrlFor(message: string) {
  return `https://wa.me/2347038354743?text=${encodeURIComponent(message)}`;
}

export const clinic = {
  name: "Ayden Health Services",
  tagline: "Think People, Think Nature",
  strapline: "Rooted in nature. Centered on you.",
  rc: "RC 1376478",
  phoneDisplay: "0703 835 4743",
  phoneIntl: "+2347038354743",
  email: "aydenmultiservices@gmail.com",
  whatsappUrl: whatsappUrlFor(
    "Hello Ayden Health Services! I would like to book a consultation regarding: ",
  ),
  addressLine: "House 5B, Rabo Crescent, Bwari One, Bwari, Abuja",
  addressDetail: "Beside Residences Hotel, off Law School Road, Bwari, Abuja",
  // Location shared by the clinic via Google Maps (9.280708, 7.365604)
  lat: 9.280708,
  lng: 7.365604,
  mapsUrl: "https://maps.google.com/?q=9.280708,7.365604",
  directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=9.280708,7.365604",
  hours: [
    { days: "Mondays – Saturdays", time: "9:00 AM – 6:00 PM" },
    { days: "Sundays (special occasions)", time: "12:00 Noon – 5:00 PM" },
  ],
  howToLocate: [
    "On the way to Law School Bwari, just after NIPCO Filling/Fuel Station, there are four very obvious network masts just ahead by the right-hand side (Residences Hotel is there).",
    "The right turn just after the masts is Bwari One Road — kindly take this road.",
    "Head straight down the road past Nova Studio and enter the second street on the right (Rabo Crescent).",
    "House 5B is the milk-coloured roof and gate, third house by the left. The sign (B5) is on it and easy to see!",
  ],
} as const;

export const services = [
  {
    slug: "outpatient-tests",
    title: "Urgent Outpatient Tests",
    icon: "test-tubes",
    summary: "Medical tests with instant results — no long waits.",
    detail:
      "When you need answers quickly, we run urgent outpatient medical tests and give you the results immediately, so treatment can start the same day.",
  },
  {
    slug: "outpatient-treatment",
    title: "Outpatient Medical Treatment",
    icon: "stethoscope",
    summary: "Good and effective treatment for everyday conditions.",
    detail:
      "Consultation and treatment for a wide range of everyday conditions, delivered by a licensed medical doctor with over 15 years of experience.",
  },
  {
    slug: "antiulcer",
    title: "Ayden Anti-Ulcer",
    icon: "shield",
    summary: "Natural solutions for peptic, gastric and duodenal ulcers.",
    detail:
      "Our natural ulcer solution supports recovery from conditions like peptic (H. Pylori), gastric and duodenal ulcers. Prepared in-house from natural ingredients.",
  },
  {
    slug: "smoothies",
    title: "Ayden Fruit-Herb Smoothies",
    icon: "smoothie",
    summary: "Liver, kidney, immunity, post-stroke support and more.",
    detail:
      "A refreshing blend of nature's goodness: natural smoothies formulated for liver function, kidney function, immune boosting, post-stroke support and general well-being.",
  },
  {
    slug: "herbs-spices",
    title: "Ayden Mixed Herbs & Spices",
    icon: "herbs",
    summary: "Traditional herbal blends for a wide range of conditions.",
    detail:
      "Our mixed herbs and spices support conditions including prostate, diabetes, arthritis, hepatitis, fertility, glaucoma, stroke, angina, memory enhancement, suppression of some addictions, and general well-being — and so much more.",
  },
  {
    slug: "online-consultation",
    title: "Online Consultation",
    icon: "video",
    summary: "Book with us through the website or WhatsApp.",
    detail:
      "You don't have to travel to ask a question. Book a consultation online through this website or our WhatsApp contact, and we will attend to you.",
  },
  {
    slug: "ionic-detox",
    title: "Total Body Ionic Detoxification",
    icon: "detox",
    summary: "Ionic foot detox and vibration therapy sessions.",
    detail:
      "Our total body ionic detoxification service combines ionic foot detox with vibration therapy to help restore balance, cleanse naturally and leave you feeling renewed.",
  },
] as const;

export const detoxBenefits = [
  "Liver cleansing",
  "Kidney cleansing",
  "Clears free radicals",
  "Improves circulation",
  "Supports weight loss",
  "Removes dead cells",
  "Clears brain fog",
  "Improves sleep quality",
  "Boosts general health",
] as const;

export const products = [
  {
    name: "Ayden Anti-Ulcer Solution",
    asset: "ulcer" as const,
    blurb: "Natural support for peptic (H. Pylori), gastric and duodenal ulcers.",
  },
  {
    name: "Ayden Fruit-Herb Smoothies",
    asset: "smoothies" as const,
    blurb:
      "For liver function, kidney function, immunity, post-stroke support and general well-being.",
  },
  {
    name: "Ayden Mixed Herbs & Spices",
    asset: "herbs" as const,
    blurb:
      "Traditional blends for prostate, diabetes, arthritis, hepatitis, fertility, memory and general well-being.",
  },
] as const;

export const disclaimer =
  "Ayden Health Services combines orthodox and natural approaches to care. Natural remedies support the body's own balance and complement — they do not replace — the advice of your doctor.";
