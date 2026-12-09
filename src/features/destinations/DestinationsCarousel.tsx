import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { DestinationData } from '../../types/travel.ts';
import { DestinationArtwork } from '../../components/ScenicArtwork.tsx';

interface DestinationsCarouselProps {
  destinations: DestinationData[];
  totalCount: number;
  autoSlideMs?: number;
}

function getVisibleCount(): number {
  if (typeof window === 'undefined') return 3;
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 640) return 2;
  return 1;
}

export const DestinationsCarousel = React.memo(function DestinationsCarousel({
  destinations,
  totalCount,
  autoSlideMs = 3200,
}: DestinationsCarouselProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const scrollRafRef = useRef<number | null>(null);

  const [visibleCount, setVisibleCount] = useState<number>(getVisibleCount);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const [isHoveredOrFocused, setIsHoveredOrFocused] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const count = destinations.length;
  const maxIndex = Math.max(0, count - visibleCount);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener('change', syncMotion);

    const onResize = () => {
      const next = getVisibleCount();
      setVisibleCount(next);
      setActiveIndex((prev) => Math.min(prev, Math.max(0, count - next)));
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      mq.removeEventListener('change', syncMotion);
      window.removeEventListener('resize', onResize);
    };
  }, [count]);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        setIsInView(entries[0]?.isIntersecting ?? false);
      },
      { threshold: 0.15 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const scrollToIndex = useCallback(
    (rawIndex: number, instant = false) => {
      const track = trackRef.current;
      if (!track || count === 0) return;

      const wrapped =
        rawIndex > maxIndex ? 0 : rawIndex < 0 ? maxIndex : rawIndex;
      const targetCard = cardRefs.current[wrapped];
      const left = targetCard ? targetCard.offsetLeft : 0;

      setActiveIndex(wrapped);
      track.scrollTo({
        left,
        behavior: instant || reducedMotion ? 'auto' : 'smooth',
      });
    },
    [count, maxIndex, reducedMotion]
  );

  const handleNext = useCallback(() => {
    scrollToIndex(activeIndex + 1);
  }, [activeIndex, scrollToIndex]);

  const handlePrev = useCallback(() => {
    scrollToIndex(activeIndex - 1);
  }, [activeIndex, scrollToIndex]);

  // Sync activeIndex when user manually swipes or trackpad-scrolls
  const handleTrackScroll = useCallback(() => {
    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = window.requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const track = trackRef.current;
      if (!track) return;
      const scrollLeft = track.scrollLeft;
      let closestIdx = 0;
      let minDist = Number.POSITIVE_INFINITY;
      for (let i = 0; i <= maxIndex; i += 1) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const dist = Math.abs(el.offsetLeft - scrollLeft);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = i;
        }
      }
      setActiveIndex(closestIdx);
    });
  }, [maxIndex]);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
    };
  }, []);

  // Gentle 1-by-1 auto-advance when visible and not hovered/focused/reduced-motion
  useEffect(() => {
    if (isHoveredOrFocused || !isInView || reducedMotion || maxIndex === 0) {
      return;
    }
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const next = activeIndexRef.current >= maxIndex ? 0 : activeIndexRef.current + 1;
      scrollToIndex(next);
    }, autoSlideMs);
    return () => window.clearInterval(timer);
  }, [autoSlideMs, isHoveredOrFocused, isInView, maxIndex, reducedMotion, scrollToIndex]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    },
    [handleNext, handlePrev]
  );

  const firstShown = count === 0 ? 0 : activeIndex + 1;
  const lastShown = Math.min(count, activeIndex + visibleCount);
  const pad2 = (n: number) => String(n).padStart(2, '0');

  return (
    <section
      ref={sectionRef}
      className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20 space-y-6 sm:space-y-8 cv-auto"
      aria-label="Popular international destinations slider"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[#785A1D] mb-2">Global Country Dossiers</div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#162636]">
            Popular International Destinations
          </h2>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4">
          <div className="flex items-center gap-1.5" role="group" aria-label="Destination slide controls">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous destination"
              className="w-10 h-10 rounded-xl border border-slate-200 bg-white text-[#162636] hover:border-[#B68F3E] hover:bg-[#FAF9F6] active:scale-95 transition-all inline-flex items-center justify-center"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next destination"
              className="w-10 h-10 rounded-xl border border-slate-200 bg-white text-[#162636] hover:border-[#B68F3E] hover:bg-[#FAF9F6] active:scale-95 transition-all inline-flex items-center justify-center"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <Link
            to="/destinations"
            className="inline-flex items-center gap-1.5 min-h-[40px] text-sm font-semibold text-[#162636] hover:text-[#785A1D] whitespace-nowrap shrink-0"
          >
            <span>View All {totalCount}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div
        onMouseEnter={() => setIsHoveredOrFocused(true)}
        onMouseLeave={() => setIsHoveredOrFocused(false)}
        onFocus={() => setIsHoveredOrFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsHoveredOrFocused(false);
          }
        }}
        onTouchStart={() => setIsHoveredOrFocused(true)}
        onTouchEnd={() => setIsHoveredOrFocused(false)}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured destination guides"
        className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8F6D25]/40 rounded-2xl"
      >
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className="relative flex gap-3.5 sm:gap-5 lg:gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 scroll-smooth"
        >
          {destinations.map((dest, idx) => (
            <Link
              key={dest.slug}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              to={dest.urlPath}
              className="group w-[86%] sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-3rem)/3)] shrink-0 snap-start snap-always bg-white border border-slate-200/90 rounded-2xl overflow-hidden hover:border-[#B68F3E] hover:shadow-[0_14px_30px_-14px_rgba(14,25,36,0.14)] transition-all flex flex-col"
            >
              <DestinationArtwork
                slug={dest.slug}
                theme={dest.visualTheme}
                label={dest.name}
                subtitle={dest.capital}
                className="w-full aspect-[4/3]"
              />
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 font-mono tabular-nums">
                    <span className="truncate">
                      {dest.flightInfo.arrivalAirports
                        .map((a) => a.code)
                        .slice(0, 3)
                        .join(' · ')}
                    </span>
                    <span className="text-[11px] text-slate-600 shrink-0">{pad2(idx + 1)}</span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">{dest.tagline}</p>
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#162636] group-hover:text-[#785A1D]">
                  <span>Visa, Flights &amp; Guide</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Interactive Scrubber & Live Slide Readout */}
        <div className="mt-4 flex items-center gap-4">
          <input
            type="range"
            min={0}
            max={maxIndex}
            step={1}
            value={activeIndex}
            onChange={(e) => scrollToIndex(Number(e.target.value))}
            aria-label="Slide through destinations one by one"
            className="flex-1 h-1.5 bg-slate-200 rounded-full appearance-none cursor-pointer accent-[#162636] hover:accent-[#B68F3E]"
          />
          <span
            className="text-xs font-mono tabular-nums text-slate-600 shrink-0 select-none"
            aria-live="polite"
          >
            {visibleCount === 1
              ? `${pad2(firstShown)} / ${pad2(count)}`
              : `${pad2(firstShown)}–${pad2(lastShown)} / ${pad2(count)}`}
          </span>
        </div>
      </div>
    </section>
  );
});
