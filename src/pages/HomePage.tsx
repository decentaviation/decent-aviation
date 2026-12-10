import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  FileCheck2,
  Globe2,
  MessageCircle,
  Plane,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext.tsx';
import { useBookingWidget } from '../features/booking/BookingWidgetContext.tsx';
import { useCurrency } from '../context/CurrencyContext.tsx';
import {
  CONCIERGE_HERO_IMAGES,
  EditorialHeroBackdrop,
  UNIQUE_PHOTO_COUNTRY_SLUGS,
} from '../components/ScenicArtwork.tsx';
import { DestinationsCarousel } from '../features/destinations/DestinationsCarousel.tsx';
import { SeoHead } from '../features/seo/SeoHead.tsx';
import { AccordionFaqSection, type AccordionFaqItem } from '../components/AccordionFaqSection.tsx';
import { UniversalBookingWidget } from '../features/booking/UniversalBookingWidget.tsx';
import { FlightVisualEngine } from '../components/FlightVisualEngine.tsx';
import { HeroBackdropEngine } from '../components/HeroBackdropEngine.tsx';
import { BackgroundBeams } from '../shared/ui/aceternity.tsx';
import { BlurFade, BorderBeam, Marquee, NumberTicker } from '../shared/ui/magic-ui.tsx';
import { Magnet, SplitText, SpotlightCard } from '../shared/ui/react-bits.tsx';
import { OfficeLocationMap } from '../components/OfficeLocationMap.tsx';

