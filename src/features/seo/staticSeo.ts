import type { BlogPost, DestinationData } from '../../types/travel.ts';
import type { FlightRouteData } from '../../data/flightRoutes.ts';
import { ALL_DESTINATIONS } from '../../data/destinations.ts';
import { FLIGHT_ROUTES } from '../../data/flightRoutes.ts';
import { DEFAULT_SITE_SETTINGS, INITIAL_BLOG_POSTS } from '../../data/seedData.ts';

export const DEFAULT_CANONICAL_ORIGIN = 'https://decentaviation.com';

export function resolveCanonicalOrigin(candidate?: string | null): string {
  const raw = (candidate || '').trim();
  if (!raw || raw === 'MY_APP_URL') return DEFAULT_CANONICAL_ORIGIN;
  try {
    const withProto = raw.startsWith('http://') || raw.startsWith('https://') ? raw : `https://${raw}`;
    const parsed = new URL(withProto);
    const host = parsed.hostname.toLowerCase();
    // Never bake ephemeral dev/preview URLs or localhost into canonicals or sitemaps
    if (
      host.startsWith('ais-dev-') ||
      host.startsWith('ais-pre-') ||
      host.endsWith('.run.app') ||
      host === 'localhost' ||
      host === '127.0.0.1'
    ) {
      return DEFAULT_CANONICAL_ORIGIN;
    }
    const cleanHost = host.replace(/^www\./, '');
    return `https://${cleanHost}`;
  } catch {
    return DEFAULT_CANONICAL_ORIGIN;
  }
}

export function isPreviewHostname(hostname: string): boolean {
  const h = (hostname || '').toLowerCase();
  if (!h) return false;
  return (
    h.startsWith('ais-dev-') ||
    h.startsWith('ais-pre-') ||
    h.endsWith('.run.app') ||
    h.endsWith('.vercel.app') ||
    h.endsWith('.netlify.app') ||
    h.endsWith('.workers.dev') ||
    h === 'localhost' ||
    h === '127.0.0.1'
  );
}

export interface StaticPageSeoInput {
  routePath: string;
  canonicalPath: string;
  title: string;
  description: string;
  h1: string;
  eyebrow: string;
  lead: string;
  quickAnswer?: string;
  sections?: { heading: string; body: string }[];
  comparisonTable?: { caption: string; headers: string[]; rows: string[][] };
  highlights: string[];
  ogImage?: string;
  ogType?: 'website' | 'article';
  noindex?: boolean;
  includeWebsiteSearch?: boolean;
  dateModified?: string;
  breadcrumbs?: { name: string; path: string }[];
  serviceSchema?: {
    name: string;
    serviceType: string;
    description: string;
    offers?: string[];
  };
  destinationSchema?: {
    name: string;
    description: string;
    officialPortalUrl?: string;
    attractions?: string[];
  };
  articleSchema?: {
    headline: string;
    description: string;
    author: string;
    datePublished: string;
    dateModified: string;
  };
  howTo?: {
    name: string;
    description: string;
    steps: { name: string; text: string }[];
  };
  faqs?: { question: string; answer: string }[];
}

