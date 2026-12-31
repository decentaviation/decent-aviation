import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { SiteDataProvider, useSiteData } from './context/SiteDataContext.tsx';
import { CurrencyProvider } from './context/CurrencyContext.tsx';
import { BookingWidgetProvider } from './features/booking/BookingWidgetContext.tsx';
import { SmoothScrollProvider, useSmoothScroll } from './components/SmoothScrollProvider.tsx';
import { Header } from './shared/layout/Header.tsx';
import { hasDarkHeroRoute } from './shared/layout/Navbar.tsx';
import { Footer } from './shared/layout/Footer.tsx';
import { CookieNotice } from './shared/layout/CookieNotice.tsx';
import { UniversalBookingWidget } from './features/booking/UniversalBookingWidget.tsx';

export type PageKey =
  | 'home'
  | 'flights'
  | 'flight-route'
  | 'visa-services'
  | 'umrah-packages'
  | 'hotel-booking'
  | 'destinations'
  | 'destination-detail'
  | 'blog'
  | 'about'
  | 'contact'
  | 'privacy-policy'
  | 'terms-and-conditions'
  | 'refund-policy'
  | 'cookie-policy'
  | 'not-found';

export interface AppProps {
  eagerPage?: {
    key: PageKey;
    element: React.ReactNode;
  };
}

const LazyHomePage = lazy(() =>
  import('./pages/HomePage.tsx').then((m) => ({ default: m.HomePage }))
);
const LazyFlightsPage = lazy(() =>
  import('./pages/FlightsPage.tsx').then((m) => ({ default: m.FlightsPage }))
);
const LazyFlightRoutePage = lazy(() =>
  import('./pages/FlightRoutePage.tsx').then((m) => ({ default: m.FlightRoutePage }))
);
const LazyVisaServicesPage = lazy(() =>
  import('./pages/VisaServicesPage.tsx').then((m) => ({ default: m.VisaServicesPage }))
);
const LazyUmrahPackagesPage = lazy(() =>
  import('./pages/UmrahPackagesPage.tsx').then((m) => ({ default: m.UmrahPackagesPage }))
);
const LazyHotelBookingPage = lazy(() =>
  import('./pages/HotelBookingPage.tsx').then((m) => ({ default: m.HotelBookingPage }))
);
const LazyDestinationsDirectoryPage = lazy(() =>
  import('./pages/DestinationsDirectoryPage.tsx').then((m) => ({
    default: m.DestinationsDirectoryPage,
  }))
);
const LazyDestinationDetailPage = lazy(() =>
  import('./pages/DestinationDetailPage.tsx').then((m) => ({
    default: m.DestinationDetailPage,
  }))
);
const LazyBlogPage = lazy(() =>
  import('./pages/BlogPage.tsx').then((m) => ({ default: m.BlogPage }))
);
const LazyAboutPage = lazy(() =>
  import('./pages/AboutPage.tsx').then((m) => ({ default: m.AboutPage }))
);
const LazyContactPage = lazy(() =>
  import('./pages/ContactPage.tsx').then((m) => ({ default: m.ContactPage }))
);
const LazyLegalPage = lazy(() =>
  import('./pages/LegalPage.tsx').then((m) => ({ default: m.LegalPage }))
);
const LazyNotFoundPage = lazy(() =>
  import('./pages/NotFoundPage.tsx').then((m) => ({ default: m.NotFoundPage }))
);

function RouteFallback() {
  return <div className="min-h-[65vh] bg-[#F6F4EF]" aria-busy="true" aria-live="polite" />;
}

function RouteEffects() {
  const { pathname } = useLocation();
  const { trackEvent } = useSiteData();
  const { scrollToTopImmediate } = useSmoothScroll();

  useEffect(() => {
    scrollToTopImmediate();
    trackEvent('page_view', pathname, pathname);
  }, [pathname, trackEvent, scrollToTopImmediate]);

  return null;
}

function AppShell({ eagerPage }: AppProps) {
  const { pathname } = useLocation();
  const isDarkHero = hasDarkHeroRoute(pathname);

  const pick = (key: PageKey, fallback: React.ReactNode) =>
    eagerPage?.key === key ? eagerPage.element : fallback;

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4EF] text-[#162332]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-lg focus:bg-[#1E3246] focus:text-white focus:text-xs focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>
      <RouteEffects />
      <Header />
      <main
        id="main-content"
        tabIndex={-1}
        className={`flex-1 focus:outline-none ${
          isDarkHero ? '' : 'pt-[70px] sm:pt-[76px] md:pt-[108px]'
        }`}
      >
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={pick('home', <LazyHomePage />)} />
            <Route path="/index.html" element={pick('home', <LazyHomePage />)} />
            <Route path="/flights" element={pick('flights', <LazyFlightsPage />)} />
            <Route
              path="/flights/:routeSlug"
              element={pick('flight-route', <LazyFlightRoutePage />)}
            />
            <Route path="/flight-booking" element={pick('flights', <LazyFlightsPage />)} />
            <Route
              path="/visa-services"
              element={pick('visa-services', <LazyVisaServicesPage />)}
            />
            <Route
              path="/umrah-packages"
              element={pick('umrah-packages', <LazyUmrahPackagesPage />)}
            />
            <Route
              path="/hotel-booking"
              element={pick('hotel-booking', <LazyHotelBookingPage />)}
            />
            <Route
              path="/destinations"
              element={pick('destinations', <LazyDestinationsDirectoryPage />)}
            />
            <Route
              path="/destinations/:slug"
              element={pick('destination-detail', <LazyDestinationDetailPage />)}
            />
            <Route path="/about" element={pick('about', <LazyAboutPage />)} />
            <Route path="/contact" element={pick('contact', <LazyContactPage />)} />
            <Route path="/blog" element={pick('blog', <LazyBlogPage />)} />
            <Route path="/blog/:slug" element={pick('blog', <LazyBlogPage />)} />
            <Route
              path="/privacy-policy"
              element={pick('privacy-policy', <LazyLegalPage type="privacy" />)}
            />
            <Route
              path="/terms-and-conditions"
              element={pick('terms-and-conditions', <LazyLegalPage type="terms" />)}
            />
            <Route
              path="/refund-policy"
              element={pick('refund-policy', <LazyLegalPage type="refund" />)}
            />
            <Route
              path="/cookie-policy"
              element={pick('cookie-policy', <LazyLegalPage type="cookie" />)}
            />
            <Route path="*" element={pick('not-found', <LazyNotFoundPage />)} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <UniversalBookingWidget mode="floating" />
      <CookieNotice />
    </div>
  );
}

export default function App({ eagerPage }: AppProps = {}) {
  return (
    <BrowserRouter>
      <SiteDataProvider>
        <CurrencyProvider>
          <BookingWidgetProvider>
            <SmoothScrollProvider>
              <AppShell eagerPage={eagerPage} />
            </SmoothScrollProvider>
          </BookingWidgetProvider>
        </CurrencyProvider>
      </SiteDataProvider>
    </BrowserRouter>
  );
}