const HOME_FAQS: AccordionFaqItem[] = [
  {
    category: 'Ticket Booking',
    question: 'How does the Decent Aviation flight, hotel, and Umrah quote workflow work?',
    answer:
      'Submit your route, travel dates, cabin class, or hotel preferences through our universal booking widget to receive a unique DAV reference code and a tailored specialist quotation verified against live carrier or supplier rules.',
  },
  {
    category: 'Ticket Booking',
    question: 'Which airports and fare types can I book through Decent Aviation?',
    answer:
      'Our flight desk covers over 6,074 international and domestic IATA airports worldwide, supporting one-way, round-trip, multi-city, open-jaw, student, family group, Business Class, and First Class tickets.',
  },
  {
    category: 'Ticket Booking',
    question: 'Are baggage allowances, change fees, and refund rules disclosed before ticket issuance?',
    answer:
      'Yes. Every written airfare quotation clearly lists checked and cabin baggage allowances, date-change penalties, and refundability rules under the issuing airline tariff before you confirm payment.',
  },
  {
    category: 'Visa Processing',
    question: 'Does Decent Aviation guarantee visa approvals or embassy appointment dates?',
    answer:
      'No. Decent Aviation provides honest document preparation, checklist auditing, and itinerary alignment across 45+ destinations, while all visa decisions and appointment availability rest strictly with the relevant embassy or immigration authority.',
  },
  {
    category: 'Visa Processing',
    question: 'Are statutory embassy fees separated from consultancy charges?',
    answer:
      'Yes. Every visa quotation clearly separates Decent Aviation advisory fees from government consular charges and third-party biometric center fees such as VFS Global, TLScontact, or BLS.',
  },
  {
    category: 'Visa Processing',
    question: 'Should I pay for non-refundable flight tickets before my visa is approved?',
    answer:
      'Embassies generally advise against purchasing non-refundable tickets prior to approval. We help align structured travel itineraries and hotel plans for your visa file without unnecessary cancellation exposure.',
  },
  {
    category: 'Travel & Umrah',
    question: 'Can I request customized Makkah & Madinah Umrah or international family packages?',
    answer:
      'Yes. Choose Economy, Standard, Premium, Luxury, or Custom Umrah packages—with flight-inclusive or land-only options—showing transparent walking distances to the Haram courtyards and Haramain high-speed rail transfers.',
  },
  {
    category: 'Travel & Umrah',
    question: 'Can I switch display currency (PKR, USD, AED, GBP, EUR) and pay transparently?',
    answer:
      'Yes. Select PKR (default) or another preferred currency in the header or footer switcher to view indicative benchmarks, and receive a finalized written invoice from our Islamabad travel desk on +92 315 5377688.',
  },
  {
    category: 'Ticket Booking',
    question: 'کیا میں ڈیسنٹ ایوی ایشن سے فلائٹ ٹکٹ، ہوٹل اور عمرہ پیکیج کا کوٹیشن حاصل کر سکتا ہوں؟',
    answer:
      'جی ہاں! آپ ہماری ویب سائٹ پر موجود بکنگ فارم کے ذریعے اپنے سفر کی تاریخیں، روٹ اور ہوٹل کی تفصیلات بھیج کر اپنا منفرد DAV ریفرنس کوڈ اور تحریری کوٹیشن حاصل کر سکتے ہیں، یا +92 315 5377688 پر رابطہ کر سکتے ہیں۔',
  },
  {
    category: 'Visa Processing',
    question: 'کیا ڈیسنٹ ایوی ایشن ویزا لگنے کی گارنٹی دیتا ہے یا صرف دستاویزات کی تیاری میں مدد کرتا ہے؟',
    answer:
      'ہم یو کے، یو ایس اے، کینیڈا، شینگن، آسٹریلیا اور ایشیا کے 45 سے زائد ممالک کے لیے مکمل دستاویزات، چیک لسٹ آڈٹ اور ٹریول پلان کی تیاری میں رہنمائی فراہم کرتے ہیں۔ ویزا کا حتمی فیصلہ ہمیشہ متعلقہ سفارت خانے کا ہوتا ہے۔',
  },
  {
    category: 'Ticket Booking',
    question: 'Decent Aviation se flight ticket, visa ya Umrah package kaise book kar sakte hain?',
    answer:
      'Aap website ke booking widget mein apni travel dates aur route submit karke foran DAV reference code aur written quotation hasil kar sakte hain, ya hamare Islamabad office (+92 315 5377688) par call/WhatsApp kar sakte hain.',
  },
  {
    category: 'Travel & Umrah',
    question: 'Kya Makkah aur Madinah ke liye customized Umrah packages aur Haram ke qareeb hotels mil sakte hain?',
    answer:
      'Ji bilkul. Aap Economy, Standard, Premium ya Luxury Umrah packages (flight ke saath ya sirf land/hotel) apni marzi ke mutabiq customize karwa sakte hain, jis mein Haram se paidal faasla aur Haramain rail transfer ki sahulat bhi shamil hoti hai.',
  },
  {
    category: 'Ticket Booking',
    question: 'How can I get a cheap ticket, sasta ticket, or the best flight rate from an expert travel agent?',
    answer:
      'Submit your route and dates in our booking widget to compare cheap fares, low class fares, Economy, and Business Class flight tickets across 6,074+ airports. Our expert travel agents verify live airline tariffs to lock in the best ticket price with transparent baggage and refund rules.',
  },
];

const FEATURED_PACKAGE_BASE_USD: Record<string, number> = {
  'pkg-holiday-my-sg': 1450,
  'pkg-umrah-fam': 1690,
  'pkg-family-tr': 1320,
  'pkg-honeymoon-id': 1580,
  'pkg-biz-eu': 2850,
  'pkg-custom-jp': 2290,
};

