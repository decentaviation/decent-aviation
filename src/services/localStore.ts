import { ALL_DESTINATIONS } from '../data/destinations.ts';
import {
  DEFAULT_SITE_SETTINGS,
  INITIAL_BLOG_POSTS,
  INITIAL_FEATURED_PACKAGES,
  INITIAL_HOTELS_SHOWCASE,
  INITIAL_TESTIMONIALS,
  INITIAL_UMRAH_PACKAGES,
} from '../data/seedData.ts';
import { forwardAnalyticsEvent } from '../lib/analytics.ts';
import type {
  AnalyticsSummary,
  BlogPost,
  CustomerProfile,
  DestinationData,
  EnquiryRecord,
  HotelShowcaseItem,
  ServiceType,
  SiteSettings,
  TestimonialItem,
  TravelPackageItem,
  UmrahPackage,
} from '../types/travel.ts';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^\d]/g, '');
  return digits.length >= 7 && digits.length <= 16;
}

const RATE_LIMIT_KEY = 'decent_aviation_submit_ts_v1';
const MIN_SUBMIT_INTERVAL_MS = 5_000;
const TEN_MINUTES_MS = 10 * 60 * 1000;
const MAX_SUBMISSIONS_WINDOW = 5;

function checkRateLimit(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const now = Date.now();
    const raw = window.localStorage.getItem(RATE_LIMIT_KEY);
    const prev: number[] = raw
      ? (JSON.parse(raw) as number[]).filter((ts) => Number.isFinite(ts) && now - ts < TEN_MINUTES_MS)
      : [];
    const last = prev[0] ?? 0;
    if (last && now - last < MIN_SUBMIT_INTERVAL_MS) {
      return 'Please wait a few seconds before submitting another enquiry.';
    }
    if (prev.length >= MAX_SUBMISSIONS_WINDOW) {
      return 'Too many requests in a short period. Please message us directly on WhatsApp or try again shortly.';
    }
    window.localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify([now, ...prev]));
  } catch {
    // Ignore storage restriction errors
  }
  return null;
}

const STORAGE_KEY = 'decent_aviation_local_db_v1';
const LEGACY_STORAGE_KEY = 'primeways_local_db_v1';

export interface LocalDatabaseState {
  siteSettings: SiteSettings;
  destinations: DestinationData[];
  umrahPackages: UmrahPackage[];
  hotels: HotelShowcaseItem[];
  featuredPackages: TravelPackageItem[];
  blogPosts: BlogPost[];
  testimonials: TestimonialItem[];
  customers: CustomerProfile[];
  enquiries: EnquiryRecord[];
  analytics: AnalyticsSummary;
}

function createInitialDb(): LocalDatabaseState {
  return {
    siteSettings: { ...DEFAULT_SITE_SETTINGS },
    destinations: ALL_DESTINATIONS,
    umrahPackages: INITIAL_UMRAH_PACKAGES,
    hotels: INITIAL_HOTELS_SHOWCASE,
    featuredPackages: INITIAL_FEATURED_PACKAGES,
    blogPosts: INITIAL_BLOG_POSTS,
    testimonials: INITIAL_TESTIMONIALS,
    customers: [],
    enquiries: [],
    analytics: {
      totalEvents: 0,
      widgetSubmissions: 0,
      whatsappClicks: 0,
      pageViews: 0,
      recentEvents: [],
    },
  };
}

let memoryCache: LocalDatabaseState | null = null;

