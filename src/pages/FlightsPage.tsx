import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowRight, CheckCircle2, ClipboardCheck, Clock, Compass, Plane, ShieldAlert } from 'lucide-react';
import { SeoHead } from '../features/seo/SeoHead.tsx';
import { AeoFaqSection } from '../features/seo/AeoFaqSection.tsx';
import { CONCIERGE_HERO_IMAGES, EditorialHeroBackdrop } from '../components/ScenicArtwork.tsx';
import { UniversalBookingWidget } from '../features/booking/UniversalBookingWidget.tsx';
import { CorridorRouteMap, type CorridorRouteItem } from '../features/destinations/CorridorRouteMap.tsx';
import { BlurFade } from '../shared/ui/magic-ui.tsx';
import { SplitText, SpotlightCard } from '../shared/ui/react-bits.tsx';
import { useBookingWidget } from '../features/booking/BookingWidgetContext.tsx';
import { useCurrency } from '../context/CurrencyContext.tsx';
import { useSmoothScroll } from '../components/SmoothScrollProvider.tsx';

const FLIGHT_FAQS = [
  {
    question: 'Can Decent Aviation quote multi-city and open-jaw international flights?',
    answer:
      'Yes. Our flight desk structures multi-city and open-jaw routes across airline alliances so you can land in one city and depart from another without backtracking.',
  },
  {
    question: 'Do flight quotes show real baggage allowances and change penalties before payment?',
    answer:
      'Yes. Every quotation itemizes checked baggage weight, cabin class restrictions, and carrier change or cancellation rules prior to ticketing.',
  },
  {
    question: 'Can I reserve family group seats or corporate travel itineraries across international and domestic airports?',
    answer:
      'Yes. Search across 6,074 international and domestic IATA airports in the booking widget or submit corporate and group requirements directly to our Flight Desk.',
  },
  {
    question: 'Are flight fares fabricated or locked without airline confirmation?',
    answer:
      'Never. Every schedule and fare is verified directly against live carrier inventory before issuing a confirmed PNR and ticket reference.',
  },
  {
    question: 'Which airlines can I book through Decent Aviation from Pakistan?',
    answer:
      'We issue confirmed e-tickets on PIA, Airblue, AirSial, Fly Jinnah, Emirates, Qatar Airways, Saudia, Etihad, Turkish Airlines, flydubai, Air Arabia, flynas, British Airways, and global partner carriers.',
  },
  {
    question: 'How do I check my PNR and verify my e-ticket?',
    answer:
      'Every issued ticket includes a 6-character PNR and a 13-digit e-ticket number that you can verify directly on the airline’s Manage Booking portal.',
  },
  {
    question: 'Can Decent Aviation help with ticket reissue, date changes, or refunds?',
    answer:
      'Yes. Send your PNR and preferred new dates to our WhatsApp desk before departure so we can quote the exact airline reissue penalty and fare difference or process your refund.',
  },
  {
    question: 'Can I get a verifiable flight itinerary for a visit visa application?',
    answer:
      'Yes. We prepare verifiable flight reservations matched to your visa dates so you do not have to buy a non-refundable ticket before your visa is approved.',
  },
];

const CABIN_COMPARISON = [
  {
    cabin: 'Economy Class',
    baseReturnUsd: 790,
    baggage: '20–30 kg checked · 7 kg cabin',
    seating: 'Standard ergonomic seat & meal service',
    flexibility: 'Light / Classic / Flex tiers itemized per airline',
    bestFor: 'Value-conscious solo travellers, students & flexible holidays',
  },
  {
    cabin: 'Premium Economy',
    baseReturnUsd: 1390,
    baggage: '32–40 kg checked · Priority bag drop',
    seating: 'Wider pitch, footrest & upgraded dining',
    flexibility: 'Moderate date-change penalties; seat selection options',
    bestFor: 'Long-haul family journeys seeking daytime comfort',
  },
  {
    cabin: 'Business Class',
    baseReturnUsd: 3150,
    baggage: '40 kg–2×32 kg checked · Fast-track security',
    seating: '180° lie-flat suite & worldwide lounge access',
    flexibility: 'Refundable & multi-city friendly fare families',
    bestFor: 'Corporate travel, Umrah elders & overnight intercontinental legs',
  },
  {
    cabin: 'First Class Suites',
    baseReturnUsd: 6650,
    baggage: '50 kg+ allowance · Chauffeur transfer (select carriers)',
    seating: 'Private enclosed cabin suite & dine-on-demand',
    flexibility: 'Highest schedule flexibility & dedicated concierge desk',
    bestFor: 'Private executive schedules & bespoke flagship routes',
  },
];

