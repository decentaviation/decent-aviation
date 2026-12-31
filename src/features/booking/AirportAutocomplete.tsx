import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Plane, X } from 'lucide-react';
type AirportsModule = typeof import('../../data/airports.ts');

let airportsModulePromise: Promise<AirportsModule> | null = null;
let cachedAirportsModule: AirportsModule | null = null;

function loadAirportsModule(): Promise<AirportsModule> {
  if (cachedAirportsModule) {
    return Promise.resolve(cachedAirportsModule);
  }
  if (!airportsModulePromise) {
    airportsModulePromise = import('../../data/airports.ts').then((mod) => {
      cachedAirportsModule = mod;
      return mod;
    });
  }
  return airportsModulePromise;
}
import {
  computeDropdownPlacement,
  type DropdownAlign,
  type DropdownDirection,
} from '../../shared/lib/dropdownPlacement.ts';

interface AirportAutocompleteProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  preferredAlign?: DropdownAlign;
}

type AirportScope = 'all' | 'international' | 'domestic';

function renderHighlighted(text: string, rawQuery: string): React.ReactNode {
  const q = rawQuery.trim();
  if (!q || q.length > 40) return text;
  const lowerText = text.toLowerCase();
  const lowerQ = q.toLowerCase();
  const matchIdx = lowerText.indexOf(lowerQ);
  if (matchIdx === -1) return text;
  return (
    <>
      {text.slice(0, matchIdx)}
      <span className="font-semibold text-[#162636] underline decoration-[#DEC17E] decoration-2 underline-offset-2">
        {text.slice(matchIdx, matchIdx + q.length)}
      </span>
      {text.slice(matchIdx + q.length)}
    </>
  );
}

