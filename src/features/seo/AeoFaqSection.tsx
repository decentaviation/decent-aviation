import React from 'react';
import type { FaqItem } from './SeoHead.tsx';

interface AeoFaqSectionProps {
  heading: string;
  subtitle?: string;
  faqs: FaqItem[];
}

export function AeoFaqSection({ heading, subtitle, faqs }: AeoFaqSectionProps) {
  if (!faqs || faqs.length === 0) return null;

  return (
    <section aria-labelledby="aeo-faq-heading" className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-10 space-y-8">
        <div className="max-w-2xl space-y-1.5 border-b border-slate-100 pb-5">
          <div className="text-xs font-semibold text-[#785A1D]">Frequently Asked Questions</div>
          <h2 id="aeo-faq-heading" className="text-2xl sm:text-3xl font-semibold text-[#162636]">
            {heading}
          </h2>
          {subtitle && <p className="text-sm text-slate-600">{subtitle}</p>}
        </div>

        <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-7">
          {faqs.map((item) => (
            <div key={item.question} className="space-y-2">
              <dt className="text-sm sm:text-base font-semibold text-[#162636] leading-snug">
                {item.question}
              </dt>
              <dd className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {item.answer}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
