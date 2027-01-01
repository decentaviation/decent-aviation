import { useEffect } from 'react';
import { useSiteData } from '../../context/SiteDataContext.tsx';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface HowToStepItem {
  name: string;
  text: string;
}

export interface ServiceSchemaInput {
  name: string;
  serviceType: string;
  description: string;
  areaServed?: string;
  offers?: string[];
}

export interface DestinationSchemaInput {
  name: string;
  description: string;
  capital?: string;
  officialPortalUrl?: string;
  dateModified?: string;
  touristType?: string[];
  attractions?: string[];
}

export interface ItemListEntry {
  name: string;
  path: string;
  description?: string;
}

export function normalizeSeoDescription(raw: string, fallbackTail?: string): string {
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

interface SeoHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  keywords?: string[];
  noindex?: boolean;
  robots?: string;
  ogImage?: string;
  ogType?: 'website' | 'article';
  dateModified?: string;
  breadcrumbs?: BreadcrumbItem[];
  faqs?: FaqItem[];
  howTo?: {
    name: string;
    description: string;
    steps: HowToStepItem[];
  };
  serviceSchema?: ServiceSchemaInput;
  destinationSchema?: DestinationSchemaInput;
  itemList?: {
    name: string;
    items: ItemListEntry[];
  };
  includeWebsiteSearch?: boolean;
  articleSchema?: {
    headline: string;
    description?: string;
    author: string;
    datePublished: string;
    dateModified: string;
  };
}