export function HomePage() {
  const {
    siteSettings,
    destinations,
    featuredPackages,
    testimonials,
    getWhatsappLink,
    trackEvent,
  } = useSiteData();
  const { openWidget } = useBookingWidget();
  const { formatPrice } = useCurrency();

  const photographicDestinations = useMemo(
    () =>
      UNIQUE_PHOTO_COUNTRY_SLUGS
        .map((slug) => destinations.find((d) => d.slug === slug))
        .filter((d): d is NonNullable<typeof d> => Boolean(d)),
    [destinations]
  );

  return (
    <div>
      <SeoHead
        title={siteSettings.seoDefaultTitle}
        description={siteSettings.seoDefaultDescription}
        canonicalPath="/"
        keywords={[
          'Decent Aviation',
          'international flight booking',
          'global visa consultancy',
          'Umrah packages',
          'international hotel reservations',
        ]}
        includeWebsiteSearch={true}
        faqs={HOME_FAQS}
      />

      {/* Section 1: Flagship Photographic Hero + Universal Concierge Booking Engine */}
      <section className="relative z-20 bg-[#0D1822] text-white overflow-x-clip">
        <EditorialHeroBackdrop
          imageSrc={CONCIERGE_HERO_IMAGES.home}
          alt="Wide-body aircraft wing overlooking sunlit coastal mountains at golden hour"
          scrimClass="from-[#0D1822]/92 via-[#121F2C]/78 to-[#162636]/55"
        />

        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 pt-[5.25rem] sm:pt-[6rem] md:pt-[7.5rem] lg:pt-[7.75rem] pb-7 sm:pb-10 lg:pb-12 grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-4 sm:space-y-5">
            <div className="pwt-hero-stagger pwt-hero-stagger-1 text-xs sm:text-[13px] font-semibold tracking-wide text-[#DEC17E]">
              International Aviation · Visa Advisory · Umrah Coordination
            </div>
            <h1 className="pwt-hero-stagger pwt-hero-stagger-2 text-[clamp(2rem,7.2vw,3.6rem)] font-bold tracking-[-0.03em] leading-[1.06] text-white max-w-xl">
              <SplitText text={siteSettings.heroHeadline} />
            </h1>
            <p
              data-speakable="true"
              className="pwt-hero-stagger pwt-hero-stagger-3 text-[15px] sm:text-[17px] text-slate-200/95 leading-[1.6] max-w-xl"
            >
              {siteSettings.heroSubheadline}
            </p>

            <div className="pwt-hero-stagger pwt-hero-stagger-4 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
              <Magnet strength={0.14} className="w-full sm:w-auto">
                <Link
                  to="/destinations"
                  className="dav-gold-btn w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-bold tracking-[0.02em] whitespace-nowrap"
                >
                  <span>Explore 45+ Destinations</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Magnet>
              <button
                type="button"
                onClick={() => openWidget('flights')}
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-white/25 bg-[#121F2C]/55 backdrop-blur-sm text-white text-sm font-semibold hover:bg-white/14 transition-colors whitespace-nowrap"
              >
                <Plane className="w-4 h-4 text-[#DFC17B]" />
                <span>Request Flight Quote</span>
              </button>
            </div>

            <div className="pwt-hero-stagger pwt-hero-stagger-5 pt-4 border-t border-white/15 flex flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-2 text-xs text-slate-200">
              <span>
                <NumberTicker value={destinations.length} suffix="+" className="text-white font-semibold" />{' '}
                Country Visa Guides
              </span>
              <span aria-hidden="true" className="text-white/40 hidden sm:inline">·</span>
              <span>
                <NumberTicker value={6074} suffix="+" className="text-white font-semibold" />{' '}
                Global Airports
              </span>
              <span aria-hidden="true" className="text-white/40 hidden sm:inline">·</span>
              <span>Dedicated Travel Specialists</span>
            </div>
          </div>

          <div className="lg:col-span-6 relative z-10">
            <UniversalBookingWidget mode="inline" />
          </div>
        </div>

        {/* Global Airport Corridor Strip */}
        <div className="relative z-10 border-t border-white/10 bg-[#061322]/85 backdrop-blur-xs py-2.5 px-4">
          <div className="max-w-7xl mx-auto">
            <Marquee durationSeconds={34}>
              {[
                'DXB · Dubai International',
                'LHR · London Heathrow',
                'JED · Jeddah King Abdulaziz',
                'IST · Istanbul Grand',
                'SIN · Singapore Changi',
                'JFK · New York Kennedy',
                'NRT · Tokyo Narita',
                'SYD · Sydney Kingsford Smith',
              ].map((hub) => (
                <span key={hub} className="text-xs font-mono text-slate-300/90 px-4 whitespace-nowrap">
                  {hub}
                </span>
              ))}
            </Marquee>
          </div>
        </div>
      </section>

      {/* Section 2: Core Advisory Divisions */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20 cv-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <div className="text-xs font-semibold text-[#785A1D] mb-2">Core Travel Divisions</div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#162636]">
              Bespoke International Planning Under One Roof
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">
            Every quote is structured around verified carrier rules, realistic layover times, and itemized pricing.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              title: 'International Flights',
              desc: 'One-way, return, multi-city, business class, family and corporate schedules across 6,074+ hubs.',
              to: '/flight-booking',
              cta: 'Visit Flight Desk',
              icon: <Plane className="w-5 h-5 text-[#162636]" />,
            },
            {
              title: 'Global Visa Advisory',
              desc: 'Country-specific document checklists, application preparation, and transparent embassy fee separation.',
              to: '/visa-services',
              cta: 'Explore Visa Guides',
              icon: <FileCheck2 className="w-5 h-5 text-[#162636]" />,
            },
            {
              title: 'Umrah Packages',
              desc: 'Economy to Luxury Makkah and Madinah journeys with verified walking distances and transfers.',
              to: '/umrah-packages',
              cta: 'View Umrah Tiers',
              icon: <Compass className="w-5 h-5 text-[#162636]" />,
            },
            {
              title: 'Hotel Reservations',
              desc: 'Carefully matched 3-star to Luxury rooms for family trips, corporate stays, and city stopovers.',
              to: '/hotel-booking',
              cta: 'Browse Hotels',
              icon: <Building2 className="w-5 h-5 text-[#162636]" />,
            },
          ].map((service, index) => {
            const inner = (
              <>
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-10 h-10 rounded-xl bg-[#FAF9F6] border border-slate-200/90 flex items-center justify-center">
                      {service.icon}
                    </div>
                    <span className="font-mono text-xs text-slate-600 tabular-nums">0{index + 1}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-[#162636] mb-2">{service.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{service.desc}</p>
                </div>
                <Link
                  to={service.to}
                  className="mt-6 pt-4 border-t border-slate-100 inline-flex items-center justify-between w-full text-xs sm:text-sm font-semibold text-[#162636] hover:text-[#785A1D] transition-colors"
                >
                  <span>{service.cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            );
            return (
              <SpotlightCard key={service.to} className="p-6">
                {inner}
              </SpotlightCard>
            );
          })}
        </div>
      </section>

      {/* Section 3: Aviation Routing & Global Flight Corridor Desk */}
      <section className="bg-white border-y border-slate-200/80 cv-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5 sm:space-y-6 max-w-3xl lg:max-w-none">
            <div>
              <div className="text-xs font-semibold text-[#785A1D] mb-2">Flight Routing Desk</div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#162636]">
                Precision Flight Planning Without Guesswork
              </h2>
            </div>
            <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed">
              Complex multi-stop itineraries, executive schedules, and family group seat allocations require route
              discipline. Our aviation specialists audit carrier baggage allowances, minimum connection times, and fare
              change conditions before issuing a quotation.
            </p>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5 sm:gap-y-4 pt-3 border-t border-slate-100">
              {[
                { label: 'One-Way & Return', note: 'Direct & optimal connections' },
                { label: 'Multi-City & Open-Jaw', note: 'Cross-alliance coordination' },
                { label: 'Business & First Class', note: 'Cabin & lounge verification' },
                { label: 'Family & Corporate Seats', note: 'Group fare rules disclosed' },
              ].map((spec) => (
                <div key={spec.label} className="space-y-0.5">
                  <dt className="text-xs sm:text-sm font-semibold text-[#162636] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#785A1D] shrink-0" />
                    <span>{spec.label}</span>
                  </dt>
                  <dd className="text-xs text-slate-500 pl-5">{spec.note}</dd>
                </div>
              ))}
            </dl>

            <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => openWidget('flights')}
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#DEC17E] text-[#162636] text-sm font-semibold hover:bg-[#CEA858] transition-colors whitespace-nowrap"
              >
                <span>Request Flight Quote</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/flight-booking"
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-200 bg-[#FAF9F6] text-[#162636] text-sm font-semibold hover:border-[#B68F3E] transition-colors whitespace-nowrap"
              >
                <Plane className="w-4 h-4 text-[#785A1D]" />
                <span>Explore Cabin &amp; Route Options</span>
              </Link>
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-6">
            <FlightVisualEngine />
          </div>
        </div>
      </section>

      {/* Section 4: Curated Photographic Destinations (1-by-1 Slider) */}
      <DestinationsCarousel
        destinations={photographicDestinations}
        totalCount={destinations.length}
      />

      {/* Section 5: 6-Pillar Concierge Standards */}
      <section className="relative overflow-hidden bg-[#162636] text-white cv-auto">
        <HeroBackdropEngine />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold text-[#DEC17E] mb-2">Advisory Standards</div>
              <h2 className="text-2xl sm:text-3xl font-bold">
                Why Discerning Travellers Choose Decent Aviation
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 max-w-sm">
              Every file includes a unique tracking reference, itemized supplier breakdown, and accountable specialist oversight.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                title: 'Verified Fare & Rate Checks',
                desc: 'We check live airline tariffs and wholesaler hotel rooms prior to confirming your final written quote.',
                icon: <Plane className="w-5 h-5 text-[#DFC17B]" />,
              },
              {
                title: 'Honest Visa Documentation',
                desc: 'Country-specific checklists and portal links without exaggerated timelines or false approval guarantees.',
                icon: <ShieldCheck className="w-5 h-5 text-[#DEC17E]" />,
              },
              {
                title: 'Transparent Fee Separation',
                desc: 'Government consular charges, biometric center fees, and agency service charges are cleanly itemized.',
                icon: <FileCheck2 className="w-5 h-5 text-[#DFC17B]" />,
              },
              {
                title: '45-Country Advisory Network',
                desc: 'Structured destination briefs across Asia, Europe, North America, Oceania, and the Middle East.',
                icon: <Globe2 className="w-5 h-5 text-[#DEC17E]" />,
              },
              {
                title: 'Tailored Umrah & Group Stays',
                desc: 'Explicit walking distances to Masjid al-Haram and Masjid an-Nabawi plus Haramain high-speed rail.',
                icon: <Compass className="w-5 h-5 text-[#DFC17B]" />,
              },
              {
                title: 'Dedicated Human Specialists',
                desc: 'Direct continuity via your DAV tracking code and WhatsApp advisor team from enquiry to return.',
                icon: <Users className="w-5 h-5 text-[#DEC17E]" />,
              },
            ].map((pillar) => (
              <div
                key={pillar.title}
                className="p-6 rounded-2xl bg-[#0D1822]/55 backdrop-blur-xs border border-white/12 space-y-3"
              >
                <div className="w-9 h-9 rounded-xl bg-white/[0.06] flex items-center justify-center">
                  {pillar.icon}
                </div>
                <h3 className="text-base font-semibold text-white">{pillar.title}</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: Curated Packages */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20 cv-auto">
        <div className="max-w-2xl mb-8 sm:mb-10">
          <div className="text-xs font-semibold text-[#785A1D] mb-2">Curated Itineraries</div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#162636]">Featured Travel Packages</h2>
        </div>

        <BlurFade>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {featuredPackages.map((pkg) => {
              const pkgUsd = FEATURED_PACKAGE_BASE_USD[pkg.id] ?? 1390;
              return (
                <SpotlightCard
                  key={pkg.id}
                  spotlightColor="rgba(217, 155, 30, 0.1)"
                  className="p-5 sm:p-6 hover:border-[#B68F3E]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-semibold text-[#162636]">{pkg.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{pkg.duration}</span>
                      </div>
                      <span className="font-mono font-bold text-[#162636] tabular-nums shrink-0">
                        From {formatPrice(pkgUsd)}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-[#162636] mb-1.5">{pkg.title}</h3>
                    <p className="text-xs font-semibold text-[#785A1D] mb-3">{pkg.destination}</p>
                    <p className="text-sm text-slate-600 leading-relaxed mb-4">{pkg.summary}</p>
                    <ul className="space-y-1.5 text-xs text-slate-600">
                      {pkg.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#785A1D] shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500">{pkg.quoteStatus}</span>
                    <button
                      type="button"
                      onClick={() =>
                        openWidget(pkg.category === 'Umrah Package' ? 'umrah' : 'hotels', {
                          destination: pkg.destination,
                        })
                      }
                      className="inline-flex items-center min-h-[38px] px-1 text-xs font-semibold text-[#162636] hover:text-[#785A1D] whitespace-nowrap"
                    >
                      Request Quote →
                    </button>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </BlurFade>
      </section>

      {/* Section 7: Verified Client Feedback */}
      <section className="bg-white border-y border-slate-200/80 cv-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="max-w-2xl mb-6 sm:mb-8">
            <div className="text-xs font-semibold text-[#785A1D] mb-2">Client Feedback</div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#162636]">Verified Traveller Outcomes</h2>
          </div>

          {testimonials.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <div key={t.id} className="p-6 rounded-2xl bg-[#FAF9F6] border border-slate-200/80 space-y-4">
                  <p className="text-sm text-[#162332] leading-relaxed">“{t.outcome}”</p>
                  <div className="pt-3 border-t border-slate-200/80 text-xs text-slate-500">
                    <span className="font-semibold text-[#162636]">{t.customerName}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{t.tripType}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{t.destination}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-[#FAF9F6] border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <h3 className="text-sm font-semibold text-[#162636]">
                  Verified Reviews Published Only After Completed Travel
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Decent Aviation publishes only verified client outcomes tied to completed itineraries and
                  documented travel bookings.
                </p>
              </div>
              <Link
                to="/contact"
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#162636] hover:border-[#B68F3E] whitespace-nowrap shrink-0"
              >
                Speak With an Advisor
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Section 8: Closing Concierge CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 sm:pt-12 cv-auto">
        <div className="relative overflow-hidden bg-[#162636] text-white rounded-2xl p-6 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <BackgroundBeams className="opacity-45" />
          <BorderBeam />
          <div className="relative z-10 space-y-2 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold">Ready to Coordinate Your Next Itinerary?</h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Connect with our flight, visa, Umrah, or hotel advisors for a transparent written quotation.
            </p>
          </div>
          <div className="relative z-10 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 shrink-0">
            <Magnet strength={0.14} className="w-full sm:w-auto">
              <button
                type="button"
                onClick={() => openWidget('flights')}
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-5 py-3 rounded-xl bg-[#DEC17E] text-[#162636] text-sm font-semibold hover:bg-[#CEA858] transition-colors whitespace-nowrap"
              >
                Request a Quote
              </button>
            </Magnet>
            <a
              href={getWhatsappLink('Hello Decent Aviation, I would like to speak with a travel expert.')}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', 'Homepage Bottom CTA')}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/10 border border-white/20 text-white text-sm font-semibold hover:bg-white/15 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 text-[#DFC17B]" />
              <span>WhatsApp Desk</span>
            </a>
          </div>
        </div>
      </section>

      <OfficeLocationMap />

      <AccordionFaqSection
        eyebrow="Frequently Asked Questions"
        heading="Travel, Visa Processing & Ticket Booking FAQs"
        subtitle="Filter by topic or expand individual answers on airline fare verification, visa documentation rules, and customized travel planning."
        faqs={HOME_FAQS}
        ctaLabel="Ask an Advisor"
        onCtaClick={() => openWidget('flights')}
      />
    </div>
  );
}