const POPULAR_CORRIDORS: CorridorRouteItem[] = [
  { id: 'dxb-lhr', from: 'Dubai (DXB)', to: 'London Heathrow (LHR)', fromCode: 'DXB', toCode: 'LHR', baseUsd: 680, duration: '~7h 30m non-stop', note: 'Multiple daily wide-body services' },
  { id: 'lhr-jfk', from: 'London Heathrow (LHR)', to: 'New York (JFK)', fromCode: 'LHR', toCode: 'JFK', baseUsd: 740, duration: '~7h 50m non-stop', note: 'Transatlantic daytime & evening banks' },
  { id: 'dxb-jed', from: 'Dubai (DXB)', to: 'Jeddah (JED)', fromCode: 'DXB', toCode: 'JED', baseUsd: 390, duration: '~3h 05m non-stop', note: 'Direct Umrah & Haramain rail gateway' },
  { id: 'sin-syd', from: 'Singapore (SIN)', to: 'Sydney (SYD)', fromCode: 'SIN', toCode: 'SYD', baseUsd: 820, duration: '~7h 45m non-stop', note: 'Overnight & morning Asia-Pacific links' },
  { id: 'ist-kul', from: 'Istanbul (IST)', to: 'Kuala Lumpur (KUL)', fromCode: 'IST', toCode: 'KUL', baseUsd: 860, duration: '~10h 30m non-stop', note: 'Year-round twin-hub connectivity' },
  { id: 'dxb-nrt', from: 'Dubai (DXB)', to: 'Tokyo Narita (NRT)', fromCode: 'DXB', toCode: 'NRT', baseUsd: 940, duration: '~9h 50m non-stop', note: 'Direct East Asia long-haul corridor' },
];

const AIRLINE_POLICIES = [
  {
    name: 'PIA (Pakistan International Airlines)',
    type: 'Full-Service · Domestic & International',
    baggage: '30–40 kg checked (20 kg domestic) · 7 kg hand carry · 5L Zamzam on Umrah',
    policy: 'Refundable & changeable per fare family; date change fee + fare difference applies',
  },
  {
    name: 'Airblue',
    type: 'Domestic & Gulf Carrier',
    baggage: '20–30 kg on Value/Flex · 7 kg hand carry (Basic may exclude checked bag)',
    policy: 'Online & agent reissue available before departure; no-show penalties apply',
  },
  {
    name: 'AirSial',
    type: 'Domestic & Saudi/UAE Carrier',
    baggage: '20–30 kg checked · 7 kg hand carry',
    policy: 'Standard domestic & Gulf change/refund rules per booking class',
  },
  {
    name: 'Fly Jinnah & Air Arabia',
    type: 'Low-Cost Carriers',
    baggage: '10 kg hand carry on Basic; 20–30 kg checked bag on Value/Extra bundles',
    policy: 'Non-refundable base fare; credit/reissue allowed up to 24h before departure with fee',
  },
  {
    name: 'Emirates & Etihad Airways',
    type: '5-Star Gulf Full-Service',
    baggage: '25–35 kg Economy (Saver/Flex) · 40–50 kg Business · 7 kg cabin',
    policy: 'Flexible date changes on Flex/Flex Plus; 24h+ notice required for refunds',
  },
  {
    name: 'Qatar Airways',
    type: '5-Star Gulf Full-Service',
    baggage: '25–35 kg Economy · 40 kg Business · 7 kg cabin',
    policy: 'Lite/Classic/Convenience/Comfort tiers; transparent online & GDS reissue',
  },
  {
    name: 'Saudia (Saudi Arabian Airlines)',
    type: 'Umrah & KSA Flag Carrier',
    baggage: '23 kg × 1 or 2 pieces · 5L Zamzam included for Umrah passengers',
    policy: 'Direct Jeddah & Madinah flights; Umrah promotional fares may be non-refundable',
  },
  {
    name: 'Turkish Airlines',
    type: 'Europe, UK & North America Hub',
    baggage: '30 kg or 2×23 kg (US/Canada/UK) · 8 kg cabin bag',
    policy: 'EcoFly / ExtraFly / PrimeFly tiers; free Istanbul stopover options on eligible fares',
  },
  {
    name: 'flydubai & flynas',
    type: 'Regional Low-Cost Carriers',
    baggage: '7 kg cabin on Lite; 20–30 kg checked on Value/Flex',
    policy: 'Date changes allowed with fee + fare difference; Zamzam extra on budget KSA fares',
  },
];