export function SeoHead({
  title,
  description,
  canonicalPath,
  keywords,
  noindex = false,
  robots,
  ogImage = '/og-cover.jpg',
  ogType,
  dateModified,
  breadcrumbs,
  faqs,
  howTo,
  serviceSchema,
  destinationSchema,
  itemList,
  includeWebsiteSearch = false,
  articleSchema,
}: SeoHeadProps) {
  const { siteSettings } = useSiteData();

  useEffect(() => {
    document.title = title;

    const updateMeta = (selector: string, attr: string, value: string) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        if (selector.includes('property=')) {
          const propMatch = selector.match(/property="([^"]+)"/);
          if (propMatch) el.setAttribute('property', propMatch[1]);
        } else {
          const nameMatch = selector.match(/name="([^"]+)"/);
          if (nameMatch) el.setAttribute('name', nameMatch[1]);
        }
        document.head.appendChild(el);
      }
      el.setAttribute(attr, value);
    };

    const removeMeta = (selector: string) => {
      const el = document.querySelector(selector);
      if (el) el.remove();
    };

    const configuredSiteUrl =
      (import.meta.env.VITE_SITE_URL as string | undefined) || 'https://decentaviation.com';
    const normalizeOrigin = (raw: string): string => {
      try {
        const u = new URL(raw.startsWith('http') ? raw : `https://${raw}`);
        return `https://${u.hostname.replace(/^www\./i, '').toLowerCase()}`;
      } catch {
        return 'https://decentaviation.com';
      }
    };

    const currentHost = window.location.hostname.toLowerCase();
    const isPreviewHost =
      currentHost.startsWith('ais-dev-') ||
      currentHost.startsWith('ais-pre-') ||
      currentHost.endsWith('.run.app') ||
      currentHost.endsWith('.vercel.app') ||
      currentHost.endsWith('.netlify.app') ||
      currentHost.endsWith('.workers.dev') ||
      currentHost === 'localhost' ||
      currentHost === '127.0.0.1';

    const origin = normalizeOrigin(configuredSiteUrl);
    const resolvedPath = canonicalPath || window.location.pathname;
    const canonicalUrl = `${origin}${resolvedPath === '/' ? '/' : resolvedPath}`;
    const resolvedOgImage = ogImage.startsWith('http') ? ogImage : `${origin}${ogImage}`;
    const allowPreviewIndexing = import.meta.env.VITE_ALLOW_INDEXING === 'true';
    const resolvedRobots =
      noindex || (isPreviewHost && !allowPreviewIndexing)
        ? 'noindex, nofollow'
        : robots || 'index, follow, max-image-preview:large';
    const resolvedOgType = ogType || (articleSchema ? 'article' : 'website');

    updateMeta('meta[name="description"]', 'content', description);
    updateMeta('meta[name="robots"]', 'content', resolvedRobots);
    const gscToken = (import.meta.env.VITE_GSC_VERIFICATION as string | undefined)?.trim();
    if (gscToken) {
      updateMeta('meta[name="google-site-verification"]', 'content', gscToken);
    }
    const bingToken = (import.meta.env.VITE_BING_VERIFICATION as string | undefined)?.trim();
    if (bingToken) {
      updateMeta('meta[name="msvalidate.01"]', 'content', bingToken);
    }
    if (keywords && keywords.length > 0) {
      updateMeta('meta[name="keywords"]', 'content', keywords.join(', '));
    } else {
      removeMeta('meta[name="keywords"]');
    }

    updateMeta('meta[property="og:site_name"]', 'content', siteSettings.companyName || 'Decent Aviation');
    updateMeta('meta[property="og:type"]', 'content', resolvedOgType);
    updateMeta('meta[property="og:url"]', 'content', canonicalUrl);
    updateMeta('meta[property="og:title"]', 'content', title);
    updateMeta('meta[property="og:description"]', 'content', description);
    updateMeta('meta[property="og:image"]', 'content', resolvedOgImage);

    updateMeta('meta[name="twitter:card"]', 'content', 'summary_large_image');
    updateMeta('meta[name="twitter:title"]', 'content', title);
    updateMeta('meta[name="twitter:description"]', 'content', description);
    updateMeta('meta[name="twitter:image"]', 'content', resolvedOgImage);

    let linkCanonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!linkCanonical) {
      linkCanonical = document.createElement('link');
      linkCanonical.rel = 'canonical';
      document.head.appendChild(linkCanonical);
    }
    linkCanonical.href = canonicalUrl;

    // Structured data graph (SEO + AEO + GEO/AIO)
    const orgId = `${origin}/#organization`;
    const schemas: Record<string, unknown>[] = [
      {
        '@context': 'https://schema.org',
        '@type': 'TravelAgency',
        '@id': orgId,
        name: siteSettings.companyName || 'Decent Aviation',
        url: origin,
        image: `${origin}/og-cover.jpg`,
        logo: `${origin}/icon-192.png`,
        description:
          'International aviation and travel advisory specializing in global flight bookings, visa consultancy across 45+ destinations, Umrah packages, and hotel reservations.',
        telephone: siteSettings.phone,
        email: siteSettings.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: siteSettings.officeAddress,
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
          siteSettings.officeAddress
        )}`,
        sameAs: [
          siteSettings.facebookUrl || 'https://www.facebook.com/DecentAviation',
          siteSettings.instagramUrl || 'https://www.instagram.com/decent_aviation/',
          'https://www.google.com/search?sca_esv=181bd26031b750bc&sxsrf=AKL5yDjPiR7nlSDwfuCYOa4MBFLKBqEVeg%3A1796896592491&q=Decent%20Aviation&stick=H4sIAAAAAAAAAONgU1IxqDC2SElLSjMwt0hMSTYyTDa1MqhINEyxTLM0tDBLSU0yTDFdxMrvkpqcmlei4FiWmViSmZ8HAMdmwaw6AAAA&mat=CQWmwyqMN0h4&ved=2ahUKEwi3pd-4yciYAxUOzwIHHQNOFfoQrMcEegQIHxAC',
        ],
        openingHours: 'Mo-Sa 09:00-20:00',
        priceRange: '$$',
        areaServed: ['Islamabad', 'Rawalpindi', 'Pakistan', 'Worldwide'],
        knowsAbout: [
          'International Flight Bookings',
          'Multi-City & Open-Jaw Airfare',
          'Global Visa Consultancy',
          'Schengen Visa Documentation',
          'Umrah Pilgrimage Packages',
          'International Hotel Reservations',
        ],
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: siteSettings.phone,
          email: siteSettings.email,
          contactType: 'customer service',
          availableLanguage: ['English', 'Urdu', 'Arabic'],
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: title,
        description,
        url: canonicalUrl,
        ...(dateModified ? { dateModified } : {}),
        isPartOf: { '@id': `${origin}/#website` },
        speakable: {
          '@type': 'SpeakableSpecification',
          cssSelector: ['[data-speakable="true"]', 'h1'],
        },
      },
    ];

    if (includeWebsiteSearch) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        name: siteSettings.companyName || 'Decent Aviation',
        url: origin,
        publisher: { '@id': orgId },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${origin}/destinations?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      });
    }

    if (breadcrumbs && breadcrumbs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((b, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: b.name,
          item: `${origin}${b.path}`,
        })),
      });
    }

    if (faqs && faqs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      });
    }

    if (howTo && howTo.steps.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: howTo.name,
        description: howTo.description,
        step: howTo.steps.map((s, idx) => ({
          '@type': 'HowToStep',
          position: idx + 1,
          name: s.name,
          text: s.text,
        })),
      });
    }

    if (serviceSchema) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: serviceSchema.name,
        serviceType: serviceSchema.serviceType,
        description: serviceSchema.description,
        provider: { '@id': orgId },
        areaServed: serviceSchema.areaServed || 'Worldwide',
        url: canonicalUrl,
        ...(serviceSchema.offers && serviceSchema.offers.length > 0
          ? {
              hasOfferCatalog: {
                '@type': 'OfferCatalog',
                name: `${serviceSchema.name} Options`,
                itemListElement: serviceSchema.offers.map((offerName) => ({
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

    if (destinationSchema) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'TouristDestination',
        name: destinationSchema.name,
        description: destinationSchema.description,
        url: canonicalUrl,
        ...(destinationSchema.officialPortalUrl ? { sameAs: destinationSchema.officialPortalUrl } : {}),
        touristType: destinationSchema.touristType || ['International Leisure', 'Family Travel', 'Business Travel'],
        ...(destinationSchema.attractions && destinationSchema.attractions.length > 0
          ? {
              includesAttraction: destinationSchema.attractions.map((attr) => ({
                '@type': 'TouristAttraction',
                name: attr,
              })),
            }
          : {}),
      });
    }

    if (itemList && itemList.items.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: itemList.name,
        numberOfItems: itemList.items.length,
        itemListElement: itemList.items.slice(0, 50).map((entry, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: entry.name,
          url: `${origin}${entry.path}`,
          ...(entry.description ? { description: entry.description } : {}),
        })),
      });
    }

    if (articleSchema) {
      const isNamedAuthor = articleSchema.author.includes(',');
      const authorName = isNamedAuthor
        ? articleSchema.author.split(',')[0].trim()
        : articleSchema.author;
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        inLanguage: 'en',
        headline: articleSchema.headline,
        description: articleSchema.description || description,
        image: resolvedOgImage,
        mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
        author: {
          '@type': isNamedAuthor ? 'Person' : 'Organization',
          name: authorName,
          ...(isNamedAuthor ? { jobTitle: articleSchema.author.split(',')[1]?.trim() } : {}),
        },
        publisher: { '@id': orgId },
        datePublished: articleSchema.datePublished,
        dateModified: articleSchema.dateModified,
      });
    }

    let scriptTag = document.getElementById('pwt-structured-data') as HTMLScriptElement | null;
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = 'pwt-structured-data';
      scriptTag.type = 'application/ld+json';
      document.head.appendChild(scriptTag);
    }
    scriptTag.textContent = JSON.stringify(schemas);
  }, [
    title,
    description,
    canonicalPath,
    keywords,
    noindex,
    robots,
    ogImage,
    ogType,
    dateModified,
    breadcrumbs,
    faqs,
    howTo,
    serviceSchema,
    destinationSchema,
    itemList,
    includeWebsiteSearch,
    articleSchema,
    siteSettings,
  ]);

  return null;
}