export const CORE_NAV_LINKS: { label: string; href: string }[] = [
  { label: 'Home', href: '/' },
  { label: 'Flights', href: '/flight-booking' },
  { label: 'Visa Consultancy', href: '/visa-services' },
  { label: 'Umrah Packages', href: '/umrah-packages' },
  { label: 'Hotel Reservations', href: '/hotel-booking' },
  { label: '45+ Destinations', href: '/destinations' },
  { label: 'Travel Blog', href: '/blog' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export const STATIC_PAGE_SEO_BY_TEMPLATE: Record<string, StaticPageSeoInput> = {
  'index.html': {
    routePath: '/',
    canonicalPath: '/',
    title: 'Decent Aviation — Flights, Visa Guides, Umrah & Hotels',
    description:
      'Book cheap flight tickets, sasta tickets, and low class fares across 6,074+ airports with an expert travel agent, plus visa consultancy and Umrah packages.',
    h1: 'Book Cheap Flights, Visas & Umrah Packages',
    eyebrow: 'Trusted Flight, Visa & Umrah Agency — Islamabad',
    lead: 'Decent Aviation coordinates worldwide flight bookings, structured visa documentation checklists across 45 destinations, Makkah & Madinah Umrah journeys, and verified international hotel reservations.',
    highlights: [
      'Worldwide airfare quotations across 6,074+ airports and multi-city open-jaw routing',
      'Dedicated visa documentation review for UK, USA, Canada, Schengen Europe, Australia, UAE & Asia',
      'Economy to Luxury Umrah packages with Haram-proximity hotels and Haramain rail options',
    ],
    includeWebsiteSearch: true,
    breadcrumbs: [{ name: 'Home', path: '/' }],
    serviceSchema: {
      name: 'Decent Aviation Travel Advisory',
      serviceType: 'Flight Ticketing, Visa Consultancy, Umrah & Hotel Coordination',
      description:
        'Full-service international travel advisory offering flight reservations, visa file review, Umrah logistics, and hotel bookings.',
      offers: [
        'International & Domestic Flight Quotes',
        'Global Visa Documentation Consultancy',
        'Makkah & Madinah Umrah Packages',
        'Worldwide Hotel Reservations',
      ],
    },
    faqs: [
      {
        question: 'How does the Decent Aviation flight, hotel, and Umrah quote workflow work?',
        answer:
          'Submit your route, travel dates, cabin class, or hotel preferences through our universal booking widget to receive a unique DAV reference code and a tailored specialist quotation verified against live carrier or supplier rules.',
      },
      {
        question: 'Which airports and fare types can I book through Decent Aviation?',
        answer:
          'Our flight desk covers over 6,074 international and domestic IATA airports worldwide, supporting one-way, round-trip, multi-city, open-jaw, student, family group, Business Class, and First Class tickets.',
      },
      {
        question: 'Are baggage allowances, change fees, and refund rules disclosed before ticket issuance?',
        answer:
          'Yes. Every written airfare quotation clearly lists checked and cabin baggage allowances, date-change penalties, and refundability rules under the issuing airline tariff before you confirm payment.',
      },
      {
        question: 'Does Decent Aviation guarantee visa approvals or embassy appointment dates?',
        answer:
          'No. Decent Aviation provides honest document preparation, checklist auditing, and itinerary alignment across 45+ destinations, while all visa decisions and appointment availability rest strictly with the relevant embassy or immigration authority.',
      },
      {
        question: 'Are statutory embassy fees separated from consultancy charges?',
        answer:
          'Yes. Every visa quotation clearly separates Decent Aviation advisory fees from government consular charges and third-party biometric center fees such as VFS Global, TLScontact, or BLS.',
      },
      {
        question: 'Should I pay for non-refundable flight tickets before my visa is approved?',
        answer:
          'Embassies generally advise against purchasing non-refundable tickets prior to approval. We help align structured travel itineraries and hotel plans for your visa file without unnecessary cancellation exposure.',
      },
      {
        question: 'Can I request customized Makkah & Madinah Umrah or international family packages?',
        answer:
          'Yes. Choose Economy, Standard, Premium, Luxury, or Custom Umrah packages—with flight-inclusive or land-only options—showing transparent walking distances to the Haram courtyards and Haramain high-speed rail transfers.',
      },
      {
        question: 'Can I switch display currency (PKR, USD, AED, GBP, EUR) and pay transparently?',
        answer:
          'Yes. Select PKR (default) or another preferred currency in the header or footer switcher to view indicative benchmarks, and receive a finalized written invoice from our Islamabad travel desk on +92 315 5377688.',
      },
    ],
  },
  'flights/route.html': {
    routePath: '/flights/route',
    canonicalPath: '/flight-booking',
    title: 'Flight Route Template | Decent Aviation',
    description: 'Internal route template for Decent Aviation flight guides.',
    h1: 'Flight Route Template',
    eyebrow: 'Internal Template',
    lead: 'Browse live flight routes at /flight-booking.',
    highlights: [],
    noindex: true,
  },
  'flights/index.html': {
    routePath: '/flights',
    canonicalPath: '/flight-booking',
    title: 'Cheap Flights Pakistan & Online Booking | Decent Aviation',
    description:
      'Book cheap flights from Pakistan, sasta tickets, domestic & international airfares from Islamabad, Lahore & Karachi across PIA, Emirates, Saudia & more.',
    h1: 'Cheap Flights Pakistan & International Flight Booking',
    eyebrow: 'Live Airline Tariff & Multi-City Desk',
    lead: 'Compare Economy, Premium Economy, Business Class, First Class, and multi-city open-jaw flight itineraries across 6,074+ global airports with dedicated ticketing specialists.',
    highlights: [
      'One-way, return, multi-city & open-jaw international airline itineraries',
      'Group, family, student & corporate fare coordination',
      '24/7 schedule change assistance & transparent fare conditions',
    ],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Flights', path: '/flight-booking' },
    ],
    serviceSchema: {
      name: 'International & Domestic Flight Ticketing',
      serviceType: 'Airline Reservation & Multi-City Airfare Quotations',
      description: 'International and domestic flight reservations across 6,074+ global airports.',
      offers: ['Economy & Premium Economy', 'Business & First Class', 'Multi-City & Group Fares'],
    },
    howTo: {
      name: 'How to Request and Confirm a Flight Quote with Decent Aviation',
      description: 'Step-by-step verified flight enquiry and ticketing process.',
      steps: [
        { name: 'Submit Route & Cabin Preferences', text: 'Receive an instant DAV tracking reference.' },
        { name: 'Live Carrier Tariff Verification', text: 'Our ticketing specialists check real airline schedules and baggage rules.' },
        { name: 'Ticket Issuance & Receipt', text: 'Receive confirmed PNR, e-ticket record, and transparent fare breakdown.' },
      ],
    },
    faqs: [
      {
        question: 'Can Decent Aviation arrange multi-city and open-jaw flight itineraries?',
        answer: 'Yes. You can fly into one international city and return from another with unified baggage and connection coordination.',
      },
      {
        question: 'Are flight fares verified live before ticket issuance?',
        answer: 'Yes. Every quotation is verified against live airline inventory and disclosed fare rules prior to payment.',
      },
    ],
  },
  'flight-booking/index.html': {
    routePath: '/flight-booking',
    canonicalPath: '/flight-booking',
    title: 'Cheap Flights Pakistan & Online Booking | Decent Aviation',
    description:
      'Book cheap flights from Pakistan, sasta tickets, domestic & international airfares from Islamabad, Lahore & Karachi across PIA, Emirates, Saudia & more.',
    h1: 'Cheap Flights Pakistan & International Flight Booking',
    eyebrow: 'Live Airline Tariff & Multi-City Desk',
    lead: 'Request verified airline quotes for one-way, return, multi-city, Business Class, First Class, family, and corporate routes across more than 6,074 airports worldwide.',
    highlights: [
      'All major Middle East, European, Asian, and North American full-service airlines',
      'Custom multi-city & open-jaw itineraries structured to minimize backtracking',
      'Clear baggage allowances and fare rule breakdowns prior to issuance',
    ],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Flight Booking', path: '/flight-booking' },
    ],
    serviceSchema: {
      name: 'International & Domestic Flight Ticketing',
      serviceType: 'Airline Reservation & Multi-City Airfare Quotations',
      description: 'International and domestic flight reservations across 6,074+ global airports.',
      offers: ['Economy & Premium Economy', 'Business & First Class', 'Multi-City & Group Fares'],
    },
    howTo: {
      name: 'How to Request and Confirm a Flight Quote with Decent Aviation',
      description: 'Step-by-step verified flight enquiry and ticketing process.',
      steps: [
        { name: 'Submit Route & Cabin Preferences', text: 'Receive an instant DAV tracking reference.' },
        { name: 'Live Carrier Tariff Verification', text: 'Our ticketing specialists check real airline schedules and baggage rules.' },
        { name: 'Ticket Issuance & Receipt', text: 'Receive confirmed PNR, e-ticket record, and transparent fare breakdown.' },
      ],
    },
    faqs: [
      {
        question: 'Can Decent Aviation arrange multi-city and open-jaw flight itineraries?',
        answer: 'Yes. You can fly into one international city and return from another with unified baggage and connection coordination.',
      },
      {
        question: 'Are flight fares verified live before ticket issuance?',
        answer: 'Yes. Every quotation is verified against live airline inventory and disclosed fare rules prior to payment.',
      },
    ],
  },
  'visa-services/index.html': {
    routePath: '/visa-services',
    canonicalPath: '/visa-services',
    title: 'Global Visa Consultancy & Guides | Decent Aviation',
    description:
      'Structured visa consultancy for UK, USA, Canada, Australia, Schengen Europe, Malaysia, Japan, Turkey, and 45+ destinations with transparent fee guidance.',
    h1: 'Global Visa Consultancy & Country Documentation Guides',
    eyebrow: 'Embassy-Compliant Documentation Support',
    lead: 'Structured visa file preparation, travel itinerary verification, and official embassy checklists covering Tourist, Business, Family Visit, Student, and Schengen visas across 45 destinations.',
    highlights: [
      'Detailed country checklists for UK, USA, Canada, Schengen, Australia, Japan & GCC/Asia',
      'Clear separation between statutory embassy fees and optional advisory service fees',
      'Transparent compliance: decisions remain strictly with issuing government authorities',
    ],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Visa Consultancy', path: '/visa-services' },
    ],
    serviceSchema: {
      name: 'Global Visa Consultancy',
      serviceType: 'Visa Application Preparation & Document Checklist Advisory',
      description: 'Country-specific visa preparation and documentation guidance across 45+ destinations.',
      offers: ['Schengen Visa Files', 'UK, USA, Canada & Australia Visas', 'Asian eVisas & Digital Arrival Cards'],
    },
    howTo: {
      name: 'How Visa Documentation Support Works at Decent Aviation',
      description: 'Transparent 3-part fee structure and application checklist preparation.',
      steps: [
        { name: 'Nationality & Purpose Assessment', text: 'Review passport eligibility, travel purpose, and official destination portal criteria.' },
        { name: 'Checklist & Form Preparation', text: 'Assemble supporting financial, employment, flight itinerary, and hotel booking documents.' },
        { name: 'Official Submission Guidance', text: 'Review itemized government visa fees and biometric VAC center submission steps.' },
      ],
    },
    faqs: [
      {
        question: 'Are visa consultancy fees separate from government embassy fees?',
        answer: 'Yes. We clearly separate Decent Aviation advisory charges from statutory government embassy fees and VAC biometric costs.',
      },
      {
        question: 'Does Decent Aviation guarantee visa approvals or faster embassy slots?',
        answer: 'Never. Final visa decisions and appointment schedules belong strictly to the issuing embassy or immigration authority.',
      },
    ],
  },
  'umrah-packages/index.html': {
    routePath: '/umrah-packages',
    canonicalPath: '/umrah-packages',
    title: 'Umrah Packages (Economy to Luxury) | Decent Aviation',
    description:
      'Thoughtfully structured Makkah and Madinah Umrah packages with verified Haram proximity, family rooms, Haramain rail options, and visa guidance.',
    h1: 'Makkah & Madinah Umrah Pilgrimage Packages',
    eyebrow: 'Economy, Standard, Premium & Luxury Umrah',
    lead: 'Plan individual, family, or group Umrah departures with verified Makkah and Madinah hotel walking distances, return flight quotes, visa processing support, and Haramain high-speed rail transfers.',
    highlights: [
      '7, 10, 14, and 21-night Economy to Clock Tower Luxury packages',
      'Flight-included and land-only Umrah options for global departures',
      'Private family rooms (Quad, Triple, Double, Suite) with honest Haram proximity disclosure',
    ],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Umrah Packages', path: '/umrah-packages' },
    ],
    serviceSchema: {
      name: 'Umrah Pilgrimage Coordination',
      serviceType: 'Umrah Visa, Flights, Makkah & Madinah Hotels & Saudi Ground Transfers',
      description: 'Structured Umrah travel packages from Economy to Luxury with transparent hotel proximity.',
      offers: ['Economy Umrah', 'Standard & Family Umrah', 'Premium & Luxury Haram-View Umrah'],
    },
    howTo: {
      name: 'How to Arrange an Umrah Package Quote',
      description: 'Transparent Umrah accommodation, flight, and ground transfer customization.',
      steps: [
        { name: 'Choose Package Tier & Departure Airport', text: 'Select Economy, Standard, Premium, Luxury, or Customized Umrah from any departure city.' },
        { name: 'Confirm Hotel Proximity & Transfers', text: 'Verify Makkah and Madinah hotel walking distances to the Haram courtyards plus rail or coach transport.' },
        { name: 'Verify Live Supplier Availability', text: 'Our Umrah desk confirms seasonal room allocations, inclusions, and written fare quotations.' },
      ],
    },
    faqs: [
      {
        question: 'Are Makkah and Madinah walking distances disclosed honestly?',
        answer: 'Yes. Every Umrah package clearly states distance in meters to the Haram courtyards or whether shuttle access is used.',
      },
      {
        question: 'Can I book a land-only Umrah package without international flights?',
        answer: 'Yes. We prepare both flight-inclusive and land-only Umrah itineraries with Haramain High-Speed Rail options.',
      },
    ],
  },
  'hotel-booking/index.html': {
    routePath: '/hotel-booking',
    canonicalPath: '/hotel-booking',
    title: 'International Hotel Reservations | Decent Aviation',
    description:
      'Reserve 3-star, 4-star, 5-star, and luxury hotels worldwide with verified supplier availability, family rooms, and transparent cancellation terms.',
    h1: 'International Hotel & Resort Reservations',
    eyebrow: 'Global Hospitality & Corporate Lodging',
    lead: 'Book verified 3-star, 4-star, 5-star, and luxury city hotels, family suites, and resorts worldwide with clear refundable cancellation rules and corporate invoicing.',
    highlights: [
      'Verified supplier availability in Dubai, Makkah, Madinah, London, Paris, Istanbul, Tokyo & more',
      'Family connecting rooms, airport transfers, and meal-plan options',
      'Transparent cancellation & no-show policies before payment',
    ],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Hotel Booking', path: '/hotel-booking' },
    ],
    serviceSchema: {
      name: 'International Hotel Reservations',
      serviceType: 'Global Hotel Booking & Corporate Accommodation',
      description: '3-star to Luxury hotel bookings worldwide with transparent cancellation rules.',
    },
    faqs: [
      {
        question: 'Why are room rates confirmed by quote instead of simulated prices?',
        answer: 'Hotel tariffs change daily by occupancy, meal plan, and refund terms, so our desk checks real supplier availability for accurate written quotes.',
      },
      {
        question: 'Can you arrange family connecting rooms or corporate rates?',
        answer: 'Yes. Specify bedding, guest ages, or venue proximity in our enquiry widget for matched 3-star to luxury room quotes.',
      },
    ],
  },
  'destinations/index.html': {
    routePath: '/destinations',
    canonicalPath: '/destinations',
    title: '45 Destination Travel & Visa Guides | Decent Aviation',
    description:
      'Explore 45 country travel guides with visa requirements, official portals, primary airport codes, interactive routes, and hotel zones worldwide.',
    h1: '45 Destination Travel & Visa Guides',
    eyebrow: 'Worldwide Country Directory',
    lead: 'Browse structured travel and visa guides for 45 countries across Asia, Europe (Schengen), the United Kingdom, North America, Oceania, and Middle East & Africa.',
    highlights: [
      'Official embassy & eVisa portal links for every listed country',
      'Primary international arrival airport codes & recommended hotel districts',
      'Required document checklists, proposed itineraries & country-specific FAQs',
    ],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Destinations', path: '/destinations' },
    ],
  },
  'destinations/detail.html': {
    routePath: '/destinations/detail',
    canonicalPath: '/destinations',
    title: 'Destination Travel & Visa Guide | Decent Aviation',
    description:
      'Detailed country travel guide featuring visa checklists, official embassy portals, airport corridors, sample itineraries, and hotel zones.',
    h1: 'Country Travel & Visa Advisory Guide',
    eyebrow: 'Destination Dossier',
    lead: 'Country-level travel intelligence covering official visa checklists, portal references, arrival airports, hotel districts, and itinerary planning.',
    highlights: [
      'Structured visa requirements and mandatory document checklist',
      'Major arrival airports and multi-city connecting routes',
    ],
    noindex: true,
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Destinations', path: '/destinations' },
    ],
  },
  'about/index.html': {
    routePath: '/about',
    canonicalPath: '/about',
    title: 'About Decent Aviation | Travel Specialists',
    description:
      'Learn about Decent Aviation—our international flight desk, visa documentation consultancy, Umrah coordination, and corporate hotel support.',
    h1: 'About Decent Aviation',
    eyebrow: 'Experience, Precision & Client Transparency',
    lead: 'Based at Office # 02-B, Mezzanine Floor, Fayyaz Plaza, Fazal E Haq Road, Blue Area (Near PIA Head Office), Islamabad, Pakistan, Decent Aviation provides structured airline ticketing, ethical visa file preparation, Makkah & Madinah Umrah coordination, and hotel reservations worldwide.',
    highlights: [
      'Direct specialist desk in Blue Area, Islamabad handling international airfares and visa documentation',
      'Strict policy of honest quotation accuracy and ethical visa advisory disclaimers',
    ],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'About Us', path: '/about' },
    ],
    faqs: [
      {
        question: 'What travel services does Decent Aviation coordinate?',
        answer: 'We coordinate international and domestic flights across 6,074+ IATA airports, visa documentation consultancy across 45 countries, Umrah packages, and global hotel bookings.',
      },
      {
        question: 'How does Decent Aviation keep quotes and fees transparent?',
        answer: 'Every enquiry receives a unique DAV reference, dedicated specialist assignment, and itemized separation between consultancy charges and government or airline fees.',
      },
    ],
  },
  'contact/index.html': {
    routePath: '/contact',
    canonicalPath: '/contact',
    title: 'Contact Our Travel Experts | Decent Aviation',
    description:
      'Reach Decent Aviation in Blue Area Islamabad by WhatsApp, phone, email, or office visit for flight quotes, visa assistance, Umrah packages, and hotels.',
    h1: 'Contact Our Travel & Visa Desk',
    eyebrow: 'Direct Specialist Assistance',
    lead: 'Speak directly with Decent Aviation ticketing and visa specialists by phone, email, WhatsApp concierge, or visit our Blue Area office near PIA Head Office in Islamabad, Pakistan.',
    highlights: [
      `Phone / WhatsApp: ${DEFAULT_SITE_SETTINGS.phone}`,
      `Email: ${DEFAULT_SITE_SETTINGS.email}`,
      `Office: ${DEFAULT_SITE_SETTINGS.officeAddress}`,
      `Social: Facebook (Decent Aviation) · Instagram (@decent_aviation)`,
    ],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Contact', path: '/contact' },
    ],
    faqs: [
      {
        question: 'What is the quickest way to follow up on an existing quote reference?',
        answer: 'Include your DAV enquiry reference code when messaging our WhatsApp desk on +92 315 5377688 or submitting the contact form.',
      },
      {
        question: 'Can I visit the Decent Aviation office in Islamabad?',
        answer: 'Yes. Visit Office # 02-B, Mezzanine Floor, Fayyaz Plaza, Fazal E Haq Road, Blue Area (Near PIA Head Office), Islamabad, Monday to Saturday.',
      },
    ],
  },
  'blog/index.html': {
    routePath: '/blog',
    canonicalPath: '/blog',
    title: 'Travel Blog & Visa Updates | Decent Aviation',
    description:
      'Verified visa updates, multi-city flight booking tips, Umrah planning guides, and airport arrival checklists prepared by Decent Aviation specialists.',
    h1: 'Travel Insights, Visa Briefings & Flight Guides',
    eyebrow: 'Editorial Travel Library',
    lead: 'Practical briefings prepared by Decent Aviation advisors covering Schengen jurisdiction rules, open-jaw airfares, Umrah proximity planning, and digital arrival cards across Asia.',
    highlights: [
      'Schengen Main-Destination Embassy Selection Explained',
      'Multi-City & Open-Jaw Flight Itinerary Planning',
      'Makkah & Madinah Umrah Preparation Checklist',
      'MDAC, SGAC & IMUGA Digital Arrival Cards Across Asia',
    ],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Travel Blog', path: '/blog' },
    ],
  },
  'blog/post.html': {
    routePath: '/blog/post',
    canonicalPath: '/blog',
    title: 'Travel Briefing | Decent Aviation Blog',
    description:
      'Expert travel advisory, visa preparation guidance, digital arrival card checklists, and flight planning briefings published by Decent Aviation.',
    h1: 'Travel Advisory Briefing',
    eyebrow: 'Decent Aviation Editorial',
    lead: 'In-depth guidance on visa preparation, airport entry requirements, Umrah logistics, and multi-city airfare strategy.',
    highlights: ['Practical compliance guidance and trip preparation checklists'],
    ogType: 'article',
    noindex: true,
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Travel Blog', path: '/blog' },
    ],
  },
  'privacy-policy/index.html': {
    routePath: '/privacy-policy',
    canonicalPath: '/privacy-policy',
    title: 'Privacy Policy | Decent Aviation',
    description:
      'Read the Privacy Policy for Decent Aviation, covering travel quote terms, visa advisory disclosures, and traveller data privacy.',
    h1: 'Privacy Policy',
    eyebrow: 'Legal & Governance',
    lead: 'How Decent Aviation collects, protects, and processes passenger details submitted for flight quotations, hotel bookings, Umrah planning, and visa documentation support.',
    highlights: ['Strict traveller confidentiality and purpose-limited quotation processing'],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Privacy Policy', path: '/privacy-policy' },
    ],
  },
  'terms-and-conditions/index.html': {
    routePath: '/terms-and-conditions',
    canonicalPath: '/terms-and-conditions',
    title: 'Terms and Conditions | Decent Aviation',
    description:
      'Read the Terms and Conditions for Decent Aviation, covering travel quote terms, visa advisory disclosures, and ticketing rules.',
    h1: 'Terms and Conditions',
    eyebrow: 'Legal & Governance',
    lead: 'Terms governing flight fare validity, hotel supplier reservations, Umrah packages, and independent visa documentation consultancy provided by Decent Aviation.',
    highlights: ['Live tariff quotation terms and independent government visa authority disclosure'],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Terms and Conditions', path: '/terms-and-conditions' },
    ],
  },
  'refund-policy/index.html': {
    routePath: '/refund-policy',
    canonicalPath: '/refund-policy',
    title: 'Refund and Cancellation Policy | Decent Aviation',
    description:
      'Read the Refund and Cancellation Policy for Decent Aviation, covering airline fare rules, hotel cancellation terms, and statutory visa fees.',
    h1: 'Refund and Cancellation Policy',
    eyebrow: 'Legal & Governance',
    lead: 'Clear breakdown of airline ticket refundability, hotel free-cancellation windows, Umrah ground supplier terms, and non-refundable statutory embassy fees.',
    highlights: ['Airline fare rule transparency prior to ticket issuance'],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Refund Policy', path: '/refund-policy' },
    ],
  },
  'cookie-policy/index.html': {
    routePath: '/cookie-policy',
    canonicalPath: '/cookie-policy',
    title: 'Cookie Policy | Decent Aviation',
    description:
      'Read the Cookie Policy for Decent Aviation explaining essential functional browser preferences and privacy-conscious analytics.',
    h1: 'Cookie Policy',
    eyebrow: 'Legal & Governance',
    lead: 'Overview of essential local browser storage used by Decent Aviation for display currency selection and interface preferences.',
    highlights: ['Minimal functional preferences without intrusive ad-tech tracking'],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Cookie Policy', path: '/cookie-policy' },
    ],
  },
  '404.html': {
    routePath: '/404',
    canonicalPath: '/404',
    title: 'Page Not Found | Decent Aviation',
    description:
      'The requested page or travel guide was not found on Decent Aviation. Return home or browse our 45+ country flight and visa guides.',
    h1: 'Page Not Found',
    eyebrow: '404 — Route Unavailable',
    lead: 'The page or destination guide you requested could not be found. Use the links below to explore Decent Aviation flight booking, visa consultancy, or our 45 country guides.',
    highlights: ['Browse 45+ Destination Guides', 'Return to Decent Aviation Homepage'],
    noindex: true,
  },
};

