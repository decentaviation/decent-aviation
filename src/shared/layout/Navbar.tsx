import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  FileCheck2,
  Info,
  Menu,
  MessageCircle,
  Plane,
  Search,
  X,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext.tsx';
import { useBookingWidget } from '../../features/booking/BookingWidgetContext.tsx';
import { BrandLogo } from './BrandLogo.tsx';
import { CurrencySwitcher } from '../../components/CurrencySwitcher.tsx';
import { prefetchRoute } from '../../shared/lib/routePrefetch.ts';

type NavbarDropdownId = 'services' | 'destinations' | 'currency' | null;

const DARK_HERO_ROUTES = new Set([
  '/',
  '/flights',
  '/flight-booking',
  '/visa-services',
  '/umrah-packages',
  '/hotel-booking',
  '/destinations',
  '/about',
  '/contact',
  '/blog',
]);

export function hasDarkHeroRoute(pathname: string): boolean {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return DARK_HERO_ROUTES.has(normalized) || normalized.startsWith('/flights/');
}

const SERVICE_MENU_ITEMS = [
  {
    to: '/flight-booking',
    title: 'Flights & Airfares',
    description: 'One-way, return, multi-city & cabin upgrades',
    icon: Plane,
  },
  {
    to: '/visa-services',
    title: 'Visa Consultancy',
    description: 'Tourist, business, family & student files',
    icon: FileCheck2,
  },
  {
    to: '/umrah-packages',
    title: 'Umrah Packages',
    description: 'Economy to luxury Haramain itineraries',
    icon: Compass,
  },
  {
    to: '/hotel-booking',
    title: 'Hotel Reservations',
    description: 'Verified 3-star to flagship luxury stays',
    icon: Building2,
  },
] as const;

interface NavbarProps {
  embedded?: boolean;
  isScrolledOverride?: boolean;
}