function readStore(): LocalDatabaseState {
  if (memoryCache) return memoryCache;

  const fallback = createInitialDb();
  if (typeof window === 'undefined') {
    memoryCache = fallback;
    return memoryCache;
  }

  try {
    const rawCurrent = window.localStorage.getItem(STORAGE_KEY);
    const rawLegacy = !rawCurrent ? window.localStorage.getItem(LEGACY_STORAGE_KEY) : null;
    const raw = rawCurrent || rawLegacy;
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
      memoryCache = fallback;
      return memoryCache;
    }

    const parsed = JSON.parse(raw) as Partial<LocalDatabaseState> & Record<string, unknown>;
    const syncedDestinations = fallback.destinations;
    const syncedBlogs = fallback.blogPosts;

    const mergedSettings: SiteSettings = parsed.siteSettings
      ? { ...fallback.siteSettings, ...parsed.siteSettings }
      : fallback.siteSettings;

    if (!mergedSettings.companyName || /prime\s*ways/i.test(mergedSettings.companyName)) {
      mergedSettings.companyName = fallback.siteSettings.companyName;
    }
    if (
      !mergedSettings.email ||
      /primewaystravel\.com|reservations@decentaviation\.com/i.test(mergedSettings.email)
    ) {
      mergedSettings.email = fallback.siteSettings.email;
    }
    if (!mergedSettings.phone || /\+971/.test(mergedSettings.phone)) {
      mergedSettings.phone = fallback.siteSettings.phone;
    }
    if (!mergedSettings.whatsappNumber || /\+971/.test(mergedSettings.whatsappNumber)) {
      mergedSettings.whatsappNumber = fallback.siteSettings.whatsappNumber;
    }
    if (
      !mergedSettings.officeAddress ||
      /Trade Centre Business Tower|Sheikh Zayed Road|Dubai, UAE/i.test(mergedSettings.officeAddress)
    ) {
      mergedSettings.officeAddress = fallback.siteSettings.officeAddress;
    }
    if (!mergedSettings.workingHours || /\bGST\b/.test(mergedSettings.workingHours)) {
      mergedSettings.workingHours = fallback.siteSettings.workingHours;
    }
    if (!mergedSettings.facebookHandle) {
      mergedSettings.facebookHandle = fallback.siteSettings.facebookHandle;
      mergedSettings.facebookUrl = fallback.siteSettings.facebookUrl;
    }
    if (!mergedSettings.instagramHandle) {
      mergedSettings.instagramHandle = fallback.siteSettings.instagramHandle;
      mergedSettings.instagramUrl = fallback.siteSettings.instagramUrl;
    }
    if (!mergedSettings.seoDefaultTitle || /prime\s*ways/i.test(mergedSettings.seoDefaultTitle)) {
      mergedSettings.seoDefaultTitle = fallback.siteSettings.seoDefaultTitle;
    }
    if (!mergedSettings.seoDefaultDescription || /prime\s*ways/i.test(mergedSettings.seoDefaultDescription)) {
      mergedSettings.seoDefaultDescription = fallback.siteSettings.seoDefaultDescription;
    }

    memoryCache = {
      siteSettings: mergedSettings,
      destinations: syncedDestinations,
      umrahPackages: Array.isArray(parsed.umrahPackages) ? parsed.umrahPackages : fallback.umrahPackages,
      hotels: Array.isArray(parsed.hotels) ? parsed.hotels : fallback.hotels,
      featuredPackages: Array.isArray(parsed.featuredPackages) ? parsed.featuredPackages : fallback.featuredPackages,
      blogPosts: syncedBlogs,
      testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : fallback.testimonials,
      customers: Array.isArray(parsed.customers) ? parsed.customers : [],
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
      analytics: parsed.analytics ? { ...fallback.analytics, ...parsed.analytics } : fallback.analytics,
    };

    if (rawLegacy) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryCache));
        window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      } catch {
        // Ignore storage write errors during migration
      }
    }

    return memoryCache;
  } catch {
    memoryCache = fallback;
    return memoryCache;
  }
}

function writeStore(next: LocalDatabaseState): LocalDatabaseState {
  memoryCache = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}

function sanitizeText(value: unknown, maxLen = 400): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