export function clampSeoDescription(raw: string, fallbackTail?: string): string {
  const clean = raw.replace(/\s+/g, ' ').trim();
  if (clean.length >= 120 && clean.length <= 160) return clean;
  if (clean.length > 160) {
    const sliced = clean.slice(0, 157);
    const lastSpace = sliced.lastIndexOf(' ');
    return `${sliced.slice(0, lastSpace > 120 ? lastSpace : 157).replace(/[.,;:\s]+$/, '')}...`;
  }
  const tail =
    fallbackTail ||
    'Compare flights, check official visa documents, and request tailored travel quotes with Decent Aviation.';
  const combined = `${clean}${clean.endsWith('.') ? '' : '.'} ${tail}`.trim();
  if (combined.length <= 160) return combined;
  const sliced = combined.slice(0, 157);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${sliced.slice(0, lastSpace > 120 ? lastSpace : 157).replace(/[.,;:\s]+$/, '')}...`;
}

export function buildDestinationStaticSeo(
  dest: DestinationData,
  ogImagePath: string
): StaticPageSeoInput {
  return {
    routePath: dest.urlPath,
    canonicalPath: dest.urlPath,
    title: dest.seo.title,
    description: clampSeoDescription(
      dest.seo.description,
      `Explore flights to ${dest.capital}, required visa documents, official portals, and hotel areas with Decent Aviation.`
    ),
    h1: `${dest.name} Travel & Visa Guide`,
    eyebrow: `${dest.capital} · Best time: ${dest.bestTimeToVisit}`,
    lead: dest.heroSummary,
    highlights: [
      `Visa summary: ${dest.visaInfo.summary}`,
      `Official portal: ${dest.visaInfo.officialPortalName}`,
      `Primary arrival airports: ${dest.flightInfo.arrivalAirports
        .map((a) => `${a.city} (${a.code})`)
        .join(', ')}`,
      `Recommended stay areas: ${dest.accommodationInfo.popularCities.join(', ')}`,
    ],
    ogImage: ogImagePath,
    ogType: 'website',
    dateModified: dest.visaInfo.lastUpdated,
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Destinations', path: '/destinations' },
      { name: dest.name, path: dest.urlPath },
    ],
    destinationSchema: {
      name: dest.name,
      description: dest.heroSummary,
      officialPortalUrl: dest.visaInfo.officialPortalUrl,
      attractions: dest.travelGuide.attractions,
    },
    faqs: dest.faqs,
  };
}

export function buildBlogStaticSeo(post: BlogPost): StaticPageSeoInput {
  const desc = clampSeoDescription(
    post.metaDescription,
    'Read verified travel insights, airport tips, and immigration preparation checklists from Decent Aviation.'
  );
  return {
    routePath: `/blog/${post.slug}`,
    canonicalPath: `/blog/${post.slug}`,
    title: post.seoTitle || `${post.title} | Decent Aviation`,
    description: desc,
    h1: post.title,
    eyebrow: `${post.category} · Updated ${post.updatedAt}`,
    lead: post.sections[0]?.body || post.metaDescription,
    quickAnswer: post.metaDescription,
    sections: post.sections,
    highlights: post.sections.slice(0, 3).map((s) => `${s.heading}: ${s.body}`),
    ogImage: '/og-cover.jpg',
    ogType: 'article',
    dateModified: post.updatedAt,
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Travel Blog', path: '/blog' },
      { name: post.title, path: `/blog/${post.slug}` },
    ],
    articleSchema: {
      headline: post.title,
      description: desc,
      author: post.author,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
    },
    faqs: post.faqs,
  };
}

export function buildFlightRouteStaticSeo(route: FlightRouteData): StaticPageSeoInput {
  const desc = clampSeoDescription(
    route.metaDescription,
    `Compare ${route.originCity} (${route.originCode}) to ${route.destCity} (${route.destCode}) airlines, baggage rules, and live quotes with Decent Aviation.`
  );
  return {
    routePath: `/flights/${route.slug}`,
    canonicalPath: `/flights/${route.slug}`,
    title: route.seoTitle,
    description: desc,
    h1: `${route.originCity} to ${route.destCity} Flights (${route.originCode} → ${route.destCode})`,
    eyebrow: `${route.originAirport} → ${route.destAirport}`,
    lead: route.quickAnswer,
    quickAnswer: route.quickAnswer,
    highlights: [
      `Flight duration: ${route.flightDuration} (${route.distanceKm.toLocaleString()} km)`,
      `Cheapest months to fly: ${route.cheapestMonths}`,
      `Peak season: ${route.peakMonths}`,
      `Airlines: ${route.airlines.map((a) => `${a.name} (${a.type})`).join(', ')}`,
    ],
    comparisonTable: {
      caption: `Airlines flying from ${route.originCity} (${route.originCode}) to ${route.destCity} (${route.destCode})`,
      headers: ['Airline', 'Routing', 'Duration', 'Baggage Allowance', 'Notes'],
      rows: route.airlines.map((a) => [a.name, a.type, a.duration, a.baggage, a.note]),
    },
    sections: [
      { heading: 'Baggage & Fare Tips', body: route.baggageSummary },
      { heading: 'Airport & Check-In Tips', body: route.airportTips },
      { heading: 'Visa & Entry Checklist', body: route.visaAndEntryNote },
      ...(route.zamzamNote
        ? [{ heading: 'Zamzam Water & Umrah Allowance', body: route.zamzamNote }]
        : []),
    ],
    ogImage: '/og-cover.jpg',
    ogType: 'website',
    dateModified: '2026-12-31',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Flights', path: '/flight-booking' },
      { name: `${route.originCity} to ${route.destCity}`, path: `/flights/${route.slug}` },
    ],
    serviceSchema: {
      name: `${route.originCity} to ${route.destCity} Flight Booking`,
      serviceType: 'International & Domestic Airline Ticketing',
      description: desc,
      offers: route.airlines.map((a) => `${a.name} (${a.type})`),
    },
    faqs: route.faqs,
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function buildJsonLdSchemas(
  seo: StaticPageSeoInput,
  canonicalOrigin: string
): Record<string, unknown>[] {
  const origin = canonicalOrigin.replace(/\/+$/, '');
  const canonicalUrl = `${origin}${seo.canonicalPath === '/' ? '/' : seo.canonicalPath}`;
  const ogImg = seo.ogImage
    ? seo.ogImage.startsWith('http')
      ? seo.ogImage
      : `${origin}${seo.ogImage}`
    : `${origin}/og-cover.jpg`;
  const orgId = `${origin}/#organization`;

  const schemas: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'TravelAgency',
      '@id': orgId,
      name: DEFAULT_SITE_SETTINGS.companyName,
      url: origin,
      image: `${origin}/og-cover.jpg`,
      logo: `${origin}/icon-192.png`,
      description: DEFAULT_SITE_SETTINGS.seoDefaultDescription,
      telephone: DEFAULT_SITE_SETTINGS.phone,
      email: DEFAULT_SITE_SETTINGS.email,
      address: {
        '@type': 'PostalAddress',
        streetAddress: DEFAULT_SITE_SETTINGS.officeAddress,
        addressLocality: 'Islamabad',
        addressRegion: 'Islamabad Capital Territory',
        postalCode: '44000',
        addressCountry: 'PK',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 33.7118,
        longitude: 73.0631,
      },
      hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        DEFAULT_SITE_SETTINGS.officeAddress
      )}`,
      sameAs: [
        DEFAULT_SITE_SETTINGS.facebookUrl || 'https://www.facebook.com/DecentAviation',
        DEFAULT_SITE_SETTINGS.instagramUrl || 'https://www.instagram.com/decent_aviation/',
        'https://www.google.com/search?sca_esv=181bd26031b750bc&sxsrf=AKL5yDjPiR7nlSDwfuCYOa4MBFLKBqEVeg%3A1796896592491&q=Decent%20Aviation&stick=H4sIAAAAAAAAAONgU1IxqDC2SElLSjMwt0hMSTYyTDa1MqhINEyxTLM0tDBLSU0yTDFdxMrvkpqcmlei4FiWmViSmZ8HAMdmwaw6AAAA&mat=CQWmwyqMN0h4&ved=2ahUKEwi3pd-4yciYAxUOzwIHHQNOFfoQrMcEegQIHxAC',
      ],
      openingHours: 'Mo-Sa 09:00-20:00',
      priceRange: '$$',
      areaServed: ['Islamabad', 'Rawalpindi', 'Pakistan', 'Worldwide'],
      knowsAbout: [
        'Cheap Flights Pakistan',
        'GDS Flight Ticketing',
        'International Flight Bookings',
        'Multi-City & Open-Jaw Airfare',
        'Global Visa Consultancy',
        'Visa Consultancy',
        'Schengen Visa Documentation',
        'Umrah Packages',
        'Umrah Pilgrimage Packages',
        'International Hotel Reservations',
      ],
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: DEFAULT_SITE_SETTINGS.phone,
        email: DEFAULT_SITE_SETTINGS.email,
        contactType: 'customer service',
        availableLanguage: ['English', 'Urdu', 'Arabic'],
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: seo.title,
      description: seo.description,
      url: canonicalUrl,
      ...(seo.dateModified ? { dateModified: seo.dateModified } : {}),
      isPartOf: { '@id': `${origin}/#website` },
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['[data-speakable="true"]', 'h1'],
      },
    },
  ];

  if (seo.includeWebsiteSearch) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${origin}/#website`,
      name: DEFAULT_SITE_SETTINGS.companyName,
      url: origin,
      publisher: { '@id': orgId },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${origin}/destinations?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    });
  }

  if (seo.breadcrumbs && seo.breadcrumbs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: seo.breadcrumbs.map((b, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: b.name,
        item: `${origin}${b.path}`,
      })),
    });
  }

  if (seo.serviceSchema) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: seo.serviceSchema.name,
      serviceType: seo.serviceSchema.serviceType,
      description: seo.serviceSchema.description,
      provider: { '@id': orgId },
      areaServed: 'Worldwide',
      url: canonicalUrl,
      ...(seo.serviceSchema.offers && seo.serviceSchema.offers.length > 0
        ? {
            hasOfferCatalog: {
              '@type': 'OfferCatalog',
              name: `${seo.serviceSchema.name} Options`,
              itemListElement: seo.serviceSchema.offers.map((offerName) => ({
                '@type': 'Offer',
                itemOffered: {
                  '@type': 'Service',
                  name: offerName,
                },
              })),
            },
          }
        : {}),
    });
  }

  if (seo.destinationSchema) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'TouristDestination',
      name: seo.destinationSchema.name,
      description: seo.destinationSchema.description,
      url: canonicalUrl,
      ...(seo.destinationSchema.officialPortalUrl
        ? { sameAs: seo.destinationSchema.officialPortalUrl }
        : {}),
      ...(seo.destinationSchema.attractions && seo.destinationSchema.attractions.length > 0
        ? {
            includesAttraction: seo.destinationSchema.attractions.map((attr) => ({
              '@type': 'TouristAttraction',
              name: attr,
            })),
          }
        : {}),
    });
  }

  if (seo.articleSchema) {
    const isNamedAuthor = seo.articleSchema.author.includes(',');
    const authorName = isNamedAuthor
      ? seo.articleSchema.author.split(',')[0].trim()
      : seo.articleSchema.author;
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      inLanguage: 'en',
      headline: seo.articleSchema.headline,
      description: seo.articleSchema.description,
      image: ogImg,
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
      author: {
        '@type': isNamedAuthor ? 'Person' : 'Organization',
        ...(!isNamedAuthor ? { '@id': orgId } : {}),
        name: authorName,
        ...(isNamedAuthor ? { jobTitle: seo.articleSchema.author.split(',')[1]?.trim() } : {}),
      },
      publisher: { '@id': orgId },
      datePublished: seo.articleSchema.datePublished,
      dateModified: seo.articleSchema.dateModified,
    });
  }

  if (seo.howTo && seo.howTo.steps.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: seo.howTo.name,
      description: seo.howTo.description,
      step: seo.howTo.steps.map((s, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        name: s.name,
        text: s.text,
      })),
    });
  }

  if (seo.faqs && seo.faqs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: seo.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer,
        },
      })),
    });
  }

  return schemas;
}