export function Navbar({ embedded = false, isScrolledOverride }: NavbarProps = {}) {
  const { pathname } = useLocation();
  const { siteSettings, destinations, getWhatsappLink, trackEvent } = useSiteData();
  const { openWidget } = useBookingWidget();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<NavbarDropdownId>(null);
  const [destSearch, setDestSearch] = useState('');
  const [internalScrolled, setInternalScrolled] = useState(() =>
    typeof window !== 'undefined' ? window.scrollY > 24 : false
  );

  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof isScrolledOverride === 'boolean') return;
    const syncScroll = () => {
      const next = window.scrollY > 24;
      setInternalScrolled((prev) => (prev === next ? prev : next));
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    return () => window.removeEventListener('scroll', syncScroll);
  }, [isScrolledOverride, pathname]);

  const isScrolled = typeof isScrolledOverride === 'boolean' ? isScrolledOverride : internalScrolled;
  const isOverDarkHero = hasDarkHeroRoute(pathname) && !isScrolled;
  const closeTimerRef = useRef<number | null>(null);
  const destSearchRef = useRef<HTMLInputElement>(null);

  const cancelScheduledClose = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    cancelScheduledClose();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenDropdown(null);
      setDestSearch('');
      closeTimerRef.current = null;
    }, 140);
  }, [cancelScheduledClose]);

  const openMenu = useCallback(
    (menu: Exclude<NavbarDropdownId, null>) => {
      cancelScheduledClose();
      if (menu !== 'destinations') {
        setDestSearch('');
      }
      setOpenDropdown(menu);
    },
    [cancelScheduledClose]
  );

  const closeAllDropdowns = useCallback(() => {
    cancelScheduledClose();
    setOpenDropdown(null);
    setDestSearch('');
  }, [cancelScheduledClose]);

  useEffect(() => {
    return () => cancelScheduledClose();
  }, [cancelScheduledClose]);

  // Close any open dropdown on outside click/touch
  useEffect(() => {
    if (!openDropdown) return;
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        closeAllDropdowns();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [closeAllDropdowns, openDropdown]);

  useEffect(() => {
    setMobileOpen(false);
    closeAllDropdowns();
  }, [closeAllDropdowns, pathname]);

  useEffect(() => {
    if (!mobileOpen && !openDropdown) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        closeAllDropdowns();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeAllDropdowns, mobileOpen, openDropdown]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const regionGroups = useMemo(() => {
    const asiaAll = destinations.filter((d) => d.region === 'asian');
    const englishAll = destinations.filter((d) => d.region === 'english');
    const schengenAll = destinations.filter((d) => d.region === 'schengen');
    const menaAll = destinations.filter((d) => d.region === 'middle_east_other');
    return [
      { id: 'asian', title: 'Asia', total: asiaAll.length, links: asiaAll.slice(0, 8) },
      { id: 'english', title: 'English-Speaking', total: englishAll.length, links: englishAll },
      { id: 'schengen', title: 'Schengen Europe', total: schengenAll.length, links: schengenAll.slice(0, 8) },
      { id: 'middle_east_other', title: 'Middle East & Africa', total: menaAll.length, links: menaAll },
    ];
  }, [destinations]);

  const matchedDestinations = useMemo(() => {
    const q = destSearch.trim().toLowerCase();
    if (!q) return [];
    return destinations
      .filter((d) => {
        const codes = d.flightInfo.arrivalAirports.map((a) => a.code).join(' ');
        return `${d.name} ${d.capital} ${codes} ${d.slug}`.toLowerCase().includes(q);
      })
      .slice(0, 12);
  }, [destSearch, destinations]);

  const isActive = (path: string) =>
    path === '/' ? pathname === '/' : pathname.startsWith(path);

  const isServiceActive =
    isActive('/flight-booking') ||
    isActive('/visa-services') ||
    isActive('/umrah-packages') ||
    isActive('/hotel-booking');

  const outerClass = embedded
    ? `pointer-events-none px-2.5 sm:px-5 transition-[padding] duration-300 ease-out ${
        isScrolled ? 'pt-2 sm:pt-2.5' : 'pt-2.5 sm:pt-2.5'
      }`
    : `fixed top-0 inset-x-0 z-40 pointer-events-none px-2.5 sm:px-5 transition-[padding] duration-300 ease-out ${
        isScrolled ? 'pt-2 sm:pt-2.5' : 'pt-2.5 sm:pt-3.5'
      }`;

  const innerMarkup = (
    <div ref={headerRef} className={outerClass}>
      <div
        className={`pointer-events-auto relative max-w-7xl mx-auto px-3 sm:px-5 h-[56px] sm:h-[62px] rounded-2xl flex items-center justify-between gap-2 sm:gap-4 lg:gap-8 border backdrop-blur-2xl backdrop-saturate-[1.55] transition-all duration-300 ease-out ${
          isOverDarkHero
            ? 'bg-[#142230]/78 border-[#DEC17E]/28 shadow-[0_18px_46px_-14px_rgba(4,10,18,0.72),inset_0_1px_0_rgba(244,229,190,0.18)]'
            : 'bg-[#121F2C]/92 border-[#DEC17E]/34 shadow-[0_20px_50px_-14px_rgba(7,14,22,0.58),inset_0_1px_0_rgba(244,229,190,0.22)]'
        }`}
      >
        {/* Clipped Brushed Champagne-Gold Bottom Rim matching Brand Sheet */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden"
        >
          <span className="absolute inset-x-0 bottom-0 h-[1.5px] dav-gold-rule" />
        </span>

        {/* Zone 1: Luxury Classic Emblem + DECENT AVIATION Lockup */}
        <Link
          to="/"
          aria-label={`${siteSettings.companyName} Home`}
          className="relative z-10 whitespace-nowrap shrink-0 flex items-center rounded-lg min-w-0 focus-visible:outline-[#DEC17E]"
        >
          <BrandLogo size="sm" />
        </Link>

        {/* Zone 2: Single-Line Navigation Links with Champagne-Gold Separators */}
        <nav
          className="relative z-10 hidden lg:flex items-center gap-4 xl:gap-5 text-[13px] font-medium tracking-[0.04em]"
          aria-label="Main Navigation"
        >
          <Link
            to="/"
            className={`whitespace-nowrap shrink-0 py-1.5 transition-colors ${
              isActive('/')
                ? 'text-[#EED79C] font-semibold'
                : 'text-[#DCE3EA] hover:text-[#F4E5BE]'
            }`}
          >
            Home
          </Link>

          <span aria-hidden="true" className="text-[#DEC17E]/60 text-[10px] select-none">
            •
          </span>

          {/* Services Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => openMenu('services')}
            onMouseLeave={scheduleClose}
          >
            <button
              type="button"
              onClick={() =>
                openDropdown === 'services' ? closeAllDropdowns() : openMenu('services')
              }
              className={`flex items-center gap-1 whitespace-nowrap shrink-0 py-1.5 transition-colors ${
                isServiceActive || openDropdown === 'services'
                  ? 'text-[#EED79C] font-semibold'
                  : 'text-[#DCE3EA] hover:text-[#F4E5BE]'
              }`}
              aria-haspopup="menu"
              aria-expanded={openDropdown === 'services'}
            >
              <span>Services</span>
              <ChevronDown
                aria-hidden="true"
                className={`w-3.5 h-3.5 transition-transform duration-200 ease-out ${
                  openDropdown === 'services'
                    ? 'rotate-180 text-[#EED79C]'
                    : 'text-[#DEC17E]/65'
                }`}
              />
            </button>

            {openDropdown === 'services' && (
              <div
                role="menu"
                aria-label="Travel Services"
                className="absolute left-0 top-full pt-3 w-[316px] z-50"
              >
                <div className="bg-white/95 backdrop-blur-2xl backdrop-saturate-150 border border-slate-200/85 ring-1 ring-white/80 rounded-2xl shadow-[0_24px_56px_-16px_rgba(14,25,36,0.26),0_4px_14px_-4px_rgba(14,25,36,0.08)] overflow-hidden dav-dropdown-down">
                  <div className="px-4 py-2.5 bg-[#FAFBFD] border-b border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500">
                      Travel Desk Services
                    </span>
                    <span className="text-[10px] font-mono tabular-nums text-slate-400">
                      04 desks
                    </span>
                  </div>

                  <div className="p-1.5 space-y-0.5">
                    {SERVICE_MENU_ITEMS.map((item) => {
                      const Icon = item.icon;
                      const active = isActive(item.to);
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          role="menuitem"
                          onMouseEnter={() => prefetchRoute(item.to)}
                          onFocus={() => prefetchRoute(item.to)}
                          onClick={closeAllDropdowns}
                          className={`group flex items-start gap-3 px-3 py-2.5 rounded-xl transition-colors ${
                            active
                              ? 'bg-[#162636]/[0.06] text-[#162636]'
                              : 'hover:bg-[#F3F6FA] text-[#162332]'
                          }`}
                        >
                          <span
                            className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                              active
                                ? 'bg-[#162636] text-[#DEC17E]'
                                : 'bg-[#F4F7FB] text-[#162636] group-hover:bg-white group-hover:text-[#8F6D25]'
                            }`}
                          >
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2">
                              <span className="text-[13px] font-semibold text-[#162636] truncate">
                                {item.title}
                              </span>
                              <ArrowRight
                                aria-hidden="true"
                                className={`w-3.5 h-3.5 shrink-0 transition-all ${
                                  active
                                    ? 'text-[#B68F3E] opacity-100'
                                    : 'text-slate-400 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-[#8F6D25]'
                                }`}
                              />
                            </span>
                            <span className="block text-[11px] text-slate-500 leading-snug mt-0.5 truncate">
                              {item.description}
                            </span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>

                  <div className="p-1.5 border-t border-slate-100 bg-[#FAFBFD]/70">
                    <Link
                      to="/about"
                      role="menuitem"
                      onMouseEnter={() => prefetchRoute('/about')}
                      onFocus={() => prefetchRoute('/about')}
                      onClick={closeAllDropdowns}
                      className={`group flex items-center justify-between gap-2 px-3 py-2 rounded-xl transition-colors ${
                        isActive('/about')
                          ? 'bg-[#162636]/[0.06] text-[#162636]'
                          : 'hover:bg-white text-slate-600 hover:text-[#162636]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Info className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#8F6D25] shrink-0" />
                        <span className="text-xs font-semibold truncate">About Our Agency</span>
                      </span>
                      <span className="text-[11px] text-slate-400 group-hover:text-[#162636] shrink-0">
                        Standards →
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          <span aria-hidden="true" className="text-[#DEC17E]/60 text-[10px] select-none">
            •
          </span>

          {/* Destinations Mega Dropdown */}
          <div
            className="static"
            onMouseEnter={() => {
              openMenu('destinations');
              prefetchRoute('/destinations');
              prefetchRoute('/destination-detail');
            }}
            onMouseLeave={scheduleClose}
          >
            <div className="flex items-center gap-0.5">
              <Link
                to="/destinations"
                onFocus={() => prefetchRoute('/destinations')}
                onClick={closeAllDropdowns}
                className={`whitespace-nowrap shrink-0 py-1.5 transition-colors ${
                  isActive('/destinations') || openDropdown === 'destinations'
                    ? 'text-[#EED79C] font-semibold'
                    : 'text-[#DCE3EA] hover:text-[#F4E5BE]'
                }`}
              >
                Destinations
              </Link>
              <button
                type="button"
                aria-label="Toggle destinations menu"
                aria-haspopup="menu"
                aria-expanded={openDropdown === 'destinations'}
                onClick={() =>
                  openDropdown === 'destinations'
                    ? closeAllDropdowns()
                    : openMenu('destinations')
                }
                className="p-1 rounded-md text-[#DEC17E]/65 hover:text-[#F4E5BE] transition-colors"
              >
                <ChevronDown
                  aria-hidden="true"
                  className={`w-3.5 h-3.5 transition-transform duration-200 ease-out ${
                    openDropdown === 'destinations'
                      ? 'rotate-180 text-[#EED79C]'
                      : 'text-[#DEC17E]/65'
                  }`}
                />
              </button>
            </div>

            {openDropdown === 'destinations' && (
              <div
                role="menu"
                aria-label="Global Destinations"
                className="absolute left-1/2 -translate-x-1/2 top-full pt-2.5 w-[min(760px,calc(100vw-2rem))] z-50"
              >
                <div className="bg-white/95 backdrop-blur-2xl backdrop-saturate-150 border border-slate-200/85 ring-1 ring-white/80 rounded-2xl shadow-[0_24px_56px_-16px_rgba(14,25,36,0.28),0_4px_14px_-4px_rgba(14,25,36,0.08)] overflow-hidden dav-dropdown-down">
                  {/* Quick Filter Header */}
                  <div className="px-4 py-3 bg-[#FAFBFD] border-b border-slate-100 flex items-center justify-between gap-4">
                    <div className="relative flex-1 max-w-sm">
                      <Search
                        aria-hidden="true"
                        className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      />
                      <input
                        ref={destSearchRef}
                        type="text"
                        value={destSearch}
                        onChange={(e) => setDestSearch(e.target.value)}
                        placeholder={`Search ${destinations.length} countries, capitals or IATA...`}
                        aria-label="Filter destination guides"
                        autoComplete="off"
                        className="w-full h-8.5 pl-8.5 pr-8 text-xs bg-white border border-slate-200 rounded-lg text-[#162332] placeholder:text-slate-400 focus:outline-none focus:border-[#8F6D25] focus:ring-2 focus:ring-[#DFC17B]/25 transition-colors"
                      />
                      {destSearch && (
                        <button
                          type="button"
                          onClick={() => {
                            setDestSearch('');
                            destSearchRef.current?.focus();
                          }}
                          aria-label="Clear destination filter"
                          className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-[#162636] hover:bg-slate-100"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-500 whitespace-nowrap shrink-0">
                      {destSearch.trim()
                        ? `${matchedDestinations.length} matching`
                        : `${destinations.length} country dossiers · Flights & Visas`}
                    </span>
                  </div>

                  {/* Body: Filtered Grid or 4-Column Regional Directory */}
                  <div className="p-4">
                    {destSearch.trim() ? (
                      matchedDestinations.length > 0 ? (
                        <div className="grid grid-cols-3 gap-1.5">
                          {matchedDestinations.map((d) => {
                            const active = pathname === d.urlPath;
                            const code = d.flightInfo.arrivalAirports[0]?.code;
                            return (
                              <Link
                                key={d.slug}
                                to={d.urlPath}
                                role="menuitem"
                                onClick={closeAllDropdowns}
                                className={`group flex items-center justify-between gap-2 px-3 py-2 rounded-xl transition-colors ${
                                  active
                                    ? 'bg-[#162636]/[0.07] text-[#162636]'
                                    : 'hover:bg-[#F3F6FA] text-[#162332]'
                                }`}
                              >
                                <span className="min-w-0">
                                  <span className="block text-xs font-semibold text-[#162636] truncate">
                                    {d.name}
                                  </span>
                                  <span className="block text-[11px] text-slate-500 truncate">
                                    {d.capital}
                                  </span>
                                </span>
                                {code && (
                                  <span className="font-mono text-[11px] font-semibold text-slate-400 group-hover:text-[#8F6D25] shrink-0">
                                    {code}
                                  </span>
                                )}
                              </Link>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="py-8 text-center space-y-2">
                          <p className="text-xs text-slate-500">
                            No destination guide matches “
                            <span className="font-semibold text-[#162636]">{destSearch}</span>”.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setDestSearch('');
                              destSearchRef.current?.focus();
                            }}
                            className="text-xs font-semibold text-[#8F6D25] hover:text-[#162636]"
                          >
                            Reset search
                          </button>
                        </div>
                      )
                    ) : (
                      <div className="grid grid-cols-4 gap-4">
                        {regionGroups.map((group) => (
                          <div key={group.id} className="min-w-0">
                            <div className="px-2 pb-1.5 mb-1.5 border-b border-slate-100 flex items-center justify-between gap-2">
                              <span className="text-[11px] font-semibold text-[#162636] truncate">
                                {group.title}
                              </span>
                              <span className="font-mono text-[10px] tabular-nums text-slate-400 shrink-0">
                                {group.total}
                              </span>
                            </div>
                            <ul className="space-y-0.5">
                              {group.links.map((d) => {
                                const active = pathname === d.urlPath;
                                const code = d.flightInfo.arrivalAirports[0]?.code;
                                return (
                                  <li key={d.slug}>
                                    <Link
                                      to={d.urlPath}
                                      role="menuitem"
                                      onClick={closeAllDropdowns}
                                      className={`group flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs transition-colors ${
                                        active
                                          ? 'bg-[#162636]/[0.07] text-[#162636] font-semibold'
                                          : 'text-slate-600 hover:bg-[#F3F6FA] hover:text-[#162636]'
                                      }`}
                                    >
                                      <span className="truncate">{d.name}</span>
                                      {code && (
                                        <span className="font-mono text-[10px] text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                                          {code}
                                        </span>
                                      )}
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Footer Strip */}
                  <div className="px-4 py-2.5 bg-[#FAFBFD] border-t border-slate-100 flex items-center justify-between gap-4">
                    <span className="text-[11px] text-slate-500">
                      Visa checklists, flight corridors &amp; airport codes for every guide
                    </span>
                    <Link
                      to="/destinations"
                      onClick={closeAllDropdowns}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#162636] hover:text-[#8F6D25] whitespace-nowrap shrink-0 transition-colors"
                    >
                      <span>Explore All {destinations.length} Destinations</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          <span aria-hidden="true" className="text-[#DEC17E]/60 text-[10px] select-none">
            •
          </span>

          <Link
            to="/blog"
            onMouseEnter={() => prefetchRoute('/blog')}
            onFocus={() => prefetchRoute('/blog')}
            className={`whitespace-nowrap shrink-0 py-1.5 transition-colors ${
              isActive('/blog')
                ? 'text-[#EED79C] font-semibold'
                : 'text-[#DCE3EA] hover:text-[#F4E5BE]'
            }`}
          >
            Blog
          </Link>

          <span aria-hidden="true" className="text-[#DEC17E]/60 text-[10px] select-none">
            •
          </span>

          <Link
            to="/contact"
            onMouseEnter={() => prefetchRoute('/contact')}
            onFocus={() => prefetchRoute('/contact')}
            className={`whitespace-nowrap shrink-0 py-1.5 transition-colors ${
              isActive('/contact')
                ? 'text-[#EED79C] font-semibold'
                : 'text-[#DCE3EA] hover:text-[#F4E5BE]'
            }`}
          >
            Contact
          </Link>
        </nav>

        {/* Zone 3: Global Currency Switcher + Brushed Gold CTA (+ Mobile Menu Toggle) */}
        <div className="relative z-10 flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <CurrencySwitcher
            variant="navbar"
            isDarkGlass={true}
            open={openDropdown === 'currency'}
            onOpenChange={(next) => (next ? openMenu('currency') : closeAllDropdowns())}
            onCurrencyChange={(code) => trackEvent('currency_switch', code, pathname)}
          />

          <button
            type="button"
            onClick={() => openWidget('flights')}
            className="dav-gold-btn min-h-[36px] sm:min-h-[38px] px-3 sm:px-5 py-1.5 text-[11.5px] sm:text-[12.5px] font-bold tracking-[0.03em] rounded-full inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="sm:hidden">Book</span>
            <span className="hidden sm:inline">Book a Flight</span>
            <ChevronRight className="w-3.5 h-3.5 stroke-[2.5] shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#DEC17E]/30 bg-white/8 text-[#F4E5BE] hover:bg-white/15 active:bg-white/22 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Floating Luxury Classic Mobile Navigation Drawer */}
      {mobileOpen && (
        <>
          <div
            className="lg:hidden pointer-events-auto fixed inset-0 bg-[#0D1822]/60 backdrop-blur-[3px] -z-10 dav-backdrop-fade"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div
            data-lenis-prevent
            className="lg:hidden pointer-events-auto relative max-w-7xl mx-auto mt-2 rounded-2xl border border-[#DEC17E]/30 bg-[#121F2C]/97 backdrop-blur-2xl backdrop-saturate-150 px-3.5 pt-2.5 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-0.5 max-h-[calc(100dvh-4.75rem)] overflow-y-auto shadow-[0_24px_60px_-14px_rgba(4,10,18,0.75)] overscroll-contain dav-dropdown-down"
          >
            {[
              { label: 'Home', to: '/' },
              { label: 'Flights & Specialists', to: '/flight-booking' },
              { label: 'Visa Consultancy', to: '/visa-services' },
              { label: 'Umrah Packages', to: '/umrah-packages' },
              { label: 'Hotel Reservations', to: '/hotel-booking' },
              { label: `All Destinations (${destinations.length})`, to: '/destinations' },
              { label: 'Travel Blog', to: '/blog' },
              { label: 'About Us', to: '/about' },
              { label: 'Contact Us', to: '/contact' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onTouchStart={() => prefetchRoute(item.to)}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between min-h-[40px] px-3 py-2 rounded-xl text-[13.5px] font-medium transition-colors ${
                  isActive(item.to)
                    ? 'bg-[#DEC17E]/14 text-[#F4E5BE] font-semibold border border-[#DEC17E]/25'
                    : 'text-[#DCE3EA] hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                {isActive(item.to) && (
                  <Check className="w-4 h-4 text-[#DEC17E] stroke-[2.5] shrink-0" />
                )}
              </Link>
            ))}

            <div className="mt-2 pt-3 pb-2 border-t border-white/10">
              <CurrencySwitcher
                variant="drawer"
                onCurrencyChange={(code) => trackEvent('currency_switch', code, pathname)}
              />
            </div>

            <div className="pt-2.5 border-t border-white/10">
              <a
                href={getWhatsappLink(`Hello ${siteSettings.companyName}, I need travel assistance.`)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', 'Mobile Menu WhatsApp')}
                className="dav-gold-btn flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-bold"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>WhatsApp Travel Desk</span>
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );

  return embedded ? innerMarkup : <header>{innerMarkup}</header>;
}
