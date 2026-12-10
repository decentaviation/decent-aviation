import { MapPin, ExternalLink, Clock, Phone } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext.tsx';

export function OfficeLocationMap() {
  const { siteSettings } = useSiteData();
  const address =
    siteSettings.address ||
    'Office # 02-B, Mezzanine Floor, Fayyaz Plaza, Fazal E Haq Road, Blue Area (Near PIA Head Office), Islamabad, Pakistan';
  const mapQuery = encodeURIComponent(`Decent Aviation, ${address}`);
  const embedUrl = `https://maps.google.com/maps?q=${mapQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 sm:pt-12 cv-auto">
      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-[0_18px_45px_rgba(22,38,54,0.06)] grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 bg-[#FAF9F6]">
          <div className="space-y-4">
            <div className="text-xs font-semibold text-[#785A1D] uppercase tracking-wider">
              Islamabad Travel Desk
            </div>
            <h2 className="text-2xl font-bold text-[#162636]">Visit Our Office</h2>
            <p className="text-sm text-slate-600 leading-relaxed flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#785A1D] shrink-0 mt-0.5" />
              <span>{address}</span>
            </p>
            <p className="text-sm text-slate-600 flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#785A1D] shrink-0" />
              <span>Mon – Sat: 09:00 AM – 08:00 PM (PKT)</span>
            </p>
            <p className="text-sm text-slate-600 flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#785A1D] shrink-0" />
              <span>{siteSettings.phone || '+92 315 5377688'}</span>
            </p>
          </div>
          <div>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#162636] text-white text-sm font-semibold hover:bg-[#1E3348] transition-colors"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
        <div className="lg:col-span-7 min-h-[300px] sm:min-h-[360px] bg-slate-100">
          <iframe
            title="Decent Aviation Islamabad Office Map"
            src={embedUrl}
            className="w-full h-full min-h-[300px] sm:min-h-[360px] border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </section>
  );
}
