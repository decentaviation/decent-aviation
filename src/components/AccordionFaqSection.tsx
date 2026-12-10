import React, { useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ChevronsDownUp, ChevronsUpDown, HelpCircle } from 'lucide-react';
import type { FaqItem } from '../features/seo/SeoHead.tsx';

export interface AccordionFaqItem extends FaqItem {
  category?: string;
}

interface AccordionFaqSectionProps {
  eyebrow?: string;
  heading: string;
  subtitle?: string;
  faqs: AccordionFaqItem[];
  ctaLabel?: string;
  onCtaClick?: () => void;
}

export function AccordionFaqSection({
  eyebrow = 'Frequently Asked Questions',
  heading,
  subtitle,
  faqs,
  ctaLabel,
  onCtaClick,
}: AccordionFaqSectionProps) {
  const baseId = useId();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [openQuestions, setOpenQuestions] = useState<Set<string>>(() =>
    faqs.length > 0 ? new Set([faqs[0].question]) : new Set()
  );
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(faqs.map((f) => f.category).filter((c): c is string => Boolean(c)))
    );
    return unique.length > 1 ? ['All', ...unique] : [];
  }, [faqs]);

  const visibleFaqs = useMemo(() => {
    if (selectedCategory === 'All') return faqs;
    return faqs.filter((f) => f.category === selectedCategory);
  }, [faqs, selectedCategory]);

  if (!faqs || faqs.length === 0) return null;

  const allVisibleOpen =
    visibleFaqs.length > 0 && visibleFaqs.every((f) => openQuestions.has(f.question));

  const toggleItem = (question: string) => {
    setOpenQuestions((prev) => {
      const next = new Set(prev);
      if (next.has(question)) {
        next.delete(question);
      } else {
        next.add(question);
      }
      return next;
    });
  };

  const toggleAllVisible = () => {
    setOpenQuestions((prev) => {
      const next = new Set(prev);
      if (allVisibleOpen) {
        visibleFaqs.forEach((f) => next.delete(f.question));
      } else {
        visibleFaqs.forEach((f) => next.add(f.question));
      }
      return next;
    });
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    const firstMatch = cat === 'All' ? faqs[0] : faqs.find((f) => f.category === cat);
    if (firstMatch) {
      setOpenQuestions((prev) => {
        const next = new Set(prev);
        next.add(firstMatch.question);
        return next;
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const count = visibleFaqs.length;
    if (count === 0) return;

    let nextIdx: number | null = null;
    if (e.key === 'ArrowDown') {
      nextIdx = (idx + 1) % count;
    } else if (e.key === 'ArrowUp') {
      nextIdx = (idx - 1 + count) % count;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = count - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      triggerRefs.current[nextIdx]?.focus();
    }
  };

  const headingId = `${baseId}-faq-heading`;

  return (
    <section
      aria-labelledby={headingId}
      className="max-w-7xl mx-auto px-4 sm:px-6 py-14"
    >
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-10 shadow-[0_18px_40px_-28px_rgba(14,25,36,0.22)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Sticky Editorial Summary & Category Controls */}
          <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8F6D25]">
                <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{eyebrow}</span>
              </div>
              <h2
                id={headingId}
                className="text-2xl sm:text-3xl font-semibold text-[#162636] leading-tight"
              >
                {heading}
              </h2>
              {subtitle && (
                <p className="text-sm text-slate-600 leading-relaxed">{subtitle}</p>
              )}
            </div>

            {categories.length > 0 && (
              <div
                role="group"
                aria-label="Filter questions by topic"
                className="flex flex-wrap gap-1.5 pt-1"
              >
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleCategoryChange(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#162636] text-white'
                          : 'bg-[#FAF9F6] text-slate-600 border border-slate-200 hover:border-[#B68F3E] hover:text-[#162636]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={toggleAllVisible}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#162636] hover:text-[#8F6D25] transition-colors"
              >
                {allVisibleOpen ? (
                  <>
                    <ChevronsDownUp className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Collapse All ({visibleFaqs.length})</span>
                  </>
                ) : (
                  <>
                    <ChevronsUpDown className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Expand All ({visibleFaqs.length})</span>
                  </>
                )}
              </button>

              {ctaLabel && onCtaClick && (
                <button
                  type="button"
                  onClick={onCtaClick}
                  className="px-3.5 py-2 rounded-xl bg-[#DEC17E] text-[#162636] text-xs font-semibold hover:bg-[#CEA858] transition-colors whitespace-nowrap"
                >
                  {ctaLabel}
                </button>
              )}
            </div>
          </div>

          {/* Accessible WAI-ARIA Accordion List */}
          <div className="lg:col-span-8 divide-y divide-slate-200/80 border border-slate-200/80 rounded-2xl overflow-hidden bg-[#FAF9F6]/45">
            {visibleFaqs.map((item, idx) => {
              const isOpen = openQuestions.has(item.question);
              const triggerId = `${baseId}-trigger-${idx}`;
              const panelId = `${baseId}-panel-${idx}`;
              const indexLabel = String(idx + 1).padStart(2, '0');

              return (
                <div
                  key={item.question}
                  className={`transition-colors ${
                    isOpen ? 'bg-white' : 'bg-[#FAF9F6]/50 hover:bg-white/80'
                  }`}
                >
                  <h3 className="m-0">
                    <button
                      ref={(el) => {
                        triggerRefs.current[idx] = el;
                      }}
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(item.question)}
                      onKeyDown={(e) => handleKeyDown(e, idx)}
                      className="w-full text-left px-5 py-4 sm:px-6 sm:py-5 flex items-start justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8F6D25]"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <span
                          aria-hidden="true"
                          className={`font-mono text-xs font-semibold tabular-nums pt-0.5 shrink-0 ${
                            isOpen ? 'text-[#8F6D25]' : 'text-slate-600'
                          }`}
                        >
                          {indexLabel}
                        </span>
                        <div className="space-y-1 min-w-0">
                          {item.category && (
                            <div className="text-[11px] font-semibold tracking-wide text-[#8F6D25]">
                              {item.category}
                            </div>
                          )}
                          <span
                            dir={/[\u0600-\u06FF]/.test(item.question) ? 'rtl' : undefined}
                            className="block text-sm sm:text-base font-semibold text-[#162636] leading-snug"
                          >
                            {item.question}
                          </span>
                        </div>
                      </div>

                      <ChevronDown
                        aria-hidden="true"
                        className={`w-4 h-4 shrink-0 mt-1 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#8F6D25]' : 'text-slate-600'
                        }`}
                      />
                    </button>
                  </h3>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 sm:px-6 sm:pb-6 pl-12 sm:pl-14">
                          <p
                            data-speakable="true"
                            className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-2.5 border-t border-slate-100"
                          >
                            {item.answer}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