export function buildSemanticRootFallbackHtml(seo: StaticPageSeoInput): string {
  const navLinks = CORE_NAV_LINKS.map(
    (item) => `<a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`
  ).join(' · ');

  const quickAnswerHtml = seo.quickAnswer
    ? `<p data-speakable="true">${escapeHtml(seo.quickAnswer)}</p>`
    : '';

  const highlightsHtml =
    seo.highlights.length > 0
      ? `<ul>${seo.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>`
      : '';

  const tableHtml = seo.comparisonTable
    ? `<table><caption>${escapeHtml(seo.comparisonTable.caption)}</caption><thead><tr>${seo.comparisonTable.headers
        .map((h) => `<th>${escapeHtml(h)}</th>`)
        .join('')}</tr></thead><tbody>${seo.comparisonTable.rows
        .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`)
        .join('')}</tbody></table>`
    : '';

  const sectionsHtml =
    seo.sections && seo.sections.length > 0
      ? seo.sections
          .map((s) => `<section><h2>${escapeHtml(s.heading)}</h2><p>${escapeHtml(s.body)}</p></section>`)
          .join('')
      : '';

  const faqsHtml =
    seo.faqs && seo.faqs.length > 0
      ? `<section aria-label="Frequently Asked Questions"><h2>Frequently Asked Questions</h2><dl>${seo.faqs
          .map((f) => `<dt>${escapeHtml(f.question)}</dt><dd>${escapeHtml(f.answer)}</dd>`)
          .join('')}</dl></section>`
      : '';

  const allFlightRouteLinks = FLIGHT_ROUTES.map(
    (r) =>
      `<a href="/flights/${escapeHtml(r.slug)}">${escapeHtml(`${r.originCity} to ${r.destCity} (${r.originCode}–${r.destCode})`)}</a>`
  ).join(' · ');

  const allDestinationLinks = ALL_DESTINATIONS.map(
    (d) => `<a href="${escapeHtml(d.urlPath)}">${escapeHtml(d.name)}</a>`
  ).join(' · ');

  const allBlogLinks = INITIAL_BLOG_POSTS.map(
    (b) => `<a href="/blog/${escapeHtml(b.slug)}">${escapeHtml(b.title)}</a>`
  ).join(' · ');

  return `<div class="sr-only max-w-5xl mx-auto px-4 py-8 text-[#162332] bg-[#F6F4EF]">
      <header class="border-b border-slate-200 pb-4 mb-6">
        <p><a href="/" aria-label="Decent Aviation Home"><strong>Decent Aviation</strong></a> — ${escapeHtml(DEFAULT_SITE_SETTINGS.phone)} · <a href="mailto:${escapeHtml(DEFAULT_SITE_SETTINGS.email)}">${escapeHtml(DEFAULT_SITE_SETTINGS.email)}</a></p>
        <nav aria-label="Primary Navigation">${navLinks}</nav>
      </header>
      <main id="main-content">
        <p>${escapeHtml(seo.eyebrow)}</p>
        <h1>${escapeHtml(seo.h1)}</h1>
        ${quickAnswerHtml}
        <p>${escapeHtml(seo.lead)}</p>
        ${highlightsHtml}
        ${tableHtml}
        ${sectionsHtml}
        ${faqsHtml}
        <section aria-label="Popular Pakistan Flight Routes">
          <h2>Popular Pakistan Flight Routes</h2>
          <p>${allFlightRouteLinks}</p>
        </section>
        <section aria-label="All Country Visa and Travel Guides">
          <h2>All ${ALL_DESTINATIONS.length} Country Visa &amp; Travel Guides</h2>
          <p>${allDestinationLinks}</p>
        </section>
        <section aria-label="Travel Advisory Briefings">
          <h2>Travel Advisory Briefings &amp; Guides</h2>
          <p>${allBlogLinks}</p>
        </section>
      </main>
      <footer class="border-t border-slate-200 pt-4 mt-8 text-xs text-slate-600">
        <p>${escapeHtml(DEFAULT_SITE_SETTINGS.companyName)} · ${escapeHtml(DEFAULT_SITE_SETTINGS.officeAddress)}</p>
        <p>Facebook: ${escapeHtml(DEFAULT_SITE_SETTINGS.facebookHandle || 'Decent Aviation')} · Instagram: ${escapeHtml(DEFAULT_SITE_SETTINGS.instagramHandle || '@decent_aviation')}</p>
        <p><a href="/privacy-policy">Privacy Policy</a> · <a href="/terms-and-conditions">Terms and Conditions</a> · <a href="/refund-policy">Refund Policy</a> · <a href="/cookie-policy">Cookie Policy</a> · <a href="https://amgvisa.com" target="_blank" rel="noopener noreferrer">Powered by AMG</a></p>
      </footer>
    </div>`;
}

export function injectStaticSeoIntoHtml(
  templateHtml: string,
  seo: StaticPageSeoInput,
  canonicalOrigin: string
): string {
  const origin = canonicalOrigin.replace(/\/+$/, '');
  const canonicalUrl = `${origin}${seo.canonicalPath === '/' ? '/' : seo.canonicalPath}`;
  const ogImg = seo.ogImage
    ? seo.ogImage.startsWith('http')
      ? seo.ogImage
      : `${origin}${seo.ogImage}`
    : `${origin}/og-cover.jpg`;
  const robotsValue = seo.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large';
  const safeTitle = escapeHtml(seo.title);
  const safeDesc = escapeHtml(seo.description);
  const safeCanonical = escapeHtml(canonicalUrl);
  const safeOgImg = escapeHtml(ogImg);
  const safeOgType = escapeHtml(seo.ogType || 'website');

  let out = templateHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="robots" content="${robotsValue}" />`
    )
    .replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:type" content="${safeOgType}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${safeOgImg}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${safeOgImg}" />`
    )
    // Remove previously injected canonical, og:url, and static schema if re-running
    .replace(/\s*<link\s+rel="canonical"[^>]*\/?>/gi, '')
    .replace(/\s*<meta\s+property="og:url"[^>]*\/?>/gi, '')
    .replace(/\s*<script[^>]*id="pwt-structured-data"[^>]*>[\s\S]*?<\/script>/gi, '');

  const jsonLd = JSON.stringify(buildJsonLdSchemas(seo, origin)).replace(/<\/script/gi, '<\\/script');
  const headAdditions = [
    `<link rel="canonical" href="${safeCanonical}" />`,
    `<meta property="og:url" content="${safeCanonical}" />`,
    `<script id="pwt-structured-data" type="application/ld+json">${jsonLd}</script>`,
  ].join('\n    ');

  out = out.replace('</head>', `    ${headAdditions}\n  </head>`);

  const semanticRoot = buildSemanticRootFallbackHtml(seo);
  if (/<div\s+id="root">[\s\S]*?(?=\s*<script\s+type="module")/i.test(out)) {
    out = out.replace(
      /<div\s+id="root">[\s\S]*?(?=\s*<script\s+type="module")/i,
      `<div id="root">\n      ${semanticRoot}\n    </div>`
    );
  } else {
    out = out.replace(/<div\s+id="root"><\/div>/i, `<div id="root">${semanticRoot}</div>`);
  }

  return out;
}

