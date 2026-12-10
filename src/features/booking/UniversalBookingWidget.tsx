import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeftRight,
  Building2,
  Compass,
  FileCheck2,
  Loader2,
  MessageCircle,
  Plane,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useBookingWidget, WidgetTab } from '../../features/booking/BookingWidgetContext.tsx';
import { useSiteData } from '../../context/SiteDataContext.tsx';
import { useCurrency } from '../../context/CurrencyContext.tsx';
import { CurrencySwitcher } from '../../components/CurrencySwitcher.tsx';
import { AirportAutocomplete } from './AirportAutocomplete.tsx';
import { SelectDropdown, type SelectOption } from '../../shared/ui/SelectDropdown.tsx';
import { DatePickerDropdown, addDaysIso } from '../../shared/ui/DatePickerDropdown.tsx';
import { LottieFlightBadge } from '../../components/LottieFlightBadge.tsx';
import { DecryptedText } from '../../shared/ui/react-bits.tsx';
import { isValidPhone, localStore } from '../../services/localStore.ts';

interface SubmissionResult {
  referenceCode: string;
  message: string;
  whatsappUrl: string;
}

interface UniversalBookingWidgetProps {
  mode: 'inline' | 'floating';
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WIDGET_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const CABIN_OPTIONS: SelectOption[] = [
  { value: 'Economy', label: 'Economy', description: 'Standard baggage & flexible fares' },
  { value: 'Premium Economy', label: 'Premium Economy', description: 'Extra legroom & priority boarding' },
  { value: 'Business', label: 'Business', description: 'Lie-flat cabin & lounge access' },
  { value: 'First Class', label: 'First Class', description: 'Private suite & chauffeur service' },
];

const VISA_CATEGORY_OPTIONS: SelectOption[] = [
  { value: 'Tourist Visa', label: 'Tourist Visa', description: 'Leisure, sightseeing & short holidays' },
  { value: 'Business Visa', label: 'Business Visa', description: 'Meetings, trade shows & conferences' },
  { value: 'Visit Visa', label: 'Visit Visa', description: 'General short-stay travel entry' },
  { value: 'Family Visit Visa', label: 'Family Visit Visa', description: 'Sponsored visits to relatives' },
  { value: 'Transit Visa', label: 'Transit Visa', description: 'Airport layover or stopover permit' },
  { value: 'Student Visa', label: 'Student Visa', description: 'University & academic study files' },
  { value: 'Work Visa', label: 'Work Visa', description: 'Employment & relocation permits' },
];

const UMRAH_PACKAGE_OPTIONS: SelectOption[] = [
  { value: 'Economy Umrah', label: 'Economy Umrah', description: 'Shuttle-linked verified hotels' },
  { value: 'Standard Umrah', label: 'Standard Umrah', description: 'Walking distance comfort stays' },
  { value: 'Premium Umrah', label: 'Premium Umrah', description: 'Close Haram 5-star hospitality' },
  { value: 'Luxury Umrah', label: 'Luxury Umrah', description: 'Clock Tower & Haram-view suites' },
  { value: 'Customized Umrah', label: 'Customized Umrah', description: 'Tailored flights, hotels & rail' },
];

const UMRAH_DURATION_OPTIONS: SelectOption[] = [
  { value: '7 Nights', label: '7 Nights', description: 'Focused Makkah & Madinah stay' },
  { value: '10 Nights', label: '10 Nights', description: 'Balanced two-city pilgrimage' },
  { value: '14 Nights', label: '14 Nights', description: 'Most popular extended itinerary' },
  { value: '21 Nights', label: '21 Nights', description: 'Unrushed spiritual retreat' },
  { value: 'Custom Duration', label: 'Custom Duration', description: 'Choose exact check-in & out' },
];

const UMRAH_ROOM_OPTIONS: SelectOption[] = [
  { value: 'Quad', label: 'Quad', description: '4 pilgrims per room', meta: '4×' },
  { value: 'Triple', label: 'Triple', description: '3 pilgrims per room', meta: '3×' },
  { value: 'Double', label: 'Double', description: '2 pilgrims per room', meta: '2×' },
  { value: 'Family Suite', label: 'Family Suite', description: 'Private connected family stay', meta: 'Suite' },
];

const UMRAH_FLIGHT_OPTIONS: SelectOption[] = [
  { value: 'Flight Included', label: 'Flight Included', description: 'Return airfare, visa & hotels' },
  {
    value: 'Land Only (Flight Excluded)',
    label: 'Land Only (Flight Excluded)',
    description: 'Visa, hotels & ground transfers',
  },
];

const REGION_GROUP_LABEL: Record<string, string> = {
  asian: 'Asia',
  english: 'English-Speaking',
  schengen: 'Schengen Europe',
  middle_east_other: 'Middle East & Africa',
};

export function UniversalBookingWidget({ mode }: UniversalBookingWidgetProps) {
  const prefersReducedMotion = useReducedMotion();
  const {
    isOpen,
    setIsOpen,
    activeTab,
    setActiveTab,
    flights,
    setFlights,
    visa,
    setVisa,
    umrah,
    setUmrah,
    hotels,
    setHotels,
  } = useBookingWidget();
  const { destinations, siteSettings, getWhatsappLink, trackEvent } = useSiteData();
  const { currency, formatPrice, formatRange } = useCurrency();
  const { pathname } = useLocation();
  const mountedAtRef = useRef<number>(Date.now());

  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [result, setResult] = useState<SubmissionResult | null>(null);

  const FLIGHT_BASE_USD: Record<typeof flights.travelClass, number> = {
    Economy: flights.tripType === 'One Way' ? 490 : flights.tripType === 'Multi-City' ? 1150 : 790,
    'Premium Economy': flights.tripType === 'One Way' ? 860 : flights.tripType === 'Multi-City' ? 1850 : 1390,
    Business: flights.tripType === 'One Way' ? 1950 : flights.tripType === 'Multi-City' ? 4100 : 3150,
    'First Class': flights.tripType === 'One Way' ? 3950 : flights.tripType === 'Multi-City' ? 7900 : 6650,
  };
  const flightPax = Math.max(1, flights.adults + flights.children);
  const flightEstimateUsd = FLIGHT_BASE_USD[flights.travelClass] * flightPax;

  const UMRAH_BASE_USD: Record<typeof umrah.packageOption, number> = {
    'Economy Umrah': 1190,
    'Standard Umrah': 1690,
    'Premium Umrah': 2650,
    'Luxury Umrah': 4490,
    'Customized Umrah': 1050,
  };
  const umrahPax = Math.max(1, umrah.adults + umrah.children);
  const umrahEstimateUsd =
    (umrah.flightIncluded === 'Land Only (Flight Excluded)'
      ? Math.round(UMRAH_BASE_USD[umrah.packageOption] * 0.58)
      : UMRAH_BASE_USD[umrah.packageOption]) * umrahPax;

  const HOTEL_NIGHTLY_USD: Record<typeof hotels.hotelCategory, [number, number]> = {
    '3 Star': [85, 145],
    '4 Star': [150, 265],
    '5 Star': [280, 490],
    Luxury: [540, 960],
  };
  const [hotelMinNight, hotelMaxNight] = HOTEL_NIGHTLY_USD[hotels.hotelCategory];

  const visaDestinationOptions = useMemo<SelectOption[]>(() => {
    const order = ['asian', 'english', 'schengen', 'middle_east_other'];
    return [...destinations]
      .sort((a, b) => {
        const ra = order.indexOf(a.region);
        const rb = order.indexOf(b.region);
        if (ra !== rb) return ra - rb;
        return a.name.localeCompare(b.name);
      })
      .map((d) => ({
        value: d.name,
        label: d.name,
        description: d.capital,
        meta: d.flightInfo.arrivalAirports[0]?.code,
        group: REGION_GROUP_LABEL[d.region] ?? 'Other Destinations',
        keywords: `${d.slug} ${d.flightInfo.arrivalAirports.map((a) => a.code).join(' ')}`,
      }));
  }, [destinations]);

  const hotelCategoryOptions = useMemo<SelectOption[]>(
    () => [
      {
        value: '3 Star',
        label: '3 Star',
        description: 'Clean, centrally connected stays',
        meta: formatRange(85, 145),
      },
      {
        value: '4 Star',
        label: '4 Star',
        description: 'Business & family comfort hotels',
        meta: formatRange(150, 265),
      },
      {
        value: '5 Star',
        label: '5 Star',
        description: 'Full-service premium properties',
        meta: formatRange(280, 490),
      },
      {
        value: 'Luxury',
        label: 'Luxury',
        description: 'Flagship resorts & private suites',
        meta: formatRange(540, 960),
      },
    ],
    [formatRange]
  );

  const hotelNights =
    hotels.checkInDate && hotels.checkOutDate && hotels.checkOutDate > hotels.checkInDate
      ? Math.max(
          1,
          Math.round(
            (new Date(hotels.checkOutDate).getTime() - new Date(hotels.checkInDate).getTime()) /
              86400000
          )
        )
      : 1;
  const hotelRooms = Math.max(1, hotels.rooms);

  const todayStr = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    if (mode !== 'floating' || !isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    if (window.innerWidth < 768) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [mode, isOpen, setIsOpen]);

  const switchTab = (tab: WidgetTab) => {
    setActiveTab(tab);
    setErrors({});
    setServerError(null);
    setResult(null);
  };

  const submitEnquiry = async (
    serviceType: 'flight' | 'visa' | 'umrah' | 'hotel',
    customerName: string,
    customerWhatsapp: string,
    customerEmail: string,
    summary: string,
    payload: Record<string, unknown>
  ) => {
    setSubmitting(true);
    setServerError(null);
    const data = localStore.submitEnquiry({
      serviceType,
      customerName,
      customerWhatsapp,
      customerEmail,
      summary: `${summary} [${currency}]`,
      payload: {
        ...payload,
        preferredCurrency: currency,
      },
      sourcePath: pathname,
      honeypot,
      submittedAfterMs: Date.now() - mountedAtRef.current,
    });
    setSubmitting(false);

    if (!data.ok) {
      setServerError(data.error || 'Could not submit enquiry. Please verify fields and retry.');
      return;
    }

    setResult({
      referenceCode: data.referenceCode,
      message: data.message,
      whatsappUrl: data.whatsappUrl,
    });
    trackEvent('widget_submission', `${serviceType}:${data.referenceCode}`, pathname);
    void fetch('/api/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        referenceCode: data.referenceCode,
        service: serviceType.toUpperCase(),
        name: contactInfo.fullName || 'Guest',
        phone: contactInfo.whatsapp || 'N/A',
        email: contactInfo.email || 'N/A',
        summary,
        honeypot,
        submittedAfterMs: Date.now() - mountedAtRef.current,
      }),
    }).catch(() => {});
    if (data.whatsappUrl) {
      window.open(data.whatsappUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleFlightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (flights.tripType === 'Multi-City') {
      const firstSeg = flights.multiCitySegments[0];
      if (!firstSeg?.from.trim()) nextErrors.from = 'Enter first origin city or airport.';
      if (!firstSeg?.to.trim()) nextErrors.to = 'Enter destination city or airport.';
      if (!firstSeg?.date) nextErrors.departureDate = 'Select departure date.';
    } else {
      if (!flights.from.trim()) nextErrors.from = 'Origin airport or city is required.';
      if (!flights.to.trim()) nextErrors.to = 'Destination airport or city is required.';
      if (!flights.departureDate) nextErrors.departureDate = 'Select departure date.';
      if (flights.tripType === 'Round Trip' && !flights.returnDate) {
        nextErrors.returnDate = 'Select return date for round-trip flights.';
      }
      if (
        flights.tripType === 'Round Trip' &&
        flights.departureDate &&
        flights.returnDate &&
        flights.returnDate < flights.departureDate
      ) {
        nextErrors.returnDate = 'Return date must be after departure date.';
      }
    }
    if (flights.contactName.trim().length < 2) nextErrors.contactName = 'Enter your full name.';
    if (!flights.whatsapp.trim() && !flights.email.trim()) {
      nextErrors.whatsapp = 'Provide WhatsApp number or email for your quote.';
    } else if (flights.whatsapp.trim() && !isValidPhone(flights.whatsapp)) {
      nextErrors.whatsapp = 'Enter a valid WhatsApp number (7–16 digits).';
    }
    if (flights.email.trim() && !EMAIL_REGEX.test(flights.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});

    const routeLabel =
      flights.tripType === 'Multi-City'
        ? flights.multiCitySegments.map((s) => `${s.from} → ${s.to}`).join(' / ')
        : `${flights.from} → ${flights.to}`;

    const summary = `${flights.tripType} ${flights.travelClass}: ${routeLabel} (${flights.adults}A${
      flights.children ? `, ${flights.children}C` : ''
    }${flights.infants ? `, ${flights.infants}I` : ''})`;

    submitEnquiry('flight', flights.contactName, flights.whatsapp, flights.email, summary, {
      ...flights,
    });
  };

  const handleVisaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!visa.nationality.trim()) nextErrors.nationality = 'Nationality is required.';
    if (!visa.countryOfResidence.trim()) nextErrors.countryOfResidence = 'Country of residence is required.';
    if (!visa.destinationCountry.trim()) nextErrors.destinationCountry = 'Destination country is required.';
    if (!visa.intendedTravelDate) nextErrors.intendedTravelDate = 'Select intended travel date.';
    if (visa.applicantName.trim().length < 2) nextErrors.applicantName = 'Applicant name is required.';
    if (!visa.whatsapp.trim() && !visa.email.trim()) {
      nextErrors.whatsapp = 'WhatsApp or email is required.';
    } else if (visa.whatsapp.trim() && !isValidPhone(visa.whatsapp)) {
      nextErrors.whatsapp = 'Enter a valid WhatsApp number (7–16 digits).';
    }
    if (visa.email.trim() && !EMAIL_REGEX.test(visa.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});

    const summary = `${visa.destinationCountry} ${visa.visaCategory} (${visa.applicants} applicant${
      visa.applicants > 1 ? 's' : ''
    }, Nationality: ${visa.nationality})`;

    submitEnquiry('visa', visa.applicantName, visa.whatsapp, visa.email, summary, { ...visa });
  };

  const handleUmrahSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!umrah.departureCity.trim()) nextErrors.departureCity = 'Departure city is required.';
    if (!umrah.preferredDepartureDate) nextErrors.preferredDepartureDate = 'Select preferred departure date.';
    if (umrah.applicantName.trim().length < 2) nextErrors.applicantName = 'Contact name is required.';
    if (!umrah.whatsapp.trim() || !isValidPhone(umrah.whatsapp)) {
      nextErrors.whatsapp = 'Enter a valid WhatsApp number (7–16 digits) for Umrah quotes.';
    }
    if (umrah.email.trim() && !EMAIL_REGEX.test(umrah.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});

    const summary = `${umrah.packageOption} (${umrah.duration}, ${umrah.flightIncluded}) from ${umrah.departureCity} — ${umrah.adults}A/${umrah.children}C/${umrah.infants}I`;
    submitEnquiry('umrah', umrah.applicantName, umrah.whatsapp, umrah.email, summary, { ...umrah });
  };

  const handleHotelsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!hotels.destination.trim()) nextErrors.destination = 'Destination city or country is required.';
    if (!hotels.checkInDate) nextErrors.checkInDate = 'Select check-in date.';
    if (!hotels.checkOutDate) nextErrors.checkOutDate = 'Select check-out date.';
    if (hotels.checkInDate && hotels.checkOutDate && hotels.checkOutDate <= hotels.checkInDate) {
      nextErrors.checkOutDate = 'Check-out must be after check-in.';
    }
    if (hotels.contactName.trim().length < 2) nextErrors.contactName = 'Enter your name.';
    if (!hotels.whatsapp.trim() && !hotels.email.trim()) {
      nextErrors.whatsapp = 'Provide WhatsApp or email.';
    } else if (hotels.whatsapp.trim() && !isValidPhone(hotels.whatsapp)) {
      nextErrors.whatsapp = 'Enter a valid WhatsApp number (7–16 digits).';
    }
    if (hotels.email.trim() && !EMAIL_REGEX.test(hotels.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});

    const summary = `${hotels.hotelCategory} Hotel in ${hotels.destination} (${hotels.rooms} room${
      hotels.rooms > 1 ? 's' : ''
    }, ${hotels.checkInDate} to ${hotels.checkOutDate})`;

    submitEnquiry('hotel', hotels.contactName, hotels.whatsapp, hotels.email, summary, { ...hotels });
  };

  const matchedDestination = destinations.find(
    (d) => d.name.toLowerCase() === visa.destinationCountry.toLowerCase()
  );

  const tabs: { id: WidgetTab; label: string; icon: React.ReactNode }[] = [
    { id: 'flights', label: 'Flights', icon: <Plane className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'visa', label: 'Visa', icon: <FileCheck2 className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'umrah', label: 'Umrah', icon: <Compass className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'hotels', label: 'Hotels', icon: <Building2 className="w-3.5 h-3.5 shrink-0" /> },
  ];

  // Uniform pixel-locked height & anti-overflow across text, date, number, and select controls
  const inputBaseClass =
    'w-full min-w-0 max-w-full h-11 sm:h-[38px] px-3 text-base sm:text-[13px] leading-tight bg-white border rounded-xl text-[#162332] placeholder:text-slate-600 transition-colors hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#DFC17B]/70 focus:border-[#8F6D25]';
  const labelClass = 'block text-[11px] font-semibold tracking-[0.01em] text-slate-600 mb-1 truncate';
  const errorClass = 'text-[11px] text-red-600 mt-1 leading-tight';
  const primaryBtnClass =
    'flex-1 h-11 sm:h-[40px] inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-[#DEC17E] text-[#162636] text-[13px] font-semibold hover:bg-[#CEA858] transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer shadow-xs';
  const secondaryBtnClass =
    'h-11 sm:h-[40px] inline-flex items-center justify-center px-3.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#162636] hover:bg-[#F7F9FC] hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  const showFlightsSecondary = pathname !== '/flight-booking';
  const showUmrahSecondary = pathname !== '/umrah-packages';
  const showHotelsSecondary = pathname !== '/hotel-booking';

  // NOTE: Do NOT apply overflow-hidden on this root wrapper so AirportAutocomplete dropdowns never clip.
  const tabPanelMotion = prefersReducedMotion
    ? { initial: { opacity: 1 }, animate: { opacity: 1 }, exit: { opacity: 1 }, transition: { duration: 0.01 } }
    : {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -5 },
        transition: { duration: 0.2, ease: WIDGET_EASE },
      };

  const widgetContent = (
    <motion.div
      initial={
        prefersReducedMotion || mode === 'floating'
          ? false
          : { opacity: 0, y: 18, scale: 0.985 }
      }
      whileInView={mode === 'inline' ? { opacity: 1, y: 0, scale: 1 } : undefined}
      viewport={mode === 'inline' ? { once: true, amount: 0.1 } : undefined}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.44, ease: WIDGET_EASE }}
      className={`w-full bg-white border border-slate-200/90 rounded-2xl shadow-[0_24px_54px_-18px_rgba(9,27,48,0.32)] text-[#162332] ${
        mode === 'inline' ? 'max-w-[560px] mx-auto lg:ml-auto lg:mr-0' : ''
      }`}
    >
      {/* Tabs Header — sticky inside scrollable floating sheet */}
      <div
        className={`bg-[#162636] px-2 sm:px-3 pt-2 sm:pt-2.5 rounded-t-2xl flex items-end justify-between gap-2 ${
          mode === 'floating' ? 'sticky top-0 z-30' : 'relative z-30'
        }`}
      >
        <div
          role="tablist"
          aria-label="Travel Booking Services"
          className="grid grid-cols-4 sm:flex flex-1 sm:flex-initial items-center gap-0.5 sm:gap-1 min-w-0"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => switchTab(tab.id)}
                className={`relative flex items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-3.5 h-10 sm:h-9 text-[12px] sm:text-[13px] font-semibold rounded-t-xl transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'text-[#162636]'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`booking-widget-tab-${mode}`}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 460, damping: 38 }
                    }
                    className="absolute inset-0 bg-white rounded-t-xl"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1 sm:gap-1.5">
                  {tab.icon}
                  <span>{tab.label}</span>
                </span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-1.5 shrink-0 pb-1.5">
          <CurrencySwitcher
            variant="widget"
            className="hidden sm:block"
            onCurrencyChange={(code) => trackEvent('currency_switch', code, pathname)}
          />
          {mode === 'floating' && (
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close booking widget"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-white/85 hover:text-white hover:bg-white/15 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="p-3.5 sm:p-4">
        <AnimatePresence mode="wait">
          {result ? (
            <motion.div
              key={`result-${result.referenceCode}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.3, ease: WIDGET_EASE }}
              className="py-3 space-y-3.5"
            >
              <div className="flex items-start gap-3">
                <LottieFlightBadge className="w-11 h-11 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-mono font-semibold text-[#162636]">
                    Reference ID:{' '}
                    <DecryptedText
                      text={result.referenceCode}
                      triggerKey={result.referenceCode}
                      className="text-[#162636] font-bold"
                    />
                  </div>
                  <h4 className="text-base font-bold text-[#162636] mt-0.5">Enquiry Received</h4>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{result.message}</p>
                </div>
              </div>
              <div className="bg-[#F7F9FC] border border-slate-200 rounded-xl p-3 text-xs text-slate-600 leading-relaxed">
                Live airline &amp; hotel prices are verified individually by our specialists before booking
                confirmation—no estimated fares are charged until you approve your written quote.
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <a
                  href={result.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('whatsapp_click', `Widget:${result.referenceCode}`)}
                  className="flex-1 h-11 sm:h-[40px] inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-[#16A34A] text-white text-xs font-semibold hover:bg-[#15803d] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send Details on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => setResult(null)}
                  className={secondaryBtnClass}
                >
                  Submit Another Request
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div key={`form-shell-${activeTab}`} {...tabPanelMotion}>
              <div className="sr-only" aria-hidden="true">
                <label htmlFor={`widget-hp-${mode}`}>Company Website</label>
                <input
                  id={`widget-hp-${mode}`}
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>
              <AnimatePresence>
                {serverError && (
                  <motion.div
                    key="server-error"
                    role="alert"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: WIDGET_EASE }}
                    className="mb-2.5 px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700"
                  >
                    {serverError}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* TAB 1: FLIGHTS */}
              {activeTab === 'flights' && (
                <form onSubmit={handleFlightSubmit} className="space-y-2.5" noValidate>
                  <div className="flex items-center justify-between gap-1.5 bg-[#F7F9FC] p-1 rounded-xl border border-slate-200/75">
                    <div className="flex items-center gap-0.5 sm:gap-1 min-w-0">
                      {(['One Way', 'Round Trip', 'Multi-City'] as const).map((type) => {
                        const isSelected = flights.tripType === type;
                        return (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setFlights((p) => ({ ...p, tripType: type }))}
                            className={`relative px-2 sm:px-2.5 h-7 text-[11px] sm:text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                              isSelected ? 'text-[#162636]' : 'text-slate-600 hover:text-[#162636]'
                            }`}
                          >
                            {isSelected && (
                              <motion.span
                                layoutId={`trip-type-pill-${mode}`}
                                transition={
                                  prefersReducedMotion
                                    ? { duration: 0.01 }
                                    : { type: 'spring', stiffness: 460, damping: 36 }
                                }
                                className="absolute inset-0 bg-white rounded-lg shadow-xs border border-slate-200/70"
                                aria-hidden="true"
                              />
                            )}
                            <span className="relative z-10">{type}</span>
                          </button>
                        );
                      })}
                    </div>
                    {flights.tripType !== 'Multi-City' && (
                      <button
                        type="button"
                        onClick={() => setFlights((p) => ({ ...p, from: p.to, to: p.from }))}
                        title="Swap origin and destination"
                        aria-label="Swap origin and destination"
                        className="shrink-0 inline-flex items-center gap-1 px-2 h-7 text-[11px] font-semibold text-[#785A1D] hover:text-[#162636] hover:bg-white rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Swap</span>
                      </button>
                    )}
                  </div>

                  {flights.tripType === 'Multi-City' ? (
                    <div className="space-y-2">
                      <AnimatePresence initial={false}>
                        {flights.multiCitySegments.map((seg, idx) => {
                          const prevLegDate =
                            idx > 0 ? flights.multiCitySegments[idx - 1]?.date : '';
                          const legMinDate =
                            prevLegDate && prevLegDate > todayStr ? prevLegDate : todayStr;
                          return (
                            <motion.div
                              key={idx}
                              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                              transition={{
                                duration: prefersReducedMotion ? 0.01 : 0.2,
                                ease: WIDGET_EASE,
                              }}
                              className="relative focus-within:z-30 grid grid-cols-1 sm:grid-cols-3 gap-2 p-2.5 rounded-xl border border-slate-200 bg-[#F7F9FC]/70"
                            >
                              <AirportAutocomplete
                                id={`${mode}-mc-from-${idx}`}
                                label={`Leg ${idx + 1} From`}
                                value={seg.from}
                                onChange={(val) =>
                                  setFlights((p) => {
                                    const next = [...p.multiCitySegments];
                                    next[idx] = { ...next[idx], from: val };
                                    return { ...p, multiCitySegments: next };
                                  })
                                }
                                preferredAlign="left"
                                error={idx === 0 ? errors.from : undefined}
                              />
                              <AirportAutocomplete
                                id={`${mode}-mc-to-${idx}`}
                                label={`Leg ${idx + 1} To`}
                                value={seg.to}
                                onChange={(val) =>
                                  setFlights((p) => {
                                    const next = [...p.multiCitySegments];
                                    next[idx] = { ...next[idx], to: val };
                                    return { ...p, multiCitySegments: next };
                                  })
                                }
                                preferredAlign="center"
                                error={idx === 0 ? errors.to : undefined}
                              />
                              <div className="flex items-end gap-1 min-w-0">
                                <div className="flex-1 min-w-0">
                                  <label htmlFor={`${mode}-mc-date-${idx}`} className={labelClass}>
                                    Date
                                  </label>
                                  <DatePickerDropdown
                                    id={`${mode}-mc-date-${idx}`}
                                    title={`Leg ${idx + 1} Departure Date`}
                                    value={seg.date}
                                    minDate={legMinDate}
                                    placeholder="Pick date"
                                    compactDisplay
                                    align="right"
                                    onChange={(iso) =>
                                      setFlights((p) => {
                                        const next = [...p.multiCitySegments];
                                        next[idx] = { ...next[idx], date: iso };
                                        return { ...p, multiCitySegments: next };
                                      })
                                    }
                                    error={idx === 0 && Boolean(errors.departureDate)}
                                  />
                                </div>
                                {flights.multiCitySegments.length > 2 && (
                                  <button
                                    type="button"
                                    aria-label={`Remove leg ${idx + 1}`}
                                    onClick={() =>
                                      setFlights((p) => ({
                                        ...p,
                                        multiCitySegments: p.multiCitySegments.filter(
                                          (_, i) => i !== idx
                                        ),
                                      }))
                                    }
                                    className="h-11 sm:h-[38px] w-8 inline-flex items-center justify-center text-slate-600 hover:text-red-600 shrink-0 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                      {flights.multiCitySegments.length < 5 && (
                        <button
                          type="button"
                          onClick={() =>
                            setFlights((p) => ({
                              ...p,
                              multiCitySegments: [...p.multiCitySegments, { from: '', to: '', date: '' }],
                            }))
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#162636] hover:text-[#785A1D] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Another Flight Leg
                        </button>
                      )}
                      {errors.departureDate && <p className={errorClass}>{errors.departureDate}</p>}
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div className="min-w-0">
                          <AirportAutocomplete
                            id={`${mode}-flight-from`}
                            label="From City / Airport"
                            value={flights.from}
                            onChange={(v) => setFlights((p) => ({ ...p, from: v }))}
                            preferredAlign="left"
                            required
                            error={errors.from}
                          />
                        </div>
                        <div className="min-w-0">
                          <AirportAutocomplete
                            id={`${mode}-flight-to`}
                            label="To City / Airport"
                            value={flights.to}
                            onChange={(v) => setFlights((p) => ({ ...p, to: v }))}
                            preferredAlign="right"
                            required
                            error={errors.to}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div className="min-w-0">
                          <label htmlFor={`${mode}-dep-date`} className={labelClass}>
                            Departure Date <span className="text-red-600">*</span>
                          </label>
                          <DatePickerDropdown
                            id={`${mode}-dep-date`}
                            title="Departure Date"
                            value={flights.departureDate}
                            minDate={todayStr}
                            placeholder="Select departure"
                            align="left"
                            rangeStart={
                              flights.tripType === 'Round Trip' ? flights.departureDate : undefined
                            }
                            rangeEnd={
                              flights.tripType === 'Round Trip' ? flights.returnDate : undefined
                            }
                            rangeUnit="days"
                            onChange={(iso) =>
                              setFlights((p) => ({
                                ...p,
                                departureDate: iso,
                                returnDate:
                                  iso && p.returnDate && p.returnDate < iso ? '' : p.returnDate,
                              }))
                            }
                            error={Boolean(errors.departureDate)}
                          />
                          {errors.departureDate && <p className={errorClass}>{errors.departureDate}</p>}
                        </div>
                        {flights.tripType === 'Round Trip' ? (
                          <div className="min-w-0">
                            <label htmlFor={`${mode}-ret-date`} className={labelClass}>
                              Return Date <span className="text-red-600">*</span>
                            </label>
                            <DatePickerDropdown
                              id={`${mode}-ret-date`}
                              title="Return Date"
                              value={flights.returnDate}
                              minDate={flights.departureDate || todayStr}
                              placeholder="Select return"
                              align="right"
                              rangeStart={flights.departureDate}
                              rangeEnd={flights.returnDate}
                              rangeUnit="days"
                              quickPresets={[
                                { label: '+3d', daysFromBase: 3 },
                                { label: '+7d', daysFromBase: 7 },
                                { label: '+14d', daysFromBase: 14 },
                              ]}
                              onChange={(iso) => setFlights((p) => ({ ...p, returnDate: iso }))}
                              error={Boolean(errors.returnDate)}
                            />
                            {errors.returnDate && <p className={errorClass}>{errors.returnDate}</p>}
                          </div>
                        ) : (
                          <div className="min-w-0">
                            <label htmlFor={`${mode}-oneway-cabin`} className={labelClass}>
                              Cabin Class
                            </label>
                            <SelectDropdown
                              id={`${mode}-oneway-cabin`}
                              value={flights.travelClass}
                              onChange={(val) =>
                                setFlights((p) => ({
                                  ...p,
                                  travelClass: val as typeof flights.travelClass,
                                }))
                              }
                              options={CABIN_OPTIONS}
                              ariaLabel="Cabin Class"
                              align="right"
                              panelWidthClass="sm:min-w-[235px]"
                              estimatedPanelWidth={235}
                            />
                          </div>
                        )}
                      </div>
                    </>
                  )}

                  {flights.tripType === 'One Way' ? (
                    <div className="grid grid-cols-3 sm:grid-cols-12 gap-2">
                      <div className="sm:col-span-2 min-w-0">
                        <label className={labelClass}>Adults</label>
                        <input
                          type="number"
                          min={1}
                          max={9}
                          aria-label="Adults" value={flights.adults}
                          onChange={(e) => setFlights((p) => ({ ...p, adults: Math.max(1, Number(e.target.value)) }))}
                          className={`${inputBaseClass} border-slate-200 tabular-nums px-2.5`}
                        />
                      </div>
                      <div className="sm:col-span-2 min-w-0">
                        <label className={labelClass}>Children</label>
                        <input
                          type="number"
                          min={0}
                          max={8}
                          aria-label="Children" value={flights.children}
                          onChange={(e) => setFlights((p) => ({ ...p, children: Math.max(0, Number(e.target.value)) }))}
                          className={`${inputBaseClass} border-slate-200 tabular-nums px-2.5`}
                        />
                      </div>
                      <div className="sm:col-span-2 min-w-0">
                        <label className={labelClass}>Infants</label>
                        <input
                          type="number"
                          min={0}
                          max={4}
                          aria-label="Infants" value={flights.infants}
                          onChange={(e) => setFlights((p) => ({ ...p, infants: Math.max(0, Number(e.target.value)) }))}
                          className={`${inputBaseClass} border-slate-200 tabular-nums px-2.5`}
                        />
                      </div>
                      <div className="col-span-3 sm:col-span-6 min-w-0">
                        <label className={labelClass}>Preferred Airline (Optional)</label>
                        <input
                          type="text"
                          value={flights.preferredAirline}
                          onChange={(e) => setFlights((p) => ({ ...p, preferredAirline: e.target.value }))}
                          placeholder="e.g. Emirates, Qatar, BA"
                          className={`${inputBaseClass} border-slate-200`}
                        />
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="min-w-0">
                          <label className={labelClass}>Adults</label>
                          <input
                            type="number"
                            min={1}
                            max={9}
                            aria-label="Adults" value={flights.adults}
                            onChange={(e) => setFlights((p) => ({ ...p, adults: Math.max(1, Number(e.target.value)) }))}
                            className={`${inputBaseClass} border-slate-200 tabular-nums`}
                          />
                        </div>
                        <div className="min-w-0">
                          <label className={labelClass}>Children</label>
                          <input
                            type="number"
                            min={0}
                            max={8}
                            aria-label="Children" value={flights.children}
                            onChange={(e) => setFlights((p) => ({ ...p, children: Math.max(0, Number(e.target.value)) }))}
                            className={`${inputBaseClass} border-slate-200 tabular-nums`}
                          />
                        </div>
                        <div className="min-w-0">
                          <label className={labelClass}>Infants</label>
                          <input
                            type="number"
                            min={0}
                            max={4}
                            aria-label="Infants" value={flights.infants}
                            onChange={(e) => setFlights((p) => ({ ...p, infants: Math.max(0, Number(e.target.value)) }))}
                            className={`${inputBaseClass} border-slate-200 tabular-nums`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div className="min-w-0">
                          <label htmlFor={`${mode}-cabin-class`} className={labelClass}>
                            Cabin Class
                          </label>
                          <SelectDropdown
                            id={`${mode}-cabin-class`}
                            value={flights.travelClass}
                            onChange={(val) =>
                              setFlights((p) => ({
                                ...p,
                                travelClass: val as typeof flights.travelClass,
                              }))
                            }
                            options={CABIN_OPTIONS}
                            ariaLabel="Cabin Class"
                            panelWidthClass="sm:min-w-[235px]"
                            estimatedPanelWidth={235}
                          />
                        </div>
                        <div className="min-w-0">
                          <label className={labelClass}>Preferred Airline (Optional)</label>
                          <input
                            type="text"
                            value={flights.preferredAirline}
                            onChange={(e) => setFlights((p) => ({ ...p, preferredAirline: e.target.value }))}
                            placeholder="e.g. Emirates, Qatar, BA"
                            className={`${inputBaseClass} border-slate-200`}
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2.5 border-t border-slate-100">
                    <div className="min-w-0">
                      <input
                        type="text"
                        aria-label="Full Name"
                        value={flights.contactName}
                        onChange={(e) => setFlights((p) => ({ ...p, contactName: e.target.value }))}
                        placeholder="Full Name *"
                        className={`${inputBaseClass} ${errors.contactName ? 'border-red-500' : 'border-slate-200'}`}
                      />
                      {errors.contactName && <p className={errorClass}>{errors.contactName}</p>}
                    </div>
                    <div className="min-w-0">
                      <input
                        type="tel"
                        aria-label="WhatsApp Number"
                        value={flights.whatsapp}
                        onChange={(e) => setFlights((p) => ({ ...p, whatsapp: e.target.value }))}
                        placeholder="WhatsApp *"
                        className={`${inputBaseClass} ${errors.whatsapp ? 'border-red-500' : 'border-slate-200'}`}
                      />
                      {errors.whatsapp && <p className={errorClass}>{errors.whatsapp}</p>}
                    </div>
                    <div className="min-w-0">
                      <input
                        type="email"
                        aria-label="Email Address"
                        value={flights.email}
                        onChange={(e) => setFlights((p) => ({ ...p, email: e.target.value }))}
                        placeholder="Email Address"
                        className={`${inputBaseClass} ${errors.email ? 'border-red-500' : 'border-slate-200'}`}
                      />
                      {errors.email && <p className={errorClass}>{errors.email}</p>}
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#F7F9FC] border border-slate-200/80 px-3 py-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] sm:text-xs">
                    <div>
                      <span className="text-slate-600">
                        {flights.travelClass} guide ({flightPax}{' '}
                        {flightPax === 1 ? 'traveller' : 'travellers'}):
                      </span>
                      <span className="ml-1.5 font-mono font-bold text-[#162636] tabular-nums">
                        From {formatPrice(flightEstimateUsd)}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500">Live tariff confirmed on quote</span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-0.5">
                    <motion.button
                      type="submit"
                      disabled={submitting}
                      whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                      className={primaryBtnClass}
                    >
                      {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>Request Flight Quote</span>
                    </motion.button>
                    {showFlightsSecondary && (
                      <Link
                        to="/flight-booking"
                        onClick={() => {
                          if (mode === 'floating') setIsOpen(false);
                        }}
                        className={`${secondaryBtnClass} text-center inline-flex items-center justify-center`}
                      >
                        Flight Desk Details
                      </Link>
                    )}
                  </div>
                </form>
              )}

              {/* TAB 2: VISA */}
              {activeTab === 'visa' && (
                <form onSubmit={handleVisaSubmit} className="space-y-2.5" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="min-w-0">
                      <label className={labelClass}>
                        Nationality <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={visa.nationality}
                        onChange={(e) => setVisa((p) => ({ ...p, nationality: e.target.value }))}
                        placeholder="e.g. Pakistani, British, Indian"
                        className={`${inputBaseClass} ${errors.nationality ? 'border-red-500' : 'border-slate-200'}`}
                      />
                      {errors.nationality && <p className={errorClass}>{errors.nationality}</p>}
                    </div>
                    <div className="min-w-0">
                      <label className={labelClass}>
                        Country of Residence <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={visa.countryOfResidence}
                        onChange={(e) => setVisa((p) => ({ ...p, countryOfResidence: e.target.value }))}
                        placeholder="e.g. UAE, UK, Pakistan"
                        className={`${inputBaseClass} ${errors.countryOfResidence ? 'border-red-500' : 'border-slate-200'}`}
                      />
                      {errors.countryOfResidence && <p className={errorClass}>{errors.countryOfResidence}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="min-w-0">
                      <label htmlFor={`${mode}-visa-country`} className={labelClass}>
                        Destination Country
                      </label>
                      <SelectDropdown
                        id={`${mode}-visa-country`}
                        value={visa.destinationCountry}
                        onChange={(val) => setVisa((p) => ({ ...p, destinationCountry: val }))}
                        options={visaDestinationOptions}
                        ariaLabel="Destination Country"
                        searchable
                        searchPlaceholder="Search country, capital or IATA..."
                        panelWidthClass="sm:min-w-[270px]"
                        estimatedPanelWidth={270}
                      />
                    </div>
                    <div className="min-w-0">
                      <label htmlFor={`${mode}-visa-category`} className={labelClass}>
                        Visa Category
                      </label>
                      <SelectDropdown
                        id={`${mode}-visa-category`}
                        value={visa.visaCategory}
                        onChange={(val) =>
                          setVisa((p) => ({ ...p, visaCategory: val as typeof visa.visaCategory }))
                        }
                        options={VISA_CATEGORY_OPTIONS}
                        ariaLabel="Visa Category"
                        align="right"
                        panelWidthClass="sm:min-w-[245px]"
                        estimatedPanelWidth={245}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <div className="sm:col-span-8 min-w-0">
                      <label htmlFor={`${mode}-visa-date`} className={labelClass}>
                        Intended Travel Date <span className="text-red-600">*</span>
                      </label>
                      <DatePickerDropdown
                        id={`${mode}-visa-date`}
                        title="Intended Travel Date"
                        value={visa.intendedTravelDate}
                        minDate={todayStr}
                        placeholder="Select travel date"
                        align="left"
                        quickPresets={[
                          { label: '+2 wks', daysFromBase: 14 },
                          { label: '+1 mo', daysFromBase: 30 },
                          { label: '+2 mo', daysFromBase: 60 },
                        ]}
                        onChange={(iso) => setVisa((p) => ({ ...p, intendedTravelDate: iso }))}
                        error={Boolean(errors.intendedTravelDate)}
                      />
                      {errors.intendedTravelDate && <p className={errorClass}>{errors.intendedTravelDate}</p>}
                    </div>
                    <div className="sm:col-span-4 min-w-0">
                      <label className={labelClass}>Applicants</label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={visa.applicants}
                        onChange={(e) => setVisa((p) => ({ ...p, applicants: Math.max(1, Number(e.target.value)) }))}
                        className={`${inputBaseClass} border-slate-200 tabular-nums`}
                      />
                    </div>
                  </div>

                  <input
                    type="text"
                    aria-label="Additional notes or travel history"
                    value={visa.additionalRequirements}
                    onChange={(e) => setVisa((p) => ({ ...p, additionalRequirements: e.target.value }))}
                    placeholder="Additional notes or travel history (optional)"
                    className={`${inputBaseClass} border-slate-200`}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2.5 border-t border-slate-100">
                    <div className="min-w-0">
                      <input
                        type="text"
                        aria-label="Applicant Name"
                        value={visa.applicantName}
                        onChange={(e) => setVisa((p) => ({ ...p, applicantName: e.target.value }))}
                        placeholder="Applicant Name *"
                        className={`${inputBaseClass} ${errors.applicantName ? 'border-red-500' : 'border-slate-200'}`}
                      />
                      {errors.applicantName && <p className={errorClass}>{errors.applicantName}</p>}
                    </div>
                    <div className="min-w-0">
                      <input
                        type="tel"
                        aria-label="WhatsApp Number"
                        value={visa.whatsapp}
                        onChange={(e) => setVisa((p) => ({ ...p, whatsapp: e.target.value }))}
                        placeholder="WhatsApp *"
                        className={`${inputBaseClass} ${errors.whatsapp ? 'border-red-500' : 'border-slate-200'}`}
                      />
                      {errors.whatsapp && <p className={errorClass}>{errors.whatsapp}</p>}
                    </div>
                    <div className="min-w-0">
                      <input
                        type="email"
                        aria-label="Email Address"
                        value={visa.email}
                        onChange={(e) => setVisa((p) => ({ ...p, email: e.target.value }))}
                        placeholder="Email Address"
                        className={`${inputBaseClass} ${errors.email ? 'border-red-500' : 'border-slate-200'}`}
                      />
                      {errors.email && <p className={errorClass}>{errors.email}</p>}
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#F7F9FC] border border-slate-200/80 px-3 py-2 space-y-0.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
                      <span className="font-semibold text-[#162636]">
                        Advisory Guide ({visa.applicants} {visa.applicants === 1 ? 'applicant' : 'applicants'})
                      </span>
                      <span className="font-mono font-bold text-[#785A1D] tabular-nums">
                        From {formatPrice(95 * Math.max(1, visa.applicants))}
                      </span>
                    </div>
                    <p className="text-[10.5px] text-slate-500 leading-snug">
                      Embassy fees billed separately. Final decisions rest solely with the relevant immigration authority.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-0.5">
                    <motion.button
                      type="submit"
                      disabled={submitting}
                      whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                      className={primaryBtnClass}
                    >
                      {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>Check Visa Requirements</span>
                    </motion.button>
                    {matchedDestination && pathname !== matchedDestination.urlPath && (
                      <Link
                        to={matchedDestination.urlPath}
                        onClick={() => {
                          if (mode === 'floating') setIsOpen(false);
                        }}
                        className={`${secondaryBtnClass} text-center inline-flex items-center justify-center`}
                      >
                        {matchedDestination.name} Guide
                      </Link>
                    )}
                  </div>
                </form>
              )}

              {/* TAB 3: UMRAH */}
              {activeTab === 'umrah' && (
                <form onSubmit={handleUmrahSubmit} className="space-y-2.5" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="min-w-0">
                      <AirportAutocomplete
                        id={`${mode}-umrah-departure`}
                        label="Departure City / Airport"
                        value={umrah.departureCity}
                        onChange={(v) => setUmrah((p) => ({ ...p, departureCity: v }))}
                        placeholder="e.g. DXB, KHI, LHR"
                        required
                        error={errors.departureCity}
                      />
                    </div>
                    <div className="min-w-0">
                      <label htmlFor={`${mode}-umrah-date`} className={labelClass}>
                        Preferred Departure <span className="text-red-600">*</span>
                      </label>
                      <DatePickerDropdown
                        id={`${mode}-umrah-date`}
                        title="Preferred Umrah Departure"
                        value={umrah.preferredDepartureDate}
                        minDate={todayStr}
                        placeholder="Select departure"
                        align="right"
                        quickPresets={[
                          { label: '+2 wks', daysFromBase: 14 },
                          { label: '+1 mo', daysFromBase: 30 },
                          { label: '+2 mo', daysFromBase: 60 },
                        ]}
                        onChange={(iso) => setUmrah((p) => ({ ...p, preferredDepartureDate: iso }))}
                        error={Boolean(errors.preferredDepartureDate)}
                      />
                      {errors.preferredDepartureDate && <p className={errorClass}>{errors.preferredDepartureDate}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="min-w-0">
                      <label className={labelClass}>Adults</label>
                      <input
                        type="number"
                        min={1}
                        value={umrah.adults}
                        onChange={(e) => setUmrah((p) => ({ ...p, adults: Math.max(1, Number(e.target.value)) }))}
                        className={`${inputBaseClass} border-slate-200 tabular-nums`}
                      />
                    </div>
                    <div className="min-w-0">
                      <label className={labelClass}>Children</label>
                      <input
                        type="number"
                        min={0}
                        value={umrah.children}
                        onChange={(e) => setUmrah((p) => ({ ...p, children: Math.max(0, Number(e.target.value)) }))}
                        className={`${inputBaseClass} border-slate-200 tabular-nums`}
                      />
                    </div>
                    <div className="min-w-0">
                      <label className={labelClass}>Infants</label>
                      <input
                        type="number"
                        min={0}
                        value={umrah.infants}
                        onChange={(e) => setUmrah((p) => ({ ...p, infants: Math.max(0, Number(e.target.value)) }))}
                        className={`${inputBaseClass} border-slate-200 tabular-nums`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="min-w-0">
                      <label htmlFor={`${mode}-umrah-tier`} className={labelClass}>
                        Package Tier
                      </label>
                      <SelectDropdown
                        id={`${mode}-umrah-tier`}
                        value={umrah.packageOption}
                        onChange={(val) =>
                          setUmrah((p) => ({ ...p, packageOption: val as typeof umrah.packageOption }))
                        }
                        options={UMRAH_PACKAGE_OPTIONS}
                        ariaLabel="Package Tier"
                        align="left"
                        panelWidthClass="sm:min-w-[235px]"
                        estimatedPanelWidth={235}
                      />
                    </div>
                    <div className="min-w-0">
                      <label htmlFor={`${mode}-umrah-duration`} className={labelClass}>
                        Duration
                      </label>
                      <SelectDropdown
                        id={`${mode}-umrah-duration`}
                        value={umrah.duration}
                        onChange={(val) => setUmrah((p) => ({ ...p, duration: val }))}
                        options={UMRAH_DURATION_OPTIONS}
                        ariaLabel="Duration"
                        align="center"
                        panelWidthClass="sm:min-w-[215px]"
                        estimatedPanelWidth={215}
                      />
                    </div>
                    <div className="min-w-0">
                      <label htmlFor={`${mode}-umrah-room`} className={labelClass}>
                        Room Type
                      </label>
                      <SelectDropdown
                        id={`${mode}-umrah-room`}
                        value={umrah.roomType}
                        onChange={(val) =>
                          setUmrah((p) => ({ ...p, roomType: val as typeof umrah.roomType }))
                        }
                        options={UMRAH_ROOM_OPTIONS}
                        ariaLabel="Room Type"
                        align="right"
                        panelWidthClass="sm:min-w-[220px]"
                        estimatedPanelWidth={220}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      aria-label="Makkah Hotel Preference"
                      value={umrah.makkahPreference}
                      onChange={(e) => setUmrah((p) => ({ ...p, makkahPreference: e.target.value }))}
                      placeholder="Makkah Hotel Preference"
                      className={`${inputBaseClass} border-slate-200`}
                    />
                    <input
                      type="text"
                      aria-label="Madinah Hotel Preference"
                      value={umrah.madinahPreference}
                      onChange={(e) => setUmrah((p) => ({ ...p, madinahPreference: e.target.value }))}
                      placeholder="Madinah Hotel Preference"
                      className={`${inputBaseClass} border-slate-200`}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <SelectDropdown
                      id={`${mode}-umrah-flight`}
                      ariaLabel="Flight inclusion"
                      value={umrah.flightIncluded}
                      onChange={(val) =>
                        setUmrah((p) => ({ ...p, flightIncluded: val as typeof umrah.flightIncluded }))
                      }
                      options={UMRAH_FLIGHT_OPTIONS}
                      panelWidthClass="sm:min-w-[250px]"
                      estimatedPanelWidth={250}
                    />
                    <input
                      type="text"
                      aria-label="Target Budget"
                      value={umrah.budgetRange}
                      onChange={(e) => setUmrah((p) => ({ ...p, budgetRange: e.target.value }))}
                      placeholder={`Budget (e.g. ${formatPrice(umrahEstimateUsd)})`}
                      className={`${inputBaseClass} border-slate-200`}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2.5 border-t border-slate-100">
                    <div className="min-w-0">
                      <input
                        type="text"
                        aria-label="Contact Name"
                        value={umrah.applicantName}
                        onChange={(e) => setUmrah((p) => ({ ...p, applicantName: e.target.value }))}
                        placeholder="Contact Name *"
                        className={`${inputBaseClass} ${errors.applicantName ? 'border-red-500' : 'border-slate-200'}`}
                      />
                      {errors.applicantName && <p className={errorClass}>{errors.applicantName}</p>}
                    </div>
                    <div className="min-w-0">
                      <input
                        type="tel"
                        aria-label="WhatsApp Number"
                        value={umrah.whatsapp}
                        onChange={(e) => setUmrah((p) => ({ ...p, whatsapp: e.target.value }))}
                        placeholder="WhatsApp Number *"
                        className={`${inputBaseClass} ${errors.whatsapp ? 'border-red-500' : 'border-slate-200'}`}
                      />
                      {errors.whatsapp && <p className={errorClass}>{errors.whatsapp}</p>}
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#F7F9FC] border border-slate-200/80 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
                    <div>
                      <span className="text-slate-600">
                        {umrah.packageOption} ({umrahPax} {umrahPax === 1 ? 'pilgrim' : 'pilgrims'}):
                      </span>
                      <span className="ml-1.5 font-mono font-bold text-[#162636] tabular-nums">
                        From {formatPrice(umrahEstimateUsd)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setUmrah((p) => ({
                          ...p,
                          budgetRange: `Around ${formatPrice(umrahEstimateUsd)} (${currency})`,
                        }))
                      }
                      className="text-[11px] font-semibold text-[#785A1D] hover:text-[#162636] whitespace-nowrap cursor-pointer"
                    >
                      Use as Budget
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-0.5">
                    <motion.button
                      type="submit"
                      disabled={submitting}
                      whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                      className={primaryBtnClass}
                    >
                      {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>Request Umrah Quote</span>
                    </motion.button>
                    {showUmrahSecondary && (
                      <Link
                        to="/umrah-packages"
                        onClick={() => {
                          if (mode === 'floating') setIsOpen(false);
                        }}
                        className={`${secondaryBtnClass} text-center inline-flex items-center justify-center`}
                      >
                        Explore Packages
                      </Link>
                    )}
                  </div>
                </form>
              )}

              {/* TAB 4: HOTELS */}
              {activeTab === 'hotels' && (
                <form onSubmit={handleHotelsSubmit} className="space-y-2.5" noValidate>
                  <div className="min-w-0">
                    <label className={labelClass}>
                      Destination City or Country <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={hotels.destination}
                      onChange={(e) => setHotels((p) => ({ ...p, destination: e.target.value }))}
                      placeholder="e.g. Dubai, Kuala Lumpur, London, Istanbul, Makkah"
                      className={`${inputBaseClass} ${errors.destination ? 'border-red-500' : 'border-slate-200'}`}
                    />
                    {errors.destination && <p className={errorClass}>{errors.destination}</p>}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="min-w-0">
                      <label htmlFor={`${mode}-hotel-checkin`} className={labelClass}>
                        Check-in Date <span className="text-red-600">*</span>
                      </label>
                      <DatePickerDropdown
                        id={`${mode}-hotel-checkin`}
                        title="Check-in Date"
                        value={hotels.checkInDate}
                        minDate={todayStr}
                        placeholder="Select check-in"
                        align="left"
                        rangeStart={hotels.checkInDate}
                        rangeEnd={hotels.checkOutDate}
                        rangeUnit="nights"
                        onChange={(iso) =>
                          setHotels((p) => ({
                            ...p,
                            checkInDate: iso,
                            checkOutDate:
                              iso && p.checkOutDate && p.checkOutDate <= iso ? '' : p.checkOutDate,
                          }))
                        }
                        error={Boolean(errors.checkInDate)}
                      />
                      {errors.checkInDate && <p className={errorClass}>{errors.checkInDate}</p>}
                    </div>
                    <div className="min-w-0">
                      <label htmlFor={`${mode}-hotel-checkout`} className={labelClass}>
                        Check-out Date <span className="text-red-600">*</span>
                      </label>
                      <DatePickerDropdown
                        id={`${mode}-hotel-checkout`}
                        title="Check-out Date"
                        value={hotels.checkOutDate}
                        minDate={hotels.checkInDate ? addDaysIso(hotels.checkInDate, 1) : todayStr}
                        placeholder="Select check-out"
                        align="right"
                        rangeStart={hotels.checkInDate}
                        rangeEnd={hotels.checkOutDate}
                        rangeUnit="nights"
                        quickPresets={
                          hotels.checkInDate
                            ? [
                                { label: '+2n', daysFromBase: 1 },
                                { label: '+5n', daysFromBase: 4 },
                                { label: '+7n', daysFromBase: 6 },
                              ]
                            : [
                                { label: '+2n', daysFromBase: 2 },
                                { label: '+5n', daysFromBase: 5 },
                                { label: '+7n', daysFromBase: 7 },
                              ]
                        }
                        onChange={(iso) => setHotels((p) => ({ ...p, checkOutDate: iso }))}
                        error={Boolean(errors.checkOutDate)}
                      />
                      {errors.checkOutDate && <p className={errorClass}>{errors.checkOutDate}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="min-w-0">
                      <label className={labelClass}>Adults</label>
                      <input
                        type="number"
                        min={1}
                        value={hotels.adults}
                        onChange={(e) => setHotels((p) => ({ ...p, adults: Math.max(1, Number(e.target.value)) }))}
                        className={`${inputBaseClass} border-slate-200 tabular-nums`}
                      />
                    </div>
                    <div className="min-w-0">
                      <label className={labelClass}>Children</label>
                      <input
                        type="number"
                        min={0}
                        value={hotels.children}
                        onChange={(e) => setHotels((p) => ({ ...p, children: Math.max(0, Number(e.target.value)) }))}
                        className={`${inputBaseClass} border-slate-200 tabular-nums`}
                      />
                    </div>
                    <div className="min-w-0">
                      <label className={labelClass}>Rooms</label>
                      <input
                        type="number"
                        min={1}
                        value={hotels.rooms}
                        onChange={(e) => setHotels((p) => ({ ...p, rooms: Math.max(1, Number(e.target.value)) }))}
                        className={`${inputBaseClass} border-slate-200 tabular-nums`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="min-w-0">
                      <label htmlFor={`${mode}-hotel-category`} className={labelClass}>
                        Hotel Category
                      </label>
                      <SelectDropdown
                        id={`${mode}-hotel-category`}
                        value={hotels.hotelCategory}
                        onChange={(val) =>
                          setHotels((p) => ({ ...p, hotelCategory: val as typeof hotels.hotelCategory }))
                        }
                        options={hotelCategoryOptions}
                        ariaLabel="Hotel Category"
                        panelWidthClass="sm:min-w-[270px]"
                        estimatedPanelWidth={270}
                      />
                    </div>
                    <div className="min-w-0">
                      <label className={labelClass}>Preferred Budget</label>
                      <input
                        type="text"
                        value={hotels.preferredBudget}
                        onChange={(e) => setHotels((p) => ({ ...p, preferredBudget: e.target.value }))}
                        placeholder={`e.g. ${formatRange(hotelMinNight, hotelMaxNight, '/night')}`}
                        className={`${inputBaseClass} border-slate-200`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2.5 border-t border-slate-100">
                    <div className="min-w-0">
                      <input
                        type="text"
                        aria-label="Your Name"
                        value={hotels.contactName}
                        onChange={(e) => setHotels((p) => ({ ...p, contactName: e.target.value }))}
                        placeholder="Your Name *"
                        className={`${inputBaseClass} ${errors.contactName ? 'border-red-500' : 'border-slate-200'}`}
                      />
                      {errors.contactName && <p className={errorClass}>{errors.contactName}</p>}
                    </div>
                    <div className="min-w-0">
                      <input
                        type="tel"
                        aria-label="WhatsApp Number"
                        value={hotels.whatsapp}
                        onChange={(e) => setHotels((p) => ({ ...p, whatsapp: e.target.value }))}
                        placeholder="WhatsApp *"
                        className={`${inputBaseClass} ${errors.whatsapp ? 'border-red-500' : 'border-slate-200'}`}
                      />
                      {errors.whatsapp && <p className={errorClass}>{errors.whatsapp}</p>}
                    </div>
                    <div className="min-w-0">
                      <input
                        type="email"
                        aria-label="Email Address"
                        value={hotels.email}
                        onChange={(e) => setHotels((p) => ({ ...p, email: e.target.value }))}
                        placeholder="Email Address"
                        className={`${inputBaseClass} ${errors.email ? 'border-red-500' : 'border-slate-200'}`}
                      />
                      {errors.email && <p className={errorClass}>{errors.email}</p>}
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#F7F9FC] border border-slate-200/80 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
                    <div>
                      <span className="text-slate-600">
                        {hotels.hotelCategory} ({hotelNights}N, {hotelRooms}R):
                      </span>
                      <span className="ml-1.5 font-mono font-bold text-[#162636] tabular-nums">
                        {formatRange(
                          hotelMinNight * hotelNights * hotelRooms,
                          hotelMaxNight * hotelNights * hotelRooms
                        )}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setHotels((p) => ({
                          ...p,
                          preferredBudget: `${formatRange(hotelMinNight, hotelMaxNight, '/night')} (${currency})`,
                        }))
                      }
                      className="text-[11px] font-semibold text-[#785A1D] hover:text-[#162636] whitespace-nowrap cursor-pointer"
                    >
                      Apply Guide
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-0.5">
                    <motion.button
                      type="submit"
                      disabled={submitting}
                      whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                      className={primaryBtnClass}
                    >
                      {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>Request Hotel Quote</span>
                    </motion.button>
                    {showHotelsSecondary && (
                      <Link
                        to="/hotel-booking"
                        onClick={() => {
                          if (mode === 'floating') setIsOpen(false);
                        }}
                        className={`${secondaryBtnClass} text-center inline-flex items-center justify-center`}
                      >
                        Browse Hotels
                      </Link>
                    )}
                  </div>
                </form>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-500">
          <span className="truncate">Direct Desk · {siteSettings.workingHours}</span>
          <a
            href={getWhatsappLink(`Hello ${siteSettings.companyName}, I need quick assistance with a travel quote.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[#162636] hover:text-[#16A34A] shrink-0 whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#16A34A]" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </motion.div>
  );

  if (mode === 'inline') {
    return widgetContent;
  }

  return (
    <div className="z-30">
      <AnimatePresence mode="wait">
        {!isOpen ? (
          <motion.div
            key="floating-dock-trigger"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.24, ease: WIDGET_EASE }}
            className="fixed bottom-[max(0.875rem,env(safe-area-inset-bottom))] right-3.5 sm:right-4 z-30 flex items-center gap-2"
          >
            <motion.a
              href={getWhatsappLink(`Hello ${siteSettings.companyName}, I would like travel assistance.`)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', 'Floating WhatsApp')}
              aria-label="WhatsApp Travel Support"
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#16A34A] text-white shadow-lg hover:bg-[#15803d] transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
            </motion.a>
            <motion.button
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label="Open Universal Travel Booking Widget"
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              className="inline-flex items-center gap-2 h-11 px-4 rounded-xl bg-[#162636] text-white text-xs sm:text-sm font-semibold shadow-lg border border-[#DFC17B]/35 hover:bg-[#1E3246] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plane className="w-4 h-4 text-[#DEC17E]" />
              <span>Request Quote</span>
            </motion.button>
          </motion.div>
        ) : (
          <React.Fragment key="floating-dock-dialog">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
              className="fixed inset-0 bg-[#0D1822]/45 backdrop-blur-[1px] z-40"
              onClick={() => setIsOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Universal Travel Booking Widget"
              data-lenis-prevent
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.97 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.28, ease: WIDGET_EASE }}
              className="fixed z-50 bottom-0 left-0 right-0 md:bottom-5 md:right-5 md:left-auto md:w-[500px] lg:w-[520px] max-w-full md:max-w-[calc(100vw-2.5rem)] max-h-[90dvh] md:max-h-[min(88dvh,700px)] overflow-y-auto overscroll-contain rounded-t-2xl md:rounded-2xl bg-white pb-[env(safe-area-inset-bottom)] md:pb-0 shadow-2xl"
            >
              {widgetContent}
            </motion.div>
          </React.Fragment>
        )}
      </AnimatePresence>
    </div>
  );
}
