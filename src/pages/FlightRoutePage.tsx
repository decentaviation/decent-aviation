import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, CheckCircle2, Luggage, Plane, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../features/seo/SeoHead.tsx';
import { AeoFaqSection } from '../features/seo/AeoFaqSection.tsx';
import { CONCIERGE_HERO_IMAGES, EditorialHeroBackdrop } from '../components/ScenicArtwork.tsx';
import { FLIGHT_ROUTES, FLIGHT_ROUTE_BY_SLUG } from '../data/flightRoutes.ts';
import { useBookingWidget } from '../features/booking/BookingWidgetContext.tsx';

export function FlightRoutePage() {
  const { routeSlug } = useParams<{ routeSlug?: string }>();
  const { openWidget, setFlights } = useBookingWidget();
  const route = routeSlug ? FLIGHT_ROUTE_BY_SLUG.get(routeSlug) : undefined;

  const handleCheckRouteFare = () => {
    if (!route) return;
    setFlights((prev) => ({
      ...prev,
      from: `${route.originCity} (${route.originCode})`,
      to: `${route.destCity} (${route.destCode})`,
    }));
    openWidget('flights');
  };

  if (!route) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <SeoHead
          title="Flight Route Not Found | Decent Aviation"
          description="The requested Pakistan flight route guide could not be found. Browse all direct and connecting routes from Islamabad, Lahore, and Karachi."
          noindex
        />
        <h1 className="text-2xl font-semibold text-[#162636]">Flight Route Not Found</h1>
        <p className="text-sm text-slate-600">
          Explore our complete flight booking hub to compare airlines, baggage allowances, and live GDS quotes.
        </p>
        <Link
          to="/flight-booking"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#162636] text-white text-xs font-semibold hover:bg-[#1E3246] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Flight Booking</span>
        </Link>
      </div>
    );
  }

  const relatedRoutes = route.relatedRouteSlugs
    .map((s) => FLIGHT_ROUTE_BY_SLUG.get(s))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  const directCount = route.airlines.filter((a) => a.type === 'Direct').length;

  return (
    <div className="bg-[#F6F4EF]">
      <SeoHead
        title={route.seoTitle}
        description={route.metaDescription}
        canonicalPath={`/flights/${route.slug}`}
        keywords={[
          `${route.originCity} to ${route.destCity} flights`,
          `${route.originCode} to ${route.destCode}`,
          `cheap flights ${route.originCity} to ${route.destCity}`,
          `${route.destCity} ticket price from Pakistan`,
          ...route.airlines.map((a) => `${a.name} ${route.originCode} ${route.destCode}`),
          'Decent Aviation',
        ]}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Flights', path: '/flight-booking' },
          { name: `${route.originCity} to ${route.destCity}`, path: `/flights/${route.slug}` },
        ]}
        serviceSchema={{
          name: `${route.originCity} to ${route.destCity} Flight Booking`,
          serviceType: 'International & Domestic Airline Ticketing',
          description: route.metaDescription,
          offers: route.airlines.map((a) => `${a.name} (${a.type})`),
        }}
        faqs={route.faqs}
      />

      {/* Dark Editorial Hero */}
      <section className="relative bg-[#0D1822] text-white pt-[6.25rem] sm:pt-[7rem] md:pt-[8.5rem] lg:pt-[9.25rem] pb-14 lg:pb-16 overflow-x-clip">
        <EditorialHeroBackdrop
          imageSrc={CONCIERGE_HERO_IMAGES.flights}
          alt={`${route.originCity} to ${route.destCity} commercial flight cabin`}
          scrimClass="from-[#0D1822]/92 via-[#121F2C]/84 to-[#162636]/68"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/flight-booking" className="hover:text-white transition-colors">Flights</Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#DEC17E] font-medium">
              {route.originCity} to {route.destCity}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.1] max-w-4xl">
            {route.originCity} to {route.destCity} Flights ({route.originCode} → {route.destCode})
          </h1>

          {/* Quick Answer — AIO / Speakable */}
          <div className="max-w-3xl bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-4 sm:p-5 space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#DEC17E]">
              Quick Answer
            </div>
            <p data-speakable="true" className="text-sm sm:text-base text-slate-100 leading-relaxed">
              {route.quickAnswer}
            </p>
          </div>

          {/* Key Route Facts Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl pt-2">
            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
              <div className="text-[11px] text-slate-300">Flight Duration</div>
              <div className="text-sm font-semibold text-white mt-0.5">{route.flightDuration}</div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
              <div className="text-[11px] text-slate-300">Air Distance</div>
              <div className="text-sm font-semibold text-white mt-0.5">
                {route.distanceKm.toLocaleString()} km
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
              <div className="text-[11px] text-slate-300">Cheapest Months</div>
              <div className="text-sm font-semibold text-[#DEC17E] mt-0.5">{route.cheapestMonths}</div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
              <div className="text-[11px] text-slate-300">Direct Options</div>
              <div className="text-sm font-semibold text-white mt-0.5">
                {directCount > 0 ? `${directCount} Direct Airlines` : '1-Stop Hub Links'}
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCheckRouteFare}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#B68F3E] text-white text-xs sm:text-sm font-semibold hover:bg-[#9F7A2F] transition-colors cursor-pointer"
            >
              <span>Check Live {route.originCode}–{route.destCode} Fare</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <Link
              to="/flight-booking"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white text-xs sm:text-sm font-semibold hover:bg-white/15 transition-colors"
            >
              <span>Compare All Pakistan Routes</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Airline Comparison Table */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[#8F6D25] uppercase tracking-wider">
              Airlines &amp; Baggage Comparison
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#162636] tracking-tight">
              Airlines Flying {route.originCity} ({route.originCode}) to {route.destCity} ({route.destCode})
            </h2>
            <p className="text-sm text-slate-600">
              From {route.originAirport} to {route.destAirport}. Peak travel period: {route.peakMonths}.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCheckRouteFare}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#162636] text-white text-xs font-semibold hover:bg-[#1E3246] transition-colors cursor-pointer shrink-0"
          >
            <span>Request WhatsApp Fare Quote</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto bg-white border border-slate-200/90 rounded-2xl">
          <table className="w-full text-left border-collapse">
            <caption className="sr-only">
              Airlines flying from {route.originCity} ({route.originCode}) to {route.destCity} ({route.destCode})
            </caption>
            <thead>
              <tr className="bg-[#FAF9F6] border-b border-slate-200 text-xs font-semibold text-[#162636]">
                <th scope="col" className="px-5 py-3.5">Airline</th>
                <th scope="col" className="px-5 py-3.5">Routing</th>
                <th scope="col" className="px-5 py-3.5">Duration</th>
                <th scope="col" className="px-5 py-3.5">Checked &amp; Cabin Baggage</th>
                <th scope="col" className="px-5 py-3.5">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-slate-700">
              {route.airlines.map((a) => (
                <tr key={a.name} className="hover:bg-[#FAF9F6]/60">
                  <td className="px-5 py-4 font-semibold text-[#162636] whitespace-nowrap">{a.name}</td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        a.type === 'Direct'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {a.type}
                    </span>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap font-mono text-xs">{a.duration}</td>
                  <td className="px-5 py-4">{a.baggage}</td>
                  <td className="px-5 py-4 text-slate-600">{a.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Travel, Baggage, Airport & Visa Tips */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 space-y-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FAF9F6] border border-slate-200 flex items-center justify-center">
              <Luggage className="w-4 h-4 text-[#162636]" />
            </div>
            <h3 className="text-base font-semibold text-[#162636]">Baggage &amp; Fare Tips</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{route.baggageSummary}</p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 space-y-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FAF9F6] border border-slate-200 flex items-center justify-center">
              <Plane className="w-4 h-4 text-[#162636]" />
            </div>
            <h3 className="text-base font-semibold text-[#162636]">Airport &amp; Check-In Tips</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{route.airportTips}</p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 space-y-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FAF9F6] border border-slate-200 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-[#162636]" />
            </div>
            <h3 className="text-base font-semibold text-[#162636]">Visa &amp; Entry Checklist</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{route.visaAndEntryNote}</p>
          </div>
        </div>

        {route.zamzamNote && (
          <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-[#162636]">Zamzam Water &amp; Umrah Allowance</h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{route.zamzamNote}</p>
            </div>
          </div>
        )}

        {/* Best Booking Window & Related Guide */}
        <div className="p-6 rounded-2xl bg-[#162636] text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#DEC17E]">
              <Calendar className="w-3.5 h-3.5" />
              <span>Recommended Travel Guide</span>
            </div>
            <h3 className="text-lg font-semibold text-white">
              Planning Your {route.originCity} to {route.destCity} Trip?
            </h3>
            <p className="text-xs sm:text-sm text-slate-200">
              Read our verified guide on <strong>{route.relatedGuideLabel}</strong> or explore our{' '}
              <Link to="/visa-services" className="text-[#DEC17E] underline">
                Visa Consultancy
              </Link>{' '}
              and{' '}
              <Link to="/umrah-packages" className="text-[#DEC17E] underline">
                Umrah Packages
              </Link>
              .
            </p>
          </div>
          <Link
            to={route.relatedGuidePath}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#B68F3E] text-white text-xs font-semibold hover:bg-[#9F7A2F] transition-colors shrink-0"
          >
            <span>Read Guide</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Related Routes */}
        {relatedRoutes.length > 0 && (
          <div className="pt-4 space-y-4">
            <h2 className="text-xl font-semibold text-[#162636]">Related Flight Routes from Pakistan</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {relatedRoutes.map((r) => (
                <Link
                  key={r.slug}
                  to={`/flights/${r.slug}`}
                  className="p-4 rounded-2xl bg-white border border-slate-200/90 hover:border-[#B68F3E] transition-colors space-y-1.5"
                >
                  <div className="text-xs font-mono font-semibold text-[#8F6D25]">
                    {r.originCode} → {r.destCode}
                  </div>
                  <div className="text-sm font-semibold text-[#162636]">
                    {r.originCity} to {r.destCity}
                  </div>
                  <div className="text-xs text-slate-600">{r.flightDuration}</div>
                </Link>
              ))}
            </div>
            <div className="pt-2">
              <Link
                to="/flight-booking"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8F6D25] hover:underline"
              >
                <span>View all {FLIGHT_ROUTES.length} Pakistan flight routes &amp; airline policies</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </section>

      <AeoFaqSection
        heading={`${route.originCity} to ${route.destCity} Flight FAQs`}
        subtitle={`Direct answers on airlines, baggage, and booking timing for ${route.originCode} to ${route.destCode}.`}
        faqs={route.faqs}
      />
    </div>
  );
}