export const AirportAutocomplete = React.memo(function AirportAutocomplete({
  id,
  label,
  value,
  onChange,
  placeholder = 'City or IATA code (e.g. DXB, LHR)',
  required,
  error,
  preferredAlign = 'left',
}: AirportAutocompleteProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [open, setOpen] = useState(false);
  const [direction, setDirection] = useState<DropdownDirection>('down');
  const [resolvedAlign, setResolvedAlign] = useState<DropdownAlign>(preferredAlign);
  const [scope, setScope] = useState<AirportScope>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [catalogVersion, setCatalogVersion] = useState(() =>
    cachedAirportsModule?.isFullAirportCatalogLoaded() ? 1 : 0
  );

  const listboxId = `${id}-listbox`;

  useEffect(() => {
    if (!open) return;
    if (cachedAirportsModule?.isFullAirportCatalogLoaded()) return;
    let active = true;
    void loadAirportsModule().then(async (mod) => {
      if (active) setCatalogVersion((v) => v + 1);
      if (!mod.isFullAirportCatalogLoaded()) {
        await mod.loadFullAirportCatalog();
        if (active) setCatalogVersion((v) => v + 1);
      }
    });
    return () => {
      active = false;
    };
  }, [open]);

  const updatePlacement = useCallback(() => {
    const next = computeDropdownPlacement(inputRef.current, {
      estimatedHeight: 288,
      estimatedWidth: 296,
      preferredAlign,
    });
    setDirection(next.direction);
    setResolvedAlign(next.align);
  }, [preferredAlign]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleEscape, true);
    window.addEventListener('resize', updatePlacement, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleEscape, true);
      window.removeEventListener('resize', updatePlacement);
    };
  }, [open, updatePlacement]);

  const suggestions = useMemo(() => {
    if (!open || !cachedAirportsModule) return [];
    void catalogVersion;
    return cachedAirportsModule.searchAirports(value, scope, 14);
  }, [open, value, scope, catalogVersion]);

  const airportCount = useMemo(() => {
    void catalogVersion;
    return cachedAirportsModule ? cachedAirportsModule.getLoadedAirportCount() : 0;
  }, [catalogVersion]);

  useEffect(() => {
    setActiveIndex(0);
  }, [value, scope, open]);

  useEffect(() => {
    if (!open) return;
    const el = optionRefs.current[activeIndex];
    if (el) {
      el.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, open]);

  const openMenu = () => {
    updatePlacement();
    setOpen(true);
  };

  const handleSelect = (formatted: string) => {
    onChange(formatted);
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      openMenu();
      return;
    }
    if (!open) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (suggestions.length > 0) {
          setActiveIndex((prev) => (prev + 1) % suggestions.length);
        }
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (suggestions.length > 0) {
          setActiveIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
        }
        break;
      case 'Home':
        if (suggestions.length > 0) {
          e.preventDefault();
          setActiveIndex(0);
        }
        break;
      case 'End':
        if (suggestions.length > 0) {
          e.preventDefault();
          setActiveIndex(suggestions.length - 1);
        }
        break;
      case 'Enter':
        if (suggestions[activeIndex]) {
          e.preventDefault();
          const a = suggestions[activeIndex];
          handleSelect(`${a.city} (${a.code}) — ${a.country}`);
        }
        break;
      case 'Tab':
        setOpen(false);
        break;
    }
  };

  const isFormattedSelection = value.includes(' — ') && /\([A-Z]{3}\)/.test(value);
  const highlightQuery = isFormattedSelection ? '' : value;
  const activeOptionId =
    open && suggestions[activeIndex] ? `${listboxId}-opt-${activeIndex}` : undefined;

  const alignClass =
    resolvedAlign === 'right'
      ? 'left-0 right-0 sm:left-auto sm:right-0'
      : resolvedAlign === 'center'
        ? 'left-0 right-0 sm:left-1/2 sm:right-auto sm:-translate-x-1/2'
        : 'left-0 right-0 sm:right-auto';

  return (
    <div ref={containerRef} className={`relative min-w-0 ${open ? 'z-[70]' : ''}`}>
      <label
        htmlFor={id}
        className="block text-[11px] font-semibold tracking-[0.01em] text-slate-600 mb-1 truncate"
      >
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      <div className="relative">
        <Plane
          aria-hidden="true"
          className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
            open ? 'text-[#8F6D25]' : 'text-slate-400'
          }`}
        />
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          value={value}
          onFocus={openMenu}
          onClick={() => {
            if (!open) openMenu();
          }}
          onChange={(e) => {
            onChange(e.target.value);
            if (!open) openMenu();
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          aria-expanded={open}
          aria-controls={open ? listboxId : undefined}
          aria-activedescendant={activeOptionId}
          aria-autocomplete="list"
          className={`w-full min-w-0 max-w-full h-11 sm:h-[38px] pl-8.5 ${
            value ? 'pr-8' : 'pr-3'
          } text-base sm:text-[13px] font-medium leading-tight bg-white border rounded-xl text-[#162332] placeholder:text-slate-400 placeholder:font-normal transition-all duration-150 focus:outline-none ${
            open
              ? 'border-[#8F6D25] ring-2 ring-[#DFC17B]/25 shadow-[0_2px_10px_-4px_rgba(182,143,62,0.28)]'
              : error
                ? 'border-red-500 hover:border-red-600'
                : 'border-slate-200 hover:border-slate-300'
          }`}
        />
        {value && (
          <button
            type="button"
            tabIndex={-1}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              onChange('');
              openMenu();
              inputRef.current?.focus();
            }}
            aria-label={`Clear ${label}`}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-[#162636] hover:bg-slate-100 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {error && <p className="text-[11px] text-red-600 mt-1 leading-tight">{error}</p>}

      {open && (
        <div
          className={`absolute z-[75] ${alignClass} sm:min-w-[296px] max-w-[calc(100vw-1.5rem)] ${
            direction === 'up' ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          }`}
        >
          <div className={direction === 'up' ? 'dav-dropdown-up' : 'dav-dropdown-down'}>
            <div className="bg-white border border-slate-200/95 rounded-xl shadow-[0_24px_56px_-14px_rgba(14,25,36,0.26),0_4px_14px_-4px_rgba(14,25,36,0.08)] overflow-hidden">
              {/* Segmented Scope Filter Bar */}
              <div
                onMouseDown={(e) => e.preventDefault()}
                className="px-2 py-1.5 bg-[#FAFBFD] border-b border-slate-100 flex items-center justify-between gap-2"
              >
                <div className="inline-flex items-center gap-0.5 p-0.5 bg-slate-100/90 rounded-lg min-w-0 overflow-x-auto no-scrollbar">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'international', label: 'International' },
                      { id: 'domestic', label: 'Domestic' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setScope(item.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all whitespace-nowrap shrink-0 ${
                        scope === item.id
                          ? 'bg-white text-[#162636] shadow-xs'
                          : 'text-slate-500 hover:text-[#162636]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <span className="text-[10px] font-mono text-slate-400 tabular-nums whitespace-nowrap shrink-0">
                  {airportCount.toLocaleString()} IATA
                </span>
              </div>

              {suggestions.length > 0 ? (
                <div
                  id={listboxId}
                  role="listbox"
                  aria-label={`${label} airport suggestions`}
                  data-lenis-prevent
                  className="max-h-56 sm:max-h-60 overflow-y-auto overscroll-contain p-1.5 space-y-0.5 dav-scrollbar"
                >
                  {suggestions.map((airport, idx) => {
                    const formatted = `${airport.city} (${airport.code}) — ${airport.country}`;
                    const isSelected = value === formatted;
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={`${airport.code}-${airport.country}`}
                        ref={(el) => {
                          optionRefs.current[idx] = el;
                        }}
                        id={`${listboxId}-opt-${idx}`}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleSelect(formatted)}
                        className={`w-full min-h-[44px] sm:min-h-[38px] text-left px-2.5 py-2 sm:py-1.5 rounded-lg flex items-center justify-between gap-3 transition-colors duration-100 ${
                          isSelected
                            ? 'bg-[#162636]/[0.07] text-[#162636]'
                            : isActive
                              ? 'bg-[#F3F6FA] text-[#162636]'
                              : 'text-[#162332] hover:bg-[#F3F6FA] active:bg-slate-100'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-[13px] font-medium text-[#162332] leading-snug truncate">
                            {renderHighlighted(airport.city, highlightQuery)}
                            <span className="text-slate-400 font-normal">, </span>
                            <span className="text-slate-600 font-normal">
                              {renderHighlighted(airport.country, highlightQuery)}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 leading-tight truncate mt-0.5">
                            {renderHighlighted(airport.airportName, highlightQuery)}
                            <span aria-hidden="true"> · </span>
                            <span>
                              {airport.category === 'domestic' ? 'Domestic' : 'International'}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`font-mono text-xs font-bold tracking-wide tabular-nums ${
                              isSelected || isActive ? 'text-[#162636]' : 'text-slate-600'
                            }`}
                          >
                            {renderHighlighted(airport.code, highlightQuery)}
                          </span>
                          {isSelected && (
                            <Check
                              aria-hidden="true"
                              className="w-3.5 h-3.5 text-[#B68F3E] stroke-[2.5]"
                            />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : !cachedAirportsModule ? (
                <div className="px-3 py-5 text-center">
                  <p className="text-xs text-slate-500">Loading airport directory…</p>
                </div>
              ) : (
                <div className="px-3 py-5 text-center space-y-2">
                  <p className="text-xs text-slate-500">
                    No matching {scope === 'all' ? '' : `${scope} `}airports for “
                    <span className="text-[#162636] font-medium">{value}</span>”.
                  </p>
                  {scope !== 'all' && (
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setScope('all')}
                      className="text-[11px] font-semibold text-[#8F6D25] hover:text-[#162636] transition-colors"
                    >
                      Search across all airports
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