function buildWhatsappUrl(whatsappNumber: string, message: string): string {
  const digits = whatsappNumber.replace(/[^\d]/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export const localStore = {
  getBootstrapData() {
    const db = readStore();
    return {
      siteSettings: db.siteSettings,
      destinations: db.destinations,
      umrahPackages: db.umrahPackages,
      hotels: db.hotels,
      featuredPackages: db.featuredPackages,
      blogPosts: db.blogPosts,
      testimonials: db.testimonials.filter((t) => t.verifiedByAdmin),
    };
  },

  trackEvent(type: string, label: string, eventPath = '/') {
    const db = readStore();
    const cleanType = sanitizeText(type, 60) || 'event';
    const cleanLabel = sanitizeText(label, 120);
    const cleanPath = sanitizeText(eventPath, 120) || '/';

    const nextAnalytics: AnalyticsSummary = {
      ...db.analytics,
      totalEvents: db.analytics.totalEvents + 1,
      whatsappClicks: cleanType === 'whatsapp_click' ? db.analytics.whatsappClicks + 1 : db.analytics.whatsappClicks,
      pageViews: cleanType === 'page_view' ? db.analytics.pageViews + 1 : db.analytics.pageViews,
      recentEvents: [
        {
          type: cleanType,
          label: cleanLabel,
          path: cleanPath,
          timestamp: new Date().toISOString(),
        },
        ...(db.analytics.recentEvents || []).slice(0, 49),
      ],
    };
    writeStore({ ...db, analytics: nextAnalytics });
    forwardAnalyticsEvent(cleanType, cleanLabel, cleanPath);
  },

  submitEnquiry(input: {
    serviceType: ServiceType;
    customerName: string;
    customerEmail?: string;
    customerWhatsapp?: string;
    summary?: string;
    payload?: Record<string, unknown>;
    sourcePath?: string;
    honeypot?: string;
    submittedAfterMs?: number;
  }):
    | { ok: true; referenceCode: string; whatsappUrl: string; message: string; enquiry: EnquiryRecord }
    | { ok: false; error: string } {
    if (input.honeypot && input.honeypot.trim().length > 0) {
      return { ok: false, error: 'Automated submission blocked.' };
    }
    if (typeof input.submittedAfterMs === 'number' && input.submittedAfterMs < 600) {
      return { ok: false, error: 'Please verify your travel details before submitting.' };
    }

    const rateError = checkRateLimit();
    if (rateError) {
      return { ok: false, error: rateError };
    }

    const db = readStore();
    const customerName = sanitizeText(input.customerName, 120);
    const customerEmail = sanitizeText(input.customerEmail || '', 160).toLowerCase();
    const customerWhatsapp = sanitizeText(input.customerWhatsapp || '', 40);
    const summary = sanitizeText(input.summary || '', 280);

    if (customerName.length < 2 || (!customerWhatsapp && !customerEmail)) {
      return {
        ok: false,
        error: 'Please provide your full name along with a valid WhatsApp number or email address.',
      };
    }

    if (customerWhatsapp && !isValidPhone(customerWhatsapp)) {
      return {
        ok: false,
        error: 'Please enter a valid WhatsApp/phone number with country code (7–16 digits).',
      };
    }

    if (customerEmail && !EMAIL_REGEX.test(customerEmail)) {
      return { ok: false, error: 'Please provide a valid email address.' };
    }

    const nowIso = new Date().toISOString();
    const seq = 1045 + db.enquiries.length;
    const referenceCode = `DAV-2026-${seq}`;
    const enquiryId = `enq-${Date.now()}`;

    const customers = [...db.customers];
    let customer = customers.find(
      (c) =>
        (customerEmail && c.email.toLowerCase() === customerEmail) ||
        (customerWhatsapp && c.whatsapp === customerWhatsapp)
    );

    if (!customer) {
      customer = {
        id: `cust-${Date.now()}`,
        name: customerName,
        phone: customerWhatsapp,
        whatsapp: customerWhatsapp,
        email: customerEmail,
        nationality: sanitizeText(input.payload?.nationality || 'Not specified', 80),
        passportNumber: '',
        passportExpiry: '',
        travelHistory: [],
        followUpRecords: [],
        documents: [],
        notes: `Created automatically via ${input.serviceType} enquiry ${referenceCode}.`,
        createdAt: nowIso,
      };
      customers.unshift(customer);
    }

    const newEnquiry: EnquiryRecord = {
      id: enquiryId,
      referenceCode,
      serviceType: input.serviceType,
      customerId: customer.id,
      customerName,
      customerEmail,
      customerWhatsapp,
      summary: summary || `${input.serviceType.toUpperCase()} Travel Enquiry`,
      payload: input.payload || {},
      status: 'new',
      quotationAmount: null,
      quotationCurrency: sanitizeText(input.payload?.preferredCurrency || 'PKR', 10) || 'PKR',
      paidAmount: 0,
      bookingConfirmed: false,
      ticketReference: '',
      followUpDate: null,
      notes: [`Submitted via website ${input.serviceType} workflow.`],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const nextAnalytics: AnalyticsSummary = {
      ...db.analytics,
      totalEvents: db.analytics.totalEvents + 1,
      widgetSubmissions: db.analytics.widgetSubmissions + 1,
      recentEvents: [
        {
          type: 'enquiry_submitted',
          label: `${referenceCode} (${input.serviceType})`,
          path: sanitizeText(input.sourcePath || '/', 100),
          timestamp: nowIso,
        },
        ...(db.analytics.recentEvents || []).slice(0, 49),
      ],
    };

    writeStore({
      ...db,
      customers,
      enquiries: [newEnquiry, ...db.enquiries],
      analytics: nextAnalytics,
    });

    const serviceLabelMap: Record<string, string> = {
      flight: '\u2708\uFE0F Flight Reservation',
      visa: '\u{1F6C2} Visa Consultancy',
      umrah: '\u{1F54B} Umrah Package',
      hotel: '\u{1F3E8} Hotel Reservation',
      general: '\u{1F4AC} General Travel Enquiry',
    };
    const pageNameMap: Record<string, string> = {
      '/': 'Home Page',
      '/flight-booking': 'Flight Booking',
      '/flights': 'Flights',
      '/visa-services': 'Visa Consultancy',
      '/umrah-packages': 'Umrah Packages',
      '/hotel-booking': 'Hotel Reservations',
      '/destinations': 'Destinations Directory',
      '/contact': 'Contact Us',
      '/about': 'About Us',
      '/blog': 'Travel Blog',
    };
    const rawPath = (input.sourcePath || '/').split('?')[0];
    const sourcePageName =
      pageNameMap[rawPath] ||
      (rawPath.startsWith('/destinations/')
        ? `Destination Guide (${rawPath.replace('/destinations/', '')})`
        : rawPath);

    const serviceLabel = serviceLabelMap[input.serviceType] || input.serviceType.toUpperCase();
    const whatsappMessage = [
      `Assalam-o-Alaikum *${db.siteSettings.companyName}* \u{1F44B}`,
      `I would like to request a quotation for *${serviceLabel}*.`,
      '',
      `\u{1F4CC} *Reference:* ${referenceCode}`,
      `\u{1F464} *Name:* ${customerName}`,
      ...(input.whatsapp ? [`\u{1F4DE} *Phone:* ${input.whatsapp}`] : []),
      ...(input.email ? [`\u{1F4E7} *Email:* ${input.email}`] : []),
      `\u{1F310} *Source Page:* ${sourcePageName}`,
      `\u{1F4DD} *Details:* ${newEnquiry.summary}`,
      '',
      `Please share the best available options & fare details. Thank you!`,
    ].join('\n');
    const whatsappUrl = buildWhatsappUrl(db.siteSettings.whatsappNumber, whatsappMessage);

    return {
      ok: true,
      enquiry: newEnquiry,
      referenceCode,
      whatsappUrl,
      message: `Enquiry ${referenceCode} logged successfully. Continue directly on WhatsApp or await specialist follow-up.`,
    };
  },
};