export function FlightsPage() {
  const { setActiveTab, setFlights, openWidget } = useBookingWidget();
  const { currency, formatPrice } = useCurrency();
  const { scrollToTop } = useSmoothScroll();
  const [hoveredCorridorId, setHoveredCorridorId] = useState<string | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveTab('flights');
  }, [setActiveTab]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.flights-hero-stagger', {
        y: 10,
        opacity: 0,
        duration: 0.38,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const handleSelectCorridor = (corridor: CorridorRouteItem) => {
    setFlights((prev) => ({
      ...prev,
      from: corridor.from,
      to: corridor.to,
    }));
    scrollToTop();
  };

  const serviceCategories = [
    'International flight bookings',
    'Domestic flight bookings',
    'One-way tickets',
    'Return tickets',
    'Multi-city & open-jaw flights',
    'Business class cabins',
    'First class suites',
    'Family group reservations',
    'Corporate travel accounts',
    'Student fare assistance',
    'Emergency rebooking support',
    'Airline ticket changes & cancellations (subject to fare rules)',
  ];

  const workflowSteps = [
    { step: '01', title: 'Unique Enquiry ID', desc: 'Instant DAV reference generated upon quote submission.' },
    { step: '02', title: 'Itinerary Logged', desc: 'Your route, cabin class, and passenger details are saved securely.' },
    { step: '03', title: 'Client Confirmation', desc: 'Receive immediate confirmation plus direct WhatsApp follow-up.' },
    { step: '04', title: 'Specialist Assignment', desc: 'Routed to a dedicated Flight Specialist in our Operations Desk.' },
    { step: '05', title: 'Verified Quotation', desc: 'We check live carrier schedules, baggage allowances, and fare rules.' },
    { step: '06', title: 'Ticketing & Receipt', desc: 'Confirmed PNR, ticket record, and payment receipt tracked transparently.' },
  ];

  return (
    <div ref={pageRef}>
      <SeoHead
        title="Cheap Flights Pakistan & Online Booking | Decent Aviation"
        description="Book cheap flights from Pakistan, sasta tickets, domestic & international airfares from Islamabad, Lahore & Karachi across PIA, Emirates, Saudia & more."
        canonicalPath="/flight-booking"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Flight Booking', path: '/flight-booking' },
        ]}
        serviceSchema={{
          name: 'Cheap Flights Pakistan & International Flight Ticketing',
          serviceType: 'Online Flight Booking, Domestic & International Airfares, Multi-City Routing',
          description:
            'Dedicated GDS flight quoting, cheap flights from Pakistan, sasta tickets, airline comparisons (PIA, Airblue, AirSial, Fly Jinnah, Emirates, Qatar Airways, Saudia), family/group seating, and corporate ticketing across 6,074+ airports.',
        }}
        keywords={[
          'cheap flights Pakistan',
          'online flight booking Pakistan',
          'sasta ticket',
          'cheap flight tickets',
          'best flight rate',
          'low class fare',
          'domestic flights Pakistan',
          'international flights from Islamabad',
          'Lahore to Dubai flights',
          'Karachi to Jeddah flights',
          'Islamabad to Riyadh flights',
          'Pakistan to UK flights',
          'PIA Airblue AirSial Fly Jinnah',
          'Emirates Qatar Airways Saudia Etihad',
          'Umrah flights Jeddah Madinah',
          'ticket reissue and refund Pakistan',
        ]}
        howTo={{
          name: 'How to Request and Confirm a Flight Quote with Decent Aviation',
          description: 'Step-by-step verified flight enquiry and ticketing process.',
          steps: workflowSteps.map((s) => ({ name: s.title, text: s.desc })),
        }}
        faqs={FLIGHT_FAQS}
      />

      {/* Photographic Business Cabin Hero */}
      <section className="relative z-20 bg-[#0D1822] text-white pt-[5.5rem] sm:pt-[6.25rem] md:pt-[7.75rem] lg:pt-[8rem] pb-8 sm:pb-10 lg:pb-12 overflow-x-clip">
        <EditorialHeroBackdrop
          imageSrc={CONCIERGE_HERO_IMAGES.flights}
          alt="Luxury business class aircraft cabin seat overlooking sunlit clouds"
          scrimClass="from-[#0D1822]/92 via-[#121F2C]/82 to-[#162636]/62"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="flights-hero-stagger text-xs font-semibold text-[#DEC17E]">
              International Aviation Desk
            </div>
            <h1 className="flights-hero-stagger text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight leading-[1.12]">
              <SplitText text="International Flight Booking Made Simple" />
            </h1>
            <p data-speakable="true" className="flights-hero-stagger text-sm sm:text-base text-slate-200 leading-relaxed">
              Submit your origin, destination, travel dates, cabin class, and passenger count to receive a verified
              fare quote—never fabricated availability or surprise penalties.
            </p>
            <div className="flights-hero-stagger p-4 rounded-2xl bg-[#0D1822]/70 backdrop-blur-sm border border-white/15 text-xs text-slate-200 space-y-1.5">
              <div className="font-semibold text-[#DEC17E] flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Transparent Fare &amp; Inventory Policy</span>
              </div>
              <p className="leading-relaxed">
                Live airline pricing and seat inventory are confirmed directly with carriers at quotation time.
                Ticket changes and cancellations remain subject to applicable airline fare rules.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 relative z-10">
            <UniversalBookingWidget mode="inline" />
          </div>
        </div>
      </section>

      {/* Cabin Class Comparison */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-12">
        <div className="max-w-2xl mb-8">
          <div className="text-xs font-semibold text-[#8F6D25] mb-1.5">Cabin Standards</div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#162636]">
            Compare Cabin Classes &amp; Fare Flexibility
          </h2>
          <p className="text-sm text-slate-600 mt-1.5">
            Select your preferred cabin in the flight quote form above—our specialists verify exact carrier fare rules
            before ticketing.
          </p>
        </div>

        <BlurFade>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {CABIN_COMPARISON.map((row) => (
              <SpotlightCard
                key={row.cabin}
                className="p-6 space-y-5 hover:border-[#B68F3E]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold text-[#162636]">{row.cabin}</h3>
                    <span className="font-mono text-xs font-bold text-[#8F6D25] tabular-nums whitespace-nowrap">
                      From {formatPrice(row.baseReturnUsd)}
                    </span>
                  </div>
                  <dl className="space-y-2.5 text-xs pt-2 border-t border-slate-100">
                    <div>
                      <dt className="font-semibold text-[#162636]">Baggage Benchmark</dt>
                      <dd className="text-slate-600 mt-0.5 tabular-nums">{row.baggage}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[#162636]">Onboard &amp; Airport</dt>
                      <dd className="text-slate-600 mt-0.5">{row.seating}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[#162636]">Fare Conditions</dt>
                      <dd className="text-slate-600 mt-0.5">{row.flexibility}</dd>
                    </div>
                  </dl>
                </div>
                <div className="pt-3 border-t border-slate-100 text-xs text-slate-500">
                  <strong className="text-[#162636]">Ideal for:</strong> {row.bestFor}
                </div>
              </SpotlightCard>
            ))}
          </div>
        </BlurFade>
      </section>

      {/* Popular International Corridors Quick-Select */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="text-xs font-semibold text-[#8F6D25]">Key Airline Trunk Routes</div>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#162636] mt-0.5">
                Popular Global Corridors — One-Click Route Fill
              </h2>
            </div>
            <span className="text-xs text-slate-500">Select any corridor to pre-fill the quote desk above</span>
          </div>

          <CorridorRouteMap
            corridors={POPULAR_CORRIDORS}
            activeId={hoveredCorridorId}
            onHover={setHoveredCorridorId}
            onSelect={handleSelectCorridor}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {POPULAR_CORRIDORS.map((corridor) => {
              const isHighlighted = hoveredCorridorId === corridor.id;
              return (
                <button
                  key={corridor.id}
                  type="button"
                  onMouseEnter={() => setHoveredCorridorId(corridor.id)}
                  onMouseLeave={() => setHoveredCorridorId(null)}
                  onClick={() => handleSelectCorridor(corridor)}
                  className={`text-left p-4 rounded-xl bg-[#FAF9F6] border transition-colors space-y-1.5 group ${
                    isHighlighted ? 'border-[#B68F3E] bg-white' : 'border-slate-200/90 hover:border-[#B68F3E]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-sm font-semibold text-[#162636]">
                    <span className="truncate">{corridor.from} → {corridor.to}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#8F6D25] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums">
                    <span className="text-[#8F6D25]">{corridor.duration}</span>
                    <span className="font-bold text-[#162636]">From {formatPrice(corridor.baseUsd)} ({currency})</span>
                  </div>
                  <div className="text-xs text-slate-500">{corridor.note}</div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Flight Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="max-w-2xl mb-8">
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#162636]">Flight Services We Cover</h2>
          <p className="text-sm text-slate-600 mt-1.5">
            Tailored routing support for leisure, corporate, student, and family itineraries worldwide.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {serviceCategories.map((cat) => (
            <div
              key={cat}
              className="bg-white border border-slate-200/90 rounded-xl p-4 flex items-start gap-3"
            >
              <Plane className="w-4 h-4 text-[#8F6D25] shrink-0 mt-0.5" />
              <span className="text-sm font-medium text-[#162332]">{cat}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Workflow */}
      <section className="bg-white border-t border-slate-200/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <div className="text-xs font-semibold text-[#8F6D25] mb-1">Enquiry Workflow</div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#162636]">
              How Our Flight Enquiry &amp; Ticketing System Works
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {workflowSteps.map((s) => (
              <div key={s.step} className="p-5 rounded-2xl bg-[#FAF9F6] border border-slate-200/90 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#8F6D25] tabular-nums">{s.step}</span>
                  {s.step === '01' ? (
                    <ClipboardCheck className="w-4 h-4 text-[#162636]" />
                  ) : s.step === '05' ? (
                    <Clock className="w-4 h-4 text-[#162636]" />
                  ) : s.step === '04' ? (
                    <Compass className="w-4 h-4 text-[#162636]" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-[#162636]" />
                  )}
                </div>
                <h3 className="text-base font-semibold text-[#162636]">{s.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Pakistan & International Routes + Airlines */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-semibold text-[#8F6D25] uppercase tracking-wider">
            Pakistan &amp; Global Airfare Desk
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#162636] tracking-tight">
            Cheap Flights from Islamabad, Lahore, Karachi, Multan &amp; Peshawar
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Compare live GDS fares for domestic flights in Pakistan and international routes to UAE, Saudi Arabia,
            the UK, Europe, Turkey, and North America. We issue confirmed e-tickets on PIA, Airblue, AirSial,
            Fly Jinnah, Emirates, Qatar Airways, Saudia, Etihad, Turkish Airlines, flydubai, Air Arabia, and flynas.
          </p>
        </div>

        {/* Quick Answer — AIO / Speakable */}
        <aside
          aria-label="Quick Answer"
          className="bg-[#FAF9F6] border-l-4 border-[#B68F3E] border border-slate-200/90 rounded-r-2xl p-5 space-y-1.5 max-w-4xl"
        >
          <div className="text-xs font-bold uppercase tracking-wider text-[#8F6D25]">
            Quick Answer: Booking Cheap Flights from Pakistan
          </div>
          <p data-speakable="true" className="text-sm text-[#162636] leading-relaxed">
            To get the cheapest flight tickets from Islamabad, Lahore, Karachi, Peshawar, Multan, or Sialkot, book
            international routes 4–8 weeks ahead (2–3 weeks for domestic) and fly mid-week in February, May, or
            September–October. Always compare total price including 20–30 kg checked baggage and change penalties
            before issuing a ticket.
          </p>
        </aside>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 space-y-3">
            <h3 className="text-base font-semibold text-[#162636]">Popular Gulf &amp; UAE Routes</h3>
            <ul className="text-xs sm:text-sm text-slate-600 space-y-1.5">
              <li>
                <Link to="/flights/islamabad-to-dubai" className="hover:text-[#8F6D25] underline">
                  Islamabad to Dubai (ISB → DXB)
                </Link>
              </li>
              <li>
                <Link to="/flights/lahore-to-dubai" className="hover:text-[#8F6D25] underline">
                  Lahore to Dubai (LHE → DXB)
                </Link>
              </li>
              <li>
                <Link to="/flights/karachi-to-dubai" className="hover:text-[#8F6D25] underline">
                  Karachi to Dubai (KHI → DXB)
                </Link>
              </li>
              <li>
                <Link to="/flights/peshawar-to-dubai" className="hover:text-[#8F6D25] underline">
                  Peshawar to Dubai (PEW → DXB)
                </Link>
              </li>
              <li>
                <Link to="/flights/multan-to-dubai" className="hover:text-[#8F6D25] underline">
                  Multan to Dubai (MUX → DXB)
                </Link>
              </li>
              <li>
                <Link to="/flights/sialkot-to-dubai" className="hover:text-[#8F6D25] underline">
                  Sialkot to Dubai (SKT → DXB)
                </Link>
              </li>
              <li>
                <Link to="/flights/islamabad-to-abu-dhabi" className="hover:text-[#8F6D25] underline">
                  Islamabad to Abu Dhabi (ISB → AUH)
                </Link>
              </li>
            </ul>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 space-y-3">
            <h3 className="text-base font-semibold text-[#162636]">Umrah, KSA, UK &amp; Domestic Routes</h3>
            <ul className="text-xs sm:text-sm text-slate-600 space-y-1.5">
              <li>
                <Link to="/flights/islamabad-to-jeddah" className="hover:text-[#8F6D25] underline">
                  Islamabad to Jeddah (ISB → JED)
                </Link>{' '}
                ·{' '}
                <Link to="/flights/karachi-to-jeddah" className="hover:text-[#8F6D25] underline">
                  Karachi (KHI → JED)
                </Link>
              </li>
              <li>
                <Link to="/flights/lahore-to-jeddah" className="hover:text-[#8F6D25] underline">
                  Lahore to Jeddah (LHE → JED)
                </Link>{' '}
                ·{' '}
                <Link to="/flights/peshawar-to-jeddah" className="hover:text-[#8F6D25] underline">
                  Peshawar (PEW → JED)
                </Link>
              </li>
              <li>
                <Link to="/flights/islamabad-to-riyadh" className="hover:text-[#8F6D25] underline">
                  Islamabad to Riyadh (ISB → RUH)
                </Link>{' '}
                ·{' '}
                <Link to="/flights/lahore-to-riyadh" className="hover:text-[#8F6D25] underline">
                  Lahore (LHE → RUH)
                </Link>
              </li>
              <li>
                <Link to="/flights/karachi-to-riyadh" className="hover:text-[#8F6D25] underline">
                  Karachi to Riyadh (KHI → RUH)
                </Link>
              </li>
              <li>
                <Link to="/flights/islamabad-to-london" className="hover:text-[#8F6D25] underline">
                  Islamabad to London (ISB → LHR)
                </Link>
              </li>
              <li>
                <Link to="/flights/karachi-to-islamabad" className="hover:text-[#8F6D25] underline">
                  Karachi to Islamabad (KHI → ISB)
                </Link>
              </li>
            </ul>
          </div>

          <div className="p-6 rounded-2xl bg-[#162636] text-white rounded-2xl space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <h3 className="text-base font-semibold text-[#DEC17E]">PNR Check, Reissue &amp; Refunds</h3>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                Need a date change, ticket reissue, extra baggage quote, or verified flight itinerary for a visit visa?
                Our ticketing specialists respond on WhatsApp with transparent fare rules.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openWidget('flights')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#B68F3E] text-white text-xs font-semibold hover:bg-[#9F7A2F] transition-colors cursor-pointer"
            >
              <span>Request Live Flight Quote</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Airline Policies, Comparisons & Live Fare Quote Links */}
        <div className="space-y-5 pt-6">
          <div className="space-y-2 max-w-3xl">
            <div className="text-xs font-semibold text-[#8F6D25] uppercase tracking-wider">
              Airline Policies &amp; Fare Quote System
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#162636] tracking-tight">
              Compare Airlines, Baggage Rules &amp; Check Live Fares
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Review baggage allowances, refund/reissue policies, and request a live GDS fare quote linked directly to
              our WhatsApp &amp; enquiry system.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {AIRLINE_POLICIES.map((airline) => (
              <div
                key={airline.name}
                className="p-5 rounded-2xl bg-white border border-slate-200/90 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-[#8F6D25]">{airline.type}</div>
                  <h3 className="text-base font-semibold text-[#162636]">{airline.name}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    <strong className="text-[#162636]">Baggage:</strong> {airline.baggage}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    <strong className="text-[#162636]">Policy:</strong> {airline.policy}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFlights((prev) => ({ ...prev, preferredAirline: airline.name }));
                    openWidget('flights');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF9F6] border border-slate-200 text-xs font-semibold text-[#162636] hover:border-[#B68F3E] hover:text-[#8F6D25] transition-colors cursor-pointer"
                >
                  <span>Check {airline.name.split(' ')[0]} Fare</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Semantic Airline Comparison Table (AIO / Snippet Friendly) */}
          <div className="overflow-x-auto bg-white border border-slate-200/90 rounded-2xl">
            <table className="w-full text-left border-collapse">
              <caption className="px-5 py-3.5 text-left text-sm font-semibold text-[#162636] border-b border-slate-200 bg-[#FAF9F6]">
                Quick Comparison: Major Airlines Operating from Pakistan
              </caption>
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-[#162636] bg-[#FAF9F6]/60">
                  <th scope="col" className="px-5 py-3">Airline</th>
                  <th scope="col" className="px-5 py-3">Service Type</th>
                  <th scope="col" className="px-5 py-3">Baggage Summary</th>
                  <th scope="col" className="px-5 py-3">Change &amp; Refund Policy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-slate-700">
                {AIRLINE_POLICIES.map((airline) => (
                  <tr key={`row-${airline.name}`} className="hover:bg-[#FAF9F6]/50">
                    <td className="px-5 py-3 font-semibold text-[#162636] whitespace-nowrap">
                      {airline.name}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap text-slate-600">{airline.type}</td>
                    <td className="px-5 py-3">{airline.baggage}</td>
                    <td className="px-5 py-3 text-slate-600">{airline.policy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Best Time to Buy Tickets */}
          <div className="p-6 rounded-2xl bg-[#FAF9F6] border border-slate-200/90 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <h3 className="text-sm font-semibold text-[#162636]">Best Time to Buy Tickets</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Book international flights <strong>4–8 weeks ahead</strong> and domestic Pakistan flights{' '}
                <strong>2–3 weeks ahead</strong>. Tuesday &amp; Wednesday departures consistently offer lower class fares.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#162636]">Cheapest Months from Pakistan</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                <strong>February, May, September &amp; October</strong> typically have the lowest fares outside Eid,
                Ramadan, and summer school holidays.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#162636]">Full-Service vs. Low-Cost</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Always compare total ticket price <em>with</em> 20–30 kg checked baggage—full-service promo fares
                often beat budget airlines once luggage is added.
              </p>
            </div>
          </div>
        </div>

        {/* Logical Topic & Keyword Clusters + Internal Linking */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 pt-4">
          <div className="p-5 rounded-2xl bg-[#FAF9F6] border border-slate-200/90 space-y-2.5">
            <h3 className="text-sm font-semibold text-[#162636]">Airlines We Issue</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              PIA · Airblue · AirSial · Fly Jinnah · Emirates · Qatar Airways · Saudia · Etihad · Turkish Airlines ·
              flydubai · Air Arabia · flynas · British Airways
            </p>
            <Link
              to="/blog/low-cost-airlines-from-pakistan-compared"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#8F6D25] hover:underline"
            >
              <span>Compare Low-Cost Airlines</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="p-5 rounded-2xl bg-[#FAF9F6] border border-slate-200/90 space-y-2.5">
            <h3 className="text-sm font-semibold text-[#162636]">Cheap Fares &amp; Timing</h3>
            <ul className="text-xs text-slate-600 space-y-1.5">
              <li>
                <Link to="/blog/cheapest-month-to-fly-from-pakistan" className="hover:text-[#8F6D25] underline">
                  Cheapest Months to Fly from Pakistan
                </Link>
              </li>
              <li>
                <Link to="/blog/how-to-find-cheap-flight-tickets-and-best-fares" className="hover:text-[#8F6D25] underline">
                  How to Find Sasta &amp; Cheap Tickets
                </Link>
              </li>
              <li>
                <Link to="/blog/fare-families-explained-basic-saver-flex" className="hover:text-[#8F6D25] underline">
                  Basic, Saver &amp; Flex Fare Families
                </Link>
              </li>
            </ul>
          </div>

          <div className="p-5 rounded-2xl bg-[#FAF9F6] border border-slate-200/90 space-y-2.5">
            <h3 className="text-sm font-semibold text-[#162636]">Ticketing, PNR &amp; Baggage</h3>
            <ul className="text-xs text-slate-600 space-y-1.5">
              <li>
                <Link to="/blog/how-to-check-pnr-verify-e-ticket-online-check-in" className="hover:text-[#8F6D25] underline">
                  How to Check PNR &amp; Verify E-Ticket
                </Link>
              </li>
              <li>
                <Link to="/blog/airline-ticket-refund-rules-pakistan" className="hover:text-[#8F6D25] underline">
                  Airline Ticket Refund Rules Pakistan
                </Link>
              </li>
              <li>
                <Link to="/blog/ticket-reissue-date-change-guide" className="hover:text-[#8F6D25] underline">
                  Ticket Reissue &amp; Date Change Guide
                </Link>
              </li>
              <li>
                <Link to="/blog/airline-baggage-allowance-rules-guide" className="hover:text-[#8F6D25] underline">
                  Airline Baggage Allowance Rules
                </Link>
              </li>
            </ul>
          </div>

          <div className="p-5 rounded-2xl bg-[#FAF9F6] border border-slate-200/90 space-y-2.5">
            <h3 className="text-sm font-semibold text-[#162636]">Umrah, UK &amp; Visa Travel</h3>
            <ul className="text-xs text-slate-600 space-y-1.5">
              <li>
                <Link to="/blog/umrah-flights-jeddah-or-madinah" className="hover:text-[#8F6D25] underline">
                  Umrah Flights: Jeddah vs. Madinah
                </Link>
              </li>
              <li>
                <Link to="/blog/pakistan-to-uk-flights-pia-british-airways-gulf-carriers" className="hover:text-[#8F6D25] underline">
                  Pakistan to UK Flights Guide
                </Link>
              </li>
              <li>
                <Link to="/visa-services" className="hover:text-[#8F6D25] underline">
                  Visa Consultancy (45+ Countries)
                </Link>
              </li>
              <li>
                <Link to="/umrah-packages" className="hover:text-[#8F6D25] underline">
                  Makkah &amp; Madinah Umrah Packages
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <AeoFaqSection
        heading="Flight Booking & Ticketing FAQs"
        subtitle="Answers on multi-city routing, baggage verification, and group flight requests."
        faqs={FLIGHT_FAQS}
      />
    </div>
  );
}
