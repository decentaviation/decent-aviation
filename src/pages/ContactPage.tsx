import React, { useRef, useState } from 'react';
import { CheckCircle2, Clock, Loader2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { SeoHead } from '../features/seo/SeoHead.tsx';
import { AeoFaqSection } from '../features/seo/AeoFaqSection.tsx';
import {
  CONCIERGE_HERO_IMAGES,
  EditorialHeroBackdrop,
} from '../components/ScenicArtwork.tsx';
import { useSiteData } from '../context/SiteDataContext.tsx';
import { EMAIL_REGEX, isValidPhone, localStore } from '../services/localStore.ts';
import { SelectDropdown, type SelectOption } from '../shared/ui/SelectDropdown.tsx';

const DEPARTMENT_OPTIONS: SelectOption[] = [
  { value: 'flight', label: 'Flight Specialists', description: 'Airfares, routing & cabin upgrades' },
  { value: 'visa', label: 'Visa Consultancy', description: 'Checklists, appointments & file review' },
  { value: 'umrah', label: 'Umrah Packages', description: 'Makkah & Madinah travel planning' },
  { value: 'hotel', label: 'Hotel Reservations', description: 'Worldwide property & suite quotes' },
  { value: 'general', label: 'General Travel Assistance', description: 'Existing reference or general query' },
];

const CONTACT_FAQS = [
  {
    question: 'What is the quickest way to follow up on an existing quote reference?',
    answer:
      'Include your DAV enquiry reference code when messaging our WhatsApp desk or submitting the contact form so the assigned specialist can open your file immediately.',
  },
  {
    question: 'Can I contact separate specialists for flights, visas, Umrah, or hotel reservations?',
    answer:
      'Yes. Select the matching Service Department in the enquiry form to route your message straight to our Flight Specialists, Visa Consultancy, Umrah, or Hotel team.',
  },
];

export function ContactPage() {
  const { siteSettings, getWhatsappLink, trackEvent } = useSiteData();
  const mountedAtRef = useRef<number>(Date.now());
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [topic, setTopic] = useState<'flight' | 'visa' | 'umrah' | 'hotel' | 'general'>('general');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ referenceCode: string; whatsappUrl: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim() && !whatsapp.trim()) {
      setError('Please enter a WhatsApp number or email address so we can reply.');
      return;
    }
    if (whatsapp.trim() && !isValidPhone(whatsapp)) {
      setError('Please enter a valid WhatsApp/phone number with country code (7–16 digits).');
      return;
    }
    if (email.trim() && !EMAIL_REGEX.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please include brief travel details (at least 10 characters).');
      return;
    }
    setSubmitting(true);
    setError(null);
    const data = localStore.submitEnquiry({
      serviceType: topic,
      customerName: name,
      customerEmail: email,
      customerWhatsapp: whatsapp,
      summary: message.slice(0, 180),
      payload: { message, channel: 'contact_page' },
      sourcePath: '/contact',
      honeypot,
      submittedAfterMs: Date.now() - mountedAtRef.current,
    });
    setSubmitting(false);
    if (!data.ok) {
      setError(data.error || 'Could not send message.');
      return;
    }
    setResult({ referenceCode: data.referenceCode, whatsappUrl: data.whatsappUrl });
    trackEvent('contact_form_submit', data.referenceCode, '/contact');
    void fetch('/api/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        referenceCode: data.referenceCode,
        service: topic.toUpperCase(),
        name: name.trim(),
        phone: whatsapp.trim() || 'N/A',
        email: email.trim() || 'N/A',
        message: message.trim(),
        honeypot,
        submittedAfterMs: Date.now() - mountedAtRef.current,
      }),
    }).catch(() => {});
    if (data.whatsappUrl) {
      window.open(data.whatsappUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div>
      <SeoHead
        title="Contact Our Travel Experts | Decent Aviation"
        description="Reach Decent Aviation by WhatsApp, email, or office visit for flight quotes, visa assistance, Umrah packages, and hotel reservations."
        canonicalPath="/contact"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Contact Us', path: '/contact' },
        ]}
        faqs={CONTACT_FAQS}
      />

      <section className="relative bg-[#0D1822] text-white pt-[6rem] sm:pt-[6.75rem] md:pt-[8.25rem] lg:pt-[9rem] pb-12 lg:pb-16 overflow-x-clip">
        <EditorialHeroBackdrop
          imageSrc={CONCIERGE_HERO_IMAGES.about}
          alt="Private travel advisory reception desk overlooking skyline"
          scrimClass="from-[#0D1822]/92 via-[#121F2C]/84 to-[#162636]/68"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 space-y-3">
          <div className="text-xs font-semibold text-[#DEC17E]">Travel Desk Support</div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.1]">
            Contact Decent Aviation
          </h1>
          <p data-speakable="true" className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            Connect directly with our flight, visa, Umrah, and accommodation coordinators for tailored itinerary
            assistance.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 space-y-5">
            <h2 className="text-lg font-semibold text-[#162636]">Direct Office &amp; Channels</h2>
            <div className="space-y-3.5 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#8F6D25] shrink-0 mt-1" />
                <span>{siteSettings.officeAddress}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#8F6D25] shrink-0" />
                <a
                  href={`tel:${siteSettings.phone.replace(/[^+\d]/g, '')}`}
                  className="tabular-nums text-[#162636] font-medium hover:underline"
                >
                  {siteSettings.phone}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#8F6D25] shrink-0" />
                <a href={`mailto:${siteSettings.email}`} className="text-[#162636] font-medium hover:underline">
                  {siteSettings.email}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-[#8F6D25] shrink-0" />
                <span>{siteSettings.workingHours}</span>
              </div>
              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                <a
                  href={siteSettings.facebookUrl || 'https://www.facebook.com/DecentAviation'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#162636] hover:text-[#8F6D25] underline underline-offset-4"
                >
                  Facebook: {siteSettings.facebookHandle || 'Decent Aviation'}
                </a>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <a
                  href={siteSettings.instagramUrl || 'https://www.instagram.com/decent_aviation/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#162636] hover:text-[#8F6D25] underline underline-offset-4"
                >
                  Instagram: {siteSettings.instagramHandle || '@decent_aviation'}
                </a>
              </div>
            </div>
            <a
              href={getWhatsappLink('Hello Decent Aviation, I would like to discuss a travel enquiry.')}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', 'Contact Page WhatsApp')}
              className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-[#16A34A] text-white text-sm font-semibold hover:bg-[#15803d] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp ({siteSettings.phone})</span>
            </a>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden">
            <div className="px-6 pt-5 pb-3 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-[#162636]">Islamabad Office Location Map</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Fayyaz Plaza, Fazal E Haq Road · Blue Area (Near PIA Head Office)
                </p>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteSettings.officeAddress)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#8F6D25] hover:text-[#162636] underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Open Maps →
              </a>
            </div>
            <div className="aspect-[16/10] w-full bg-slate-100 border-t border-slate-200/80">
              <iframe
                title={`Google Map for ${siteSettings.companyName} Office in Blue Area, Islamabad`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent('Fayyaz Plaza Fazal E Haq Road Blue Area Islamabad Pakistan')}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8">
          {result ? (
            <div className="space-y-4 py-6">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#16A34A] shrink-0" />
                <div>
                  <div className="font-mono text-xs font-semibold text-[#162636]">
                    Reference: {result.referenceCode}
                  </div>
                  <h3 className="text-lg font-semibold text-[#162636] mt-0.5">Message Logged with Our Desk</h3>
                  <p className="text-sm text-slate-600 mt-1">
                    An advisor has been assigned your enquiry and will respond promptly.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href={result.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#16A34A] text-white text-xs font-semibold"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Continue on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setResult(null);
                    setMessage('');
                  }}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-[#162636]"
                >
                  Send Another Message
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="contact-company-website">Website</label>
                <input
                  id="contact-company-website"
                  type="text"
                  name="company_website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>
              <h2 className="text-xl font-semibold text-[#162636]">Send Us a Travel Enquiry</h2>
              {error && (
                <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#162332] mb-1.5">Full Name *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full min-h-[44px] sm:min-h-0 px-3.5 py-2.5 text-base sm:text-sm border border-slate-200 rounded-xl bg-[#FAF9F6]"
                  />
                </div>
                <div>
                  <label htmlFor="contact-department" className="block text-xs font-semibold text-[#162332] mb-1.5">
                    Service Department
                  </label>
                  <SelectDropdown
                    id="contact-department"
                    variant="comfortable"
                    value={topic}
                    onChange={(val) => setTopic(val as typeof topic)}
                    options={DEPARTMENT_OPTIONS}
                    ariaLabel="Service Department"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#162332] mb-1.5">WhatsApp Number *</label>
                  <input
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+92 315 5377688"
                    className="w-full min-h-[44px] sm:min-h-0 px-3.5 py-2.5 text-base sm:text-sm border border-slate-200 rounded-xl bg-[#FAF9F6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#162332] mb-1.5">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full min-h-[44px] sm:min-h-0 px-3.5 py-2.5 text-base sm:text-sm border border-slate-200 rounded-xl bg-[#FAF9F6]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#162332] mb-1.5">Travel Details *</label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share destination, preferred dates, passenger count, or visa questions..."
                  className="w-full px-3.5 py-2.5 text-base sm:text-sm border border-slate-200 rounded-xl bg-[#FAF9F6]"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#DEC17E] text-[#162636] text-sm font-semibold hover:bg-[#CEA858] transition-colors disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Submit Travel Message</span>
              </button>
            </form>
          )}
        </div>
      </section>

      <AeoFaqSection
        heading="Contact & Support Questions"
        subtitle="Routing enquiries by reference code and specialist department."
        faqs={CONTACT_FAQS}
      />
    </div>
  );
}
