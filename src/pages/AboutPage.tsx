import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Compass, FileCheck2, Globe2, Plane, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../features/seo/SeoHead.tsx';
import { AeoFaqSection } from '../features/seo/AeoFaqSection.tsx';
import {
  CONCIERGE_HERO_IMAGES,
  EditorialHeroBackdrop,
} from '../components/ScenicArtwork.tsx';
import { useSiteData } from '../context/SiteDataContext.tsx';
import { useBookingWidget } from '../features/booking/BookingWidgetContext.tsx';
import { BackgroundBeams } from '../shared/ui/aceternity.tsx';
import { BlurFade, BorderBeam, NumberTicker } from '../shared/ui/magic-ui.tsx';
import { SplitText, SpotlightCard } from '../shared/ui/react-bits.tsx';

const ABOUT_FAQS = [
  {
    question: 'What travel services does Decent Aviation coordinate?',
    answer:
      'We coordinate international and domestic flights across 6,074+ IATA airports, visa documentation consultancy across 45 countries, Makkah & Madinah Umrah packages, and global hotel bookings.',
  },
  {
    question: 'How does Decent Aviation keep quotes and fees transparent?',
    answer:
      'Every enquiry receives a unique tracking reference, specialist assignment, and itemized separation between agency consultancy fees, official government visa charges, and carrier tariffs.',
  },
];

