import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { useBookingWidget } from '../features/booking/BookingWidgetContext.tsx';
import type { GlobeHubSpec } from '../data/globeHubsStatic.ts';

const loadThreeFlightGlobe = () =>
  import('../features/destinations/ThreeFlightGlobe.tsx').then((m) => ({ default: m.ThreeFlightGlobe }));

const ThreeFlightGlobe = lazy(loadThreeFlightGlobe);

const DESKTOP_QUERY = '(min-width: 1024px)';

export function FlightVisualEngine() {
  const { setFlights, openWidget } = useBookingWidget();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia(DESKTOP_QUERY).matches : false
  );
  const [shouldMountGlobe, setShouldMountGlobe] = useState(false);

  // Track desktop viewport cleanly — never render or download Three.js on mobile/tablet (< 1024px)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia(DESKTOP_QUERY);
    const update = () => setIsDesktop(mql.matches);
    update();
    mql.addEventListener('change', update);
    return () => mql.removeEventListener('change', update);
  }, []);

  // Warm the lightweight globe chunk during browser idle time on desktop (unless Save-Data is active)
  useEffect(() => {
    if (!isDesktop || shouldMountGlobe || typeof window === 'undefined') return;
    const saveData = Boolean(
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    );
    if (saveData) return;

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    // Defer Three.js chunk loading until IntersectionObserver triggers near the viewport
    return undefined;
  }, [isDesktop, shouldMountGlobe]);

  // Mount WebGL scene ahead of scroll into viewport so desktop users see it ready immediately
  useEffect(() => {
    if (!isDesktop || shouldMountGlobe || typeof window === 'undefined') return;
    const el = wrapperRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldMountGlobe(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldMountGlobe(true);
          observer.disconnect();
        }
      },
      { rootMargin: '520px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isDesktop, shouldMountGlobe]);

  const handleSelectHub = useCallback(
    (hub: Pick<GlobeHubSpec, 'city' | 'code' | 'country'>) => {
      const formatted = `${hub.city} (${hub.code}) — ${hub.country}`;
      setFlights((prev) => ({
        ...prev,
        to: formatted,
      }));
      openWidget('flights');
    },
    [setFlights, openWidget]
  );

  if (!isDesktop) {
    return null;
  }

  return (
    <div
      ref={wrapperRef}
      className="hidden lg:block rounded-2xl overflow-hidden bg-[#030A15] border border-slate-800/70 shadow-[0_28px_60px_-24px_rgba(4,16,32,0.5)]"
    >
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-[#061221] border-b border-white/10 text-xs">
        <span className="font-display font-semibold tracking-tight text-white truncate">
          Global Flight Corridor Network
        </span>
        <span className="font-mono text-[11px] text-[#67C7F5] tabular-nums shrink-0">
          108 Hubs · 6,072 IATA
        </span>
      </div>
      {shouldMountGlobe ? (
        <Suspense
          fallback={
            <div className="h-[445px] flex items-center justify-center bg-[radial-gradient(circle_at_50%_46%,#0d2542_0%,#051020_54%,#020812_100%)] text-xs text-slate-300">
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-full border border-[#DFC17B]/30 bg-[radial-gradient(circle_at_35%_30%,#1e4f82,#061426)]" />
                <span className="font-medium tracking-tight text-slate-300">Preparing corridor view...</span>
              </div>
            </div>
          }
        >
          <ThreeFlightGlobe
            className="w-full h-[445px]"
            autoRotate={true}
            shaderIntensity={1.0}
            compact={true}
            onSelectHub={handleSelectHub}
          />
        </Suspense>
      ) : (
        <div className="h-[445px] flex items-center justify-center bg-[radial-gradient(circle_at_50%_46%,#0d2542_0%,#051020_54%,#020812_100%)] text-xs text-slate-400">
          <div className="w-20 h-20 rounded-full border border-[#DFC17B]/25 bg-[radial-gradient(circle_at_35%_30%,#1a4470,#061426)]" />
        </div>
      )}
    </div>
  );
}
