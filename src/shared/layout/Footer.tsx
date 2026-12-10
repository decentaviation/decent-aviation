import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext.tsx';
import { BrandLogo } from './BrandLogo.tsx';
import { CurrencySwitcher } from '../../components/CurrencySwitcher.tsx';

const NEWSLETTER_KEY = 'decent_aviation_newsletter_v1';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Footer() {
  const { siteSettings, getWhatsappLink, trackEvent } = useSiteData();
  const [email, setEmail] = useState('');
  const [newsletterHp, setNewsletterHp] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'subscribed'>('idle');
  const [message, setMessage] = useState('');

  const telHref = `tel:${siteSettings.phone.replace(/[^+\d]/g, '')}`;
  const whatsappUrl = getWhatsappLink(
    `Hello ${siteSettings.companyName}, I would like to connect with a travel advisor.`
  );

  const handleSubscribe = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newsletterHp.trim().length > 0) {
      setStatus('error');
      setMessage('Automated submission blocked.');
      return;
    }
    const trimmed = email.trim();
    if (!EMAIL_REGEX.test(trimmed)) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }
    try {
      const raw = window.localStorage.getItem(NEWSLETTER_KEY);
      const list = raw ? (JSON.parse(raw) as string[]) : [];
      if (!list.includes(trimmed.toLowerCase())) {
        list.push(trimmed.toLowerCase());
        window.localStorage.setItem(NEWSLETTER_KEY, JSON.stringify(list));
      }
    } catch {
      // ignore storage errors
    }
    trackEvent('newsletter_subscribe', trimmed);
    setEmail('');
    setStatus('subscribed');
    setMessage('Thank you. You are subscribed to travel & visa updates.');
  };

  return (
    <footer className="relative bg-gradient-to-b from-[#172635] via-[#13202D] to-[#0D1721] text-[#D8E0E8]">
      {/* Signature Metallic Brushed Champagne-Gold Top Rule */}
      <div className="h-[3px] w-full dav-gold-rule" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-14 pb-10 sm:pb-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-9 lg:gap-7">
        {/* Column 1: Brand Lockup, Tagline & Gold Social Icons */}
        <div className="sm:col-span-2 lg:col-span-3 space-y-4">
          <Link to="/" className="inline-flex rounded-lg" aria-label={`${siteSettings.companyName} Home`}>
            <BrandLogo size="md" />
          </Link>
          <p className="text-[13px] text-[#B8C4D0] leading-relaxed max-w-xs">
            Providing international flight routing, structured visa consultancy across 45+
            destinations, tailored Umrah journeys, and worldwide hotel reservations with precision
            and trust.
          </p>

          {/* Champagne-Gold Social & Contact Icons */}
          <div className="flex items-center gap-3 pt-1">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', 'Footer Social WhatsApp')}
              aria-label="WhatsApp Concierge"
              className="w-8 h-8 rounded-full bg-[#DEC17E]/12 border border-[#DEC17E]/30 text-[#DEC17E] hover:bg-[#DEC17E] hover:text-[#0D1822] inline-flex items-center justify-center transition-colors"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                <path d="M12.04 2a9.93 9.93 0 0 0-8.48 15.1L2 22l5.06-1.52A9.94 9.94 0 1 0 12.04 2zm0 18.1a8.12 8.12 0 0 1-4.14-1.13l-.3-.18-3 .9.92-2.92-.2-.3A8.14 8.14 0 1 1 12.04 20.1zm4.47-6.1c-.24-.12-1.45-.72-1.67-.8s-.39-.12-.55.12-.63.8-.78.96-.29.18-.53.06a6.65 6.65 0 0 1-1.96-1.2 7.42 7.42 0 0 1-1.36-1.7c-.14-.24-.01-.37.11-.5.11-.1.24-.28.37-.43.12-.14.16-.24.24-.4.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.3-.22.25-.86.84-.86 2.04s.88 2.37 1 2.53c.13.16 1.73 2.64 4.19 3.7.59.26 1.05.41 1.4.52.59.19 1.13.16 1.55.1.48-.07 1.45-.59 1.66-1.17.2-.57.2-1.06.14-1.16-.06-.1-.22-.16-.47-.29z" />
              </svg>
            </a>
            <a
              href={`mailto:${siteSettings.email}`}
              aria-label="Email Decent Aviation"
              className="w-8 h-8 rounded-full bg-[#DEC17E]/12 border border-[#DEC17E]/30 text-[#DEC17E] hover:bg-[#DEC17E] hover:text-[#0D1822] inline-flex items-center justify-center transition-colors"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5" aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-10 6L2 7" />
              </svg>
            </a>
            <a
              href={telHref}
              aria-label="Call Decent Aviation"
              className="w-8 h-8 rounded-full bg-[#DEC17E]/12 border border-[#DEC17E]/30 text-[#DEC17E] hover:bg-[#DEC17E] hover:text-[#0D1822] inline-flex items-center justify-center transition-colors"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.24.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z" />
              </svg>
            </a>
            <a
              href={siteSettings.facebookUrl || 'https://www.facebook.com/DecentAviation'}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Facebook: ${siteSettings.facebookHandle || 'Decent Aviation'}`}
              className="w-8 h-8 rounded-full bg-[#DEC17E]/12 border border-[#DEC17E]/30 text-[#DEC17E] hover:bg-[#DEC17E] hover:text-[#0D1822] inline-flex items-center justify-center transition-colors"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
                <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V11H7.4v3h2.7v8h3.4z" />
              </svg>
            </a>
            <a
              href={siteSettings.instagramUrl || 'https://www.instagram.com/decent_aviation/'}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram: ${siteSettings.instagramHandle || '@decent_aviation'}`}
              className="w-8 h-8 rounded-full bg-[#DEC17E]/12 border border-[#DEC17E]/30 text-[#DEC17E] hover:bg-[#DEC17E] hover:text-[#0D1822] inline-flex items-center justify-center transition-colors"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </a>
          </div>
        </div>

        {/* Column 2: Quick Links */}
        <div className="lg:col-span-2">
          <h3 className="text-[13px] font-semibold font-sans tracking-[0.06em] text-[#E6CE94] mb-4">
            Quick Links
          </h3>
          <ul className="space-y-2.5 text-[13px] text-[#C6D1DC]">
            <li>
              <Link to="/" className="hover:text-[#F4E5BE] transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-[#F4E5BE] transition-colors">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/destinations" className="hover:text-[#F4E5BE] transition-colors">
                Destination Guides
              </Link>
            </li>
            <li>
              <Link to="/blog" className="hover:text-[#F4E5BE] transition-colors">
                Travel Blog &amp; Updates
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-[#F4E5BE] transition-colors">
                Contact Desk
              </Link>
            </li>
            <li>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', 'Footer Quick Link WhatsApp')}
                className="hover:text-[#F4E5BE] transition-colors"
              >
                WhatsApp Concierge
              </a>
            </li>
          </ul>
        </div>

        {/* Column 3: Travel Services */}
        <div className="lg:col-span-2">
          <h3 className="text-[13px] font-semibold font-sans tracking-[0.06em] text-[#E6CE94] mb-4">
            Flights &amp; Visas
          </h3>
          <ul className="space-y-2.5 text-[13px] text-[#C6D1DC]">
            <li>
              <Link to="/flight-booking" className="hover:text-[#F4E5BE] transition-colors">
                International Flights
              </Link>
            </li>
            <li>
              <Link to="/visa-services" className="hover:text-[#F4E5BE] transition-colors">
                Global Visa Services
              </Link>
            </li>
            <li>
              <Link to="/umrah-packages" className="hover:text-[#F4E5BE] transition-colors">
                Umrah Packages
              </Link>
            </li>
            <li>
              <Link to="/hotel-booking" className="hover:text-[#F4E5BE] transition-colors">
                Hotel Reservations
              </Link>
            </li>
            <li>
              <Link to="/destinations/schengen-visa" className="hover:text-[#F4E5BE] transition-colors">
                Schengen Europe
              </Link>
            </li>
            <li>
              <Link to="/destinations/uk-visa" className="hover:text-[#F4E5BE] transition-colors">
                United Kingdom
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: Contact & Offices */}
        <div className="lg:col-span-2 space-y-2.5 text-[13px] text-[#C6D1DC]">
          <h3 className="text-[13px] font-semibold font-sans tracking-[0.06em] text-[#E6CE94] mb-4">
            Contact &amp; Offices
          </h3>
          <div>
            <p className="font-semibold text-white">Headquarters:</p>
            <p className="text-[#B8C4D0] leading-relaxed mt-0.5">{siteSettings.officeAddress}</p>
          </div>
          <p className="pt-0.5">
            <span className="font-semibold text-white">Phone: </span>
            <a
              href={telHref}
              className="text-[#C6D1DC] hover:text-[#F4E5BE] transition-colors tabular-nums"
            >
              {siteSettings.phone}
            </a>
          </p>
          <p className="min-w-0">
            <span className="font-semibold text-white">Email: </span>
            <a
              href={`mailto:${siteSettings.email}`}
              className="text-[#C6D1DC] hover:text-[#F4E5BE] transition-colors break-all"
            >
              {siteSettings.email}
            </a>
          </p>
          <p className="text-[12px] text-[#B4C2D0] pt-0.5">{siteSettings.workingHours}</p>
          <p className="text-[12px] text-[#C6D1DC] pt-0.5">
            <a
              href={siteSettings.facebookUrl || 'https://www.facebook.com/DecentAviation'}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F4E5BE] transition-colors"
            >
              FB: {siteSettings.facebookHandle || 'Decent Aviation'}
            </a>
            <span aria-hidden="true" className="text-[#DEC17E]/40 mx-1.5">·</span>
            <a
              href={siteSettings.instagramUrl || 'https://www.instagram.com/decent_aviation/'}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F4E5BE] transition-colors"
            >
              IG: {siteSettings.instagramHandle || '@decent_aviation'}
            </a>
            <span aria-hidden="true" className="text-[#DEC17E]/40 mx-1.5">·</span>
            <a
              href="https://www.google.com/search?sca_esv=181bd26031b750bc&sxsrf=AKL5yDjPiR7nlSDwfuCYOa4MBFLKBqEVeg%3A1796896592491&q=Decent%20Aviation&stick=H4sIAAAAAAAAAONgU1IxqDC2SElLSjMwt0hMSTYyTDa1MqhINEyxTLM0tDBLSU0yTDFdxMrvkpqcmlei4FiWmViSmZ8HAMdmwaw6AAAA&mat=CQWmwyqMN0h4&ved=2ahUKEwi3pd-4yciYAxUOzwIHHQNOFfoQrMcEegQIHxAC"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F4E5BE] transition-colors"
            >
              Google Reviews
            </a>
          </p>
        </div>

        {/* Column 5: Newsletter (Luxury Classic Input + Brushed Gold Button) */}
        <div className="sm:col-span-2 lg:col-span-3 space-y-3.5">
          <h3 className="text-[13px] font-semibold font-sans tracking-[0.06em] text-[#E6CE94]">
            Newsletter
          </h3>
          <p className="text-[13px] text-[#B8C4D0] leading-relaxed">
            Subscribe to stay updated with verified fare alerts, visa updates, and seasonal Umrah
            news.
          </p>
          <form onSubmit={handleSubscribe} noValidate className="space-y-2">
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="footer-newsletter-hp">Company URL</label>
              <input
                id="footer-newsletter-hp"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={newsletterHp}
                onChange={(e) => setNewsletterHp(e.target.value)}
              />
            </div>
            <div className="flex items-stretch rounded-lg overflow-hidden border border-[#DEC17E]/30 bg-[#1B2C3D] focus-within:border-[#DEC17E]/80 focus-within:ring-2 focus-within:ring-[#DEC17E]/20 transition-all">
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                placeholder="Email Address"
                autoComplete="email"
                className="flex-1 min-w-0 bg-transparent px-3.5 py-2.5 text-[13px] text-white placeholder:text-[#A8B7C6] focus:outline-none"
              />
              <button
                type="submit"
                className="dav-gold-btn px-4 py-2.5 text-xs font-bold tracking-[0.04em] whitespace-nowrap shrink-0 border-0 rounded-none cursor-pointer"
              >
                Subscribe
              </button>
            </div>
            {status === 'error' && (
              <p role="alert" className="text-[11.5px] text-[#F5A8A8]">
                {message}
              </p>
            )}
            {status === 'subscribed' && (
              <p
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-1.5 text-[11.5px] text-[#E6CE94]"
              >
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{message}</span>
              </p>
            )}
          </form>
        </div>
      </div>

      {/* Bottom Legal & Attribution Bar with Champagne-Gold Hairline */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="h-px w-full dav-gold-rule-subtle" aria-hidden="true" />
      </div>

      <div className="pt-5 pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:pb-6 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-3.5 text-xs text-[#B4C2D0]">
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-2.5 gap-y-1 text-center lg:text-left">
            <span>
              © {new Date().getFullYear()} {siteSettings.companyName}. All rights reserved.
            </span>
            <span aria-hidden="true" className="text-[#DEC17E]/35 hidden sm:inline">
              ·
            </span>
            <span>
              Powered by{' '}
              <a
                href="https://amgvisa.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#E6CE94] hover:text-[#FAF0D4] underline decoration-[#DEC17E]/35 hover:decoration-[#FAF0D4] underline-offset-4 transition-colors"
              >
                AMG
              </a>
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center lg:justify-end gap-x-3 gap-y-2">
            <nav aria-label="Legal Links" className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
              <Link to="/privacy-policy" className="inline-flex items-center min-h-[44px] px-1.5 hover:text-[#F4E5BE] transition-colors whitespace-nowrap">
                Privacy Policy
              </Link>
              <span aria-hidden="true" className="text-[#DEC17E]/30">
                |
              </span>
              <Link
                to="/terms-and-conditions"
                className="inline-flex items-center min-h-[44px] px-1.5 hover:text-[#F4E5BE] transition-colors whitespace-nowrap"
              >
                Terms of Service
              </Link>
              <span aria-hidden="true" className="text-[#DEC17E]/30">
                |
              </span>
              <Link to="/refund-policy" className="inline-flex items-center min-h-[44px] px-1.5 hover:text-[#F4E5BE] transition-colors whitespace-nowrap">
                Refund Policy
              </Link>
              <span aria-hidden="true" className="text-[#DEC17E]/30">
                |
              </span>
              <Link to="/cookie-policy" className="inline-flex items-center min-h-[44px] px-1.5 hover:text-[#F4E5BE] transition-colors whitespace-nowrap">
                Cookie Policy
              </Link>
            </nav>
            <CurrencySwitcher
              variant="footer"
              onCurrencyChange={(code) => trackEvent('currency_switch', `Footer:${code}`)}
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