export function buildSitemapXml(canonicalOrigin: string): string {
  const origin = canonicalOrigin.replace(/\/+$/, '');
  const staticEntries: { path: string; priority: string; lastmod: string; changefreq: string }[] = [
    { path: '/', priority: '1.0', lastmod: '2027-01-01', changefreq: 'weekly' },
    { path: '/flight-booking', priority: '0.9', lastmod: '2027-01-01', changefreq: 'weekly' },
    { path: '/visa-services', priority: '0.9', lastmod: '2027-01-01', changefreq: 'weekly' },
    { path: '/umrah-packages', priority: '0.9', lastmod: '2027-01-01', changefreq: 'weekly' },
    { path: '/hotel-booking', priority: '0.8', lastmod: '2027-01-01', changefreq: 'weekly' },
    { path: '/destinations', priority: '0.9', lastmod: '2027-01-01', changefreq: 'weekly' },
    { path: '/about', priority: '0.7', lastmod: '2027-01-01', changefreq: 'monthly' },
    { path: '/contact', priority: '0.8', lastmod: '2027-01-01', changefreq: 'monthly' },
    { path: '/blog', priority: '0.8', lastmod: '2027-01-01', changefreq: 'weekly' },
    { path: '/privacy-policy', priority: '0.4', lastmod: '2027-01-01', changefreq: 'yearly' },
    { path: '/terms-and-conditions', priority: '0.4', lastmod: '2027-01-01', changefreq: 'yearly' },
    { path: '/refund-policy', priority: '0.4', lastmod: '2027-01-01', changefreq: 'yearly' },
    { path: '/cookie-policy', priority: '0.4', lastmod: '2027-01-01', changefreq: 'yearly' },
  ];

  const flightRouteEntries = FLIGHT_ROUTES.map((r) => ({
    path: `/flights/${r.slug}`,
    priority: '0.85',
    lastmod: '2027-01-01',
    changefreq: 'weekly',
  }));

  const destEntries = ALL_DESTINATIONS.map((d) => ({
    path: d.urlPath,
    priority: '0.8',
    lastmod: d.visaInfo.lastUpdated || '2026-11-18',
    changefreq: 'weekly',
  }));

  const blogEntries = INITIAL_BLOG_POSTS.map((p) => ({
    path: `/blog/${p.slug}`,
    priority: '0.7',
    lastmod: p.updatedAt || p.publishedAt || '2026-11-18',
    changefreq: 'monthly',
  }));

  const urls = [...staticEntries, ...flightRouteEntries, ...destEntries, ...blogEntries]
    .map(
      (entry) =>
        `  <url>\n    <loc>${escapeHtml(`${origin}${entry.path}`)}</loc>\n    <lastmod>${escapeHtml(entry.lastmod)}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function buildRobotsTxt(canonicalOrigin: string): string {
  const origin = canonicalOrigin.replace(/\/+$/, '');
  return `User-agent: *
Allow: /
Disallow: /admin

User-agent: GPTBot
Allow: /
Disallow: /admin

User-agent: OAI-SearchBot
Allow: /
Disallow: /admin

User-agent: ChatGPT-User
Allow: /
Disallow: /admin

User-agent: PerplexityBot
Allow: /
Disallow: /admin

User-agent: ClaudeBot
Allow: /
Disallow: /admin

User-agent: Anthropic-AI
Allow: /
Disallow: /admin

User-agent: Google-Extended
Allow: /
Disallow: /admin

Sitemap: ${origin}/sitemap.xml
# LLMs Context: ${origin}/llms.txt
`;
}

export function buildLlmsTxt(canonicalOrigin: string): string {
  const origin = canonicalOrigin.replace(/\/+$/, '');
  const coreLines = [
    `- [Homepage](${origin}/): Core services, quote widget, featured destinations, and agency standards`,
    `- [Flight Booking](${origin}/flight-booking): International & domestic flights, multi-city, business/first class, corporate & family travel`,
    `- [Visa Consultancy](${origin}/visa-services): Tourist, visit, business, family, student & documentation support`,
    `- [Umrah Packages](${origin}/umrah-packages): Economy, Standard, Premium, Luxury, Family & Customized Makkah & Madinah travel`,
    `- [Hotel Booking](${origin}/hotel-booking): Worldwide 3-star to Luxury reservations`,
    `- [Destinations Directory](${origin}/destinations): All ${ALL_DESTINATIONS.length} country travel & visa guides with interactive route map`,
    `- [Travel Blog](${origin}/blog): Verified immigration briefings and flight planning resources`,
    `- [Contact Us](${origin}/contact): Direct WhatsApp, email, and travel enquiry desk`,
  ].join('\n');

  const flightRouteLines = FLIGHT_ROUTES.map(
    (r) =>
      `- [${r.originCity} to ${r.destCity} Flights (${r.originCode}–${r.destCode})](${origin}/flights/${r.slug}): ${r.flightDuration} · Cheapest: ${r.cheapestMonths}`
  ).join('\n');

  const destLines = ALL_DESTINATIONS.map(
    (d) => `- [${d.name}](${origin}${d.urlPath}): ${d.tagline} (Updated ${d.visaInfo.lastUpdated})`
  ).join('\n');

  return `# ${DEFAULT_SITE_SETTINGS.companyName}

> International aviation and travel advisory specializing in global flight quotations (6,074+ international and domestic airports), country-specific visa documentation consultancy across ${ALL_DESTINATIONS.length} destinations, Makkah & Madinah Umrah packages, and international hotel reservations.

## Key Agency Facts & Compliance
- Canonical Website: ${origin}
- Call / WhatsApp: ${DEFAULT_SITE_SETTINGS.phone}
- Email: ${DEFAULT_SITE_SETTINGS.email}
- Office: ${DEFAULT_SITE_SETTINGS.officeAddress}
- Facebook: ${DEFAULT_SITE_SETTINGS.facebookHandle || 'Decent Aviation'}
- Instagram: ${DEFAULT_SITE_SETTINGS.instagramHandle || '@decent_aviation'}
- Hours: ${DEFAULT_SITE_SETTINGS.workingHours}
- Quote Transparency: Airfares, hotel rates, and Umrah availability are verified with live carrier tariffs or suppliers at quotation time—no fabricated pricing or simulated availability.
- Visa Policy: Decent Aviation provides structured document checklists and application assistance only. Visa approvals, processing times, and embassy appointments are never guaranteed and remain solely with the issuing government authority.

## Core Pages
${coreLines}

## Popular Pakistan Flight Routes
${flightRouteLines}

## Destination Guides
${destLines}

## Full Context
- [Extended LLM Reference](${origin}/llms-full.txt)
`;
}

export function buildLlmsFullTxt(canonicalOrigin: string): string {
  const origin = canonicalOrigin.replace(/\/+$/, '');
  const destDetails = ALL_DESTINATIONS.map(
    (d) => `### ${d.name} (${origin}${d.urlPath})
- Capital: ${d.capital} | Currency: ${d.currency} | Best Time: ${d.bestTimeToVisit}
- Visa Summary: ${d.visaInfo.summary}
- Official Portal: ${d.visaInfo.officialPortalName} (${d.visaInfo.officialPortalUrl})
- Primary Airports: ${d.flightInfo.arrivalAirports.map((a) => `${a.city} (${a.code})`).join(', ')}
- Required Documents: ${d.requiredDocuments.slice(0, 5).join('; ')}`
  ).join('\n\n');

  const routeDetails = FLIGHT_ROUTES.map(
    (r) => `### ${r.originCity} to ${r.destCity} (${origin}/flights/${r.slug})
- Duration: ${r.flightDuration} | Distance: ${r.distanceKm} km | Cheapest Months: ${r.cheapestMonths}
- Summary: ${r.quickAnswer}
- Airlines: ${r.airlines.map((a) => `${a.name} (${a.type}, ${a.baggage})`).join('; ')}`
  ).join('\n\n');

  const blogLines = INITIAL_BLOG_POSTS.map(
    (p) =>
      `- [${p.title}](${origin}/blog/${p.slug}) (${p.category}, updated ${p.updatedAt}): ${p.metaDescription}`
  ).join('\n');

  return `${buildLlmsTxt(origin)}
## Detailed Pakistan Flight Routes
${routeDetails}

## Detailed Country Summaries
${destDetails}

## Editorial Articles
${blogLines}
`;
}