export function AboutPage() {
  const { siteSettings, destinations } = useSiteData();
  const { openWidget } = useBookingWidget();

  return (
    <div>
      <SeoHead
        title="About Decent Aviation | Travel Specialists"
        description="Learn about Decent Aviation—our international flight desk, visa documentation consultancy, Umrah coordination, and corporate hotel support."
        canonicalPath="/about"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'About Us', path: '/about' },
        ]}
        serviceSchema={{
          name: 'Full-Service International Travel Advisory',
          serviceType: 'Flights, Visa Documentation, Umrah & Hotels',
          description:
            'Dedicated operational specialists handling complex multi-city airfares, immigration documentation checklists, Umrah travel, and accommodation quotes.',
        }}
        faqs={ABOUT_FAQS}
      />

      {/* Photographic Executive Lounge Hero */}
      <section className="relative bg-[#0D1822] text-white pt-[6.25rem] sm:pt-[7rem] md:pt-[8.5rem] lg:pt-[9.25rem] pb-14 lg:pb-20 overflow-x-clip">
        <EditorialHeroBackdrop
          imageSrc={CONCIERGE_HERO_IMAGES.about}
          alt="Executive travel consultation lounge overlooking city skyline"
          scrimClass="from-[#0D1822]/92 via-[#121F2C]/82 to-[#162636]/64"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
          <div className="text-xs font-semibold text-[#DEC17E]">About {siteSettings.companyName}</div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight max-w-3xl leading-[1.1]">
            <SplitText text="Dedicated Specialists for Complex International Travel" />
          </h1>
          <p data-speakable="true" className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            Decent Aviation combines personalized travel advisory with structured operational workflows—serving
            leisure travellers, families, Umrah pilgrims, and corporate teams across 45+ destinations.
          </p>
          <div className="pt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-200 border-t border-white/15 max-w-2xl">
            <span>
              <NumberTicker value={destinations.length} suffix="+" className="text-white font-semibold" />{' '}
              Country Visa Guides
            </span>
            <span aria-hidden="true" className="text-white/40">·</span>
            <span>
              <NumberTicker value={6074} suffix="+" className="text-white font-semibold" />{' '}
              IATA Airports Indexed
            </span>
            <span aria-hidden="true" className="text-white/40">·</span>
            <span>
              <NumberTicker value={4} className="text-white font-semibold" />{' '}
              Dedicated Service Desks
            </span>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-12">
        <BlurFade>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: <Plane className="w-5 h-5 text-[#162636]" />, title: 'Flight Routing', body: 'One-way, return, multi-city, business class, and family group quotes verified against carrier fare rules.' },
              { icon: <FileCheck2 className="w-5 h-5 text-[#162636]" />, title: 'Visa Documentation', body: 'Country-specific checklists and honest immigration guidance without false approval promises.' },
              { icon: <Compass className="w-5 h-5 text-[#162636]" />, title: 'Umrah Coordination', body: 'Economy to Luxury Makkah and Madinah packages with verified Haram proximity.' },
              { icon: <Building2 className="w-5 h-5 text-[#162636]" />, title: 'Global Stays', body: 'Carefully matched city hotels, family suites, and resorts with transparent booking policies.' },
            ].map((card) => (
              <SpotlightCard key={card.title} className="p-6 space-y-3 hover:border-[#B68F3E]">
                <div className="w-10 h-10 rounded-xl bg-[#FAF9F6] border border-slate-200 flex items-center justify-center">
                  {card.icon}
                </div>
                <h2 className="text-base font-semibold text-[#162636]">{card.title}</h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{card.body}</p>
              </SpotlightCard>
            ))}
          </div>
        </BlurFade>

        <section className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#162636]">
              Specialist Desks &amp; Operational Credentials
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-3xl leading-relaxed">
              Every enquiry is routed to a dedicated functional desk that verifies quotes, fare rules, and
              documentation against primary carrier and embassy sources before issuance.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                desk: 'International Airfare & GDS Desk',
                standard: 'Verified against live GDS inventory, carrier fare-rule tariffs, and baggage/transit policies.',
              },
              {
                desk: 'Visa Documentation Research Desk',
                standard: 'Cross-referenced with official embassy portals, VFS/biometric checklists, and current entry advisories.',
              },
              {
                desk: 'Makkah & Madinah Umrah Desk',
                standard: 'Audited for Saudi Ministry of Hajj & Umrah compliance, verified Haram proximity, and ground transport.',
              },
              {
                desk: 'Corporate & Hotel Desk',
                standard: 'Matched to confirmed property contracts, flexible cancellation terms, and itemized corporate invoicing.',
              },
            ].map((item) => (
              <div
                key={item.desk}
                className="rounded-xl bg-[#FAF9F6] border border-slate-200/80 p-4 space-y-1.5"
              >
                <h3 className="text-sm font-semibold text-[#162636]">{item.desk}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{item.standard}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="relative overflow-hidden bg-[#162636] text-white rounded-2xl p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <BackgroundBeams className="opacity-45" />
          <BorderBeam />
          <div className="relative z-10 lg:col-span-8 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#DEC17E]">
              <ShieldCheck className="w-4 h-4" />
              <span>Operational Transparency</span>
            </div>
            <h2 className="text-2xl font-semibold text-white">Built on Verified Quotes &amp; Real Accountability</h2>
            <p className="text-sm text-slate-200 leading-relaxed">
              Every customer enquiry receives a unique reference code, dedicated specialist assignment, and clear
              itemization separating consultancy charges from statutory embassy fees and airline tariffs.
            </p>
          </div>
          <div className="relative z-10 lg:col-span-4 flex flex-wrap gap-3 lg:justify-end">
            <button
              type="button"
              onClick={() => openWidget('flights')}
              className="px-5 py-3 rounded-xl bg-[#DEC17E] text-[#162636] text-sm font-semibold hover:bg-[#CEA858] transition-colors whitespace-nowrap"
            >
              Start an Enquiry
            </button>
            <Link
              to="/contact"
              className="px-5 py-3 rounded-xl border border-white/25 bg-white/10 text-white text-sm font-semibold hover:bg-white/15 transition-colors whitespace-nowrap"
            >
              Contact Desk
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Globe2 className="w-4 h-4 text-[#8F6D25]" />
          <span>Office: {siteSettings.officeAddress} · {siteSettings.workingHours}</span>
        </div>
      </section>

      <AeoFaqSection
        heading="Agency Standards Questions"
        subtitle="Coverage details and transparent quotation commitments."
        faqs={ABOUT_FAQS}
      />
    </div>
  );
}
