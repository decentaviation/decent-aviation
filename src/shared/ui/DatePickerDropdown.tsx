import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  computeDropdownPlacement,
  isMobileViewport,
  type DropdownAlign,
  type DropdownDirection,
} from '../../shared/lib/dropdownPlacement.ts';

interface DatePickerDropdownProps {
  id?: string;
  value: string; // YYYY-MM-DD or ''
  onChange: (isoDate: string) => void;
  minDate?: string; // YYYY-MM-DD
  maxDate?: string; // YYYY-MM-DD
  placeholder?: string;
  title?: string;
  ariaLabel?: string;
  error?: boolean;
  disabled?: boolean;
  align?: DropdownAlign;
  compactDisplay?: boolean;
  rangeStart?: string; // Optional paired start YYYY-MM-DD for range tint
  rangeEnd?: string; // Optional paired end YYYY-MM-DD for range tint
  rangeUnit?: 'days' | 'nights';
  quickPresets?: { label: string; daysFromBase: number }[];
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const CALENDAR_HEADERS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function parseIso(iso?: string): { y: number; m: number; d: number } | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || m < 1 || m > 12 || d < 1 || d > 31) return null;
  return { y, m: m - 1, d };
}

function toIso(y: number, m: number, d: number): string {
  const dt = new Date(y, m, d);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function getTodayIso(): string {
  const now = new Date();
  return toIso(now.getFullYear(), now.getMonth(), now.getDate());
}

export function addDaysIso(baseIso: string, deltaDays: number): string {
  const p = parseIso(baseIso);
  if (!p) return baseIso;
  return toIso(p.y, p.m, p.d + deltaDays);
}

function diffDaysIso(startIso: string, endIso: string): number {
  const a = parseIso(startIso);
  const b = parseIso(endIso);
  if (!a || !b) return 0;
  const utcA = Date.UTC(a.y, a.m, a.d);
  const utcB = Date.UTC(b.y, b.m, b.d);
  return Math.round((utcB - utcA) / 86400000);
}

function formatTriggerDate(iso: string, compact: boolean): string {
  const p = parseIso(iso);
  if (!p) return '';
  const dt = new Date(p.y, p.m, p.d);
  if (compact) {
    return `${p.d} ${MONTH_SHORT[p.m]}`;
  }
  const dayName = WEEKDAY_SHORT[dt.getDay()];
  return `${dayName}, ${p.d} ${MONTH_SHORT[p.m]} ${p.y}`;
}

export const DatePickerDropdown = React.memo(function DatePickerDropdown({
  id,
  value,
  onChange,
  minDate,
  maxDate,
  placeholder = 'Select date',
  title = 'Select date',
  ariaLabel,
  error = false,
  disabled = false,
  align = 'left',
  compactDisplay = false,
  rangeStart,
  rangeEnd,
  rangeUnit = 'days',
  quickPresets,
}: DatePickerDropdownProps) {
  const autoId = useId();
  const triggerId = id ?? `dav-date-${autoId}`;
  const dialogId = `${triggerId}-calendar`;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);

  const todayIso = useMemo(() => getTodayIso(), []);
  const effectiveMin = minDate ?? '';
  const effectiveMax = maxDate ?? '';

  const [open, setOpen] = useState(false);
  const [mobileSheet, setMobileSheet] = useState(false);
  const [direction, setDirection] = useState<DropdownDirection>('down');
  const [resolvedAlign, setResolvedAlign] = useState<DropdownAlign>(align);
  const [pickerMode, setPickerMode] = useState<'days' | 'months'>('days');
  const [hoverIso, setHoverIso] = useState<string | null>(null);
  const [viewYear, setViewYear] = useState<number>(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(() => new Date().getMonth());

  const getInitialView = useCallback(() => {
    const parsed = parseIso(value) ?? parseIso(minDate) ?? parseIso(todayIso);
    if (parsed) return { y: parsed.y, m: parsed.m };
    const now = new Date();
    return { y: now.getFullYear(), m: now.getMonth() };
  }, [minDate, todayIso, value]);

  const updatePlacement = useCallback(() => {
    const isMobile = isMobileViewport();
    setMobileSheet(isMobile);
    if (!isMobile) {
      const next = computeDropdownPlacement(triggerRef.current, {
        estimatedHeight: 336,
        estimatedWidth: 296,
        preferredAlign: align,
      });
      setDirection(next.direction);
      setResolvedAlign(next.align);
    }
  }, [align]);

  const openCalendar = useCallback(() => {
    if (disabled) return;
    const init = getInitialView();
    setViewYear(init.y);
    setViewMonth(init.m);
    setPickerMode('days');
    setHoverIso(null);
    updatePlacement();
    setOpen(true);
  }, [disabled, getInitialView, updatePlacement]);

  const closeCalendar = useCallback((restoreFocus = false) => {
    setOpen(false);
    setHoverIso(null);
    setPickerMode('days');
    if (restoreFocus) {
      window.requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }, []);

  const isDateDisabled = useCallback(
    (iso: string) => {
      if (effectiveMin && iso < effectiveMin) return true;
      if (effectiveMax && iso > effectiveMax) return true;
      return false;
    },
    [effectiveMax, effectiveMin]
  );

  const selectIso = useCallback(
    (iso: string) => {
      if (isDateDisabled(iso)) return;
      onChange(iso);
      closeCalendar(true);
    },
    [closeCalendar, isDateDisabled, onChange]
  );

  // Close on outside pointerdown & Escape, reposition on resize
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (containerRef.current?.contains(target)) return;
      if (sheetRef.current?.contains(target)) return;
      closeCalendar(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeCalendar(true);
      } else if (e.key === 'PageUp') {
        e.preventDefault();
        setViewMonth((m) => {
          if (m === 0) {
            setViewYear((y) => y - 1);
            return 11;
          }
          return m - 1;
        });
      } else if (e.key === 'PageDown') {
        e.preventDefault();
        setViewMonth((m) => {
          if (m === 11) {
            setViewYear((y) => y + 1);
            return 0;
          }
          return m + 1;
        });
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('resize', updatePlacement, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('resize', updatePlacement);
    };
  }, [closeCalendar, open, updatePlacement]);

  const minParsed = useMemo(() => parseIso(effectiveMin), [effectiveMin]);
  const maxParsed = useMemo(() => parseIso(effectiveMax), [effectiveMax]);

  const canGoPrevMonth = useMemo(() => {
    if (!minParsed) return true;
    return viewYear > minParsed.y || (viewYear === minParsed.y && viewMonth > minParsed.m);
  }, [minParsed, viewMonth, viewYear]);

  const canGoNextMonth = useMemo(() => {
    if (!maxParsed) return true;
    return viewYear < maxParsed.y || (viewYear === maxParsed.y && viewMonth < maxParsed.m);
  }, [maxParsed, viewMonth, viewYear]);

  const stepMonth = (delta: number) => {
    if (delta < 0 && !canGoPrevMonth) return;
    if (delta > 0 && !canGoNextMonth) return;
    const dt = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(dt.getFullYear());
    setViewMonth(dt.getMonth());
  };

  // Build Monday-first grid cells (35 or 42 cells for clean balanced rows)
  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstOfMonth.getDay() + 6) % 7; // Mon = 0 ... Sun = 6
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const totalNeeded = startOffset + daysInMonth;
    const cellCount = totalNeeded <= 35 ? 35 : 42;

    const cells: { iso: string; day: number; inCurrentMonth: boolean }[] = [];
    for (let i = 0; i < cellCount; i += 1) {
      const dayNum = i - startOffset + 1;
      const dt = new Date(viewYear, viewMonth, dayNum);
      cells.push({
        iso: toIso(dt.getFullYear(), dt.getMonth(), dt.getDate()),
        day: dt.getDate(),
        inCurrentMonth: dt.getMonth() === viewMonth,
      });
    }
    return cells;
  }, [viewMonth, viewYear]);

  // Compute live visual range (either confirmed start↔end or preview while hovering)
  const previewRange = useMemo(() => {
    const a = rangeStart || '';
    const b = rangeEnd || '';
    if (a && b && b >= a) {
      return { start: a, end: b, isPreview: false };
    }
    if (a && !b && hoverIso && hoverIso >= a && !isDateDisabled(hoverIso)) {
      return { start: a, end: hoverIso, isPreview: true };
    }
    if (!a && b && hoverIso && hoverIso <= b && !isDateDisabled(hoverIso)) {
      return { start: hoverIso, end: b, isPreview: true };
    }
    return null;
  }, [hoverIso, isDateDisabled, rangeEnd, rangeStart]);

  const spanCount = useMemo(() => {
    if (!previewRange) return 0;
    const diff = diffDaysIso(previewRange.start, previewRange.end);
    if (diff < 0) return 0;
    return rangeUnit === 'nights' ? diff : diff + 1;
  }, [previewRange, rangeUnit]);

  const presetBase = effectiveMin && effectiveMin > todayIso ? effectiveMin : todayIso;
  const presets = quickPresets ?? [
    { label: 'Today', daysFromBase: 0 },
    { label: '+1 wk', daysFromBase: 7 },
    { label: '+2 wks', daysFromBase: 14 },
  ];

  const desktopAlignClass =
    resolvedAlign === 'right'
      ? 'right-0'
      : resolvedAlign === 'center'
        ? 'left-1/2 -translate-x-1/2'
        : 'left-0';

  const formattedValue = value ? formatTriggerDate(value, compactDisplay) : '';

  const calendarInner = (
    <div
      id={dialogId}
      role="dialog"
      aria-label={title || ariaLabel || 'Choose date'}
      data-lenis-prevent
      className="bg-white border border-slate-200/95 rounded-2xl sm:rounded-xl shadow-[0_24px_56px_-14px_rgba(14,25,36,0.26),0_4px_14px_-4px_rgba(14,25,36,0.08)] overflow-hidden select-none"
    >
      {/* Mobile Sheet Header */}
      {mobileSheet && (
        <div className="px-4 py-3 bg-[#FAFBFD] border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[#162636] truncate">{title}</div>
            <div className="text-[11px] text-slate-500">
              {value ? formatTriggerDate(value, false) : 'Tap a date below'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => closeCalendar(true)}
            aria-label="Close calendar"
            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-[#162636] hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Month / Year Navigation Header */}
      <div className="px-3 py-2.5 bg-[#FAFBFD] border-b border-slate-100 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => (pickerMode === 'months' ? setViewYear((y) => y - 1) : stepMonth(-1))}
          disabled={
            pickerMode === 'months'
              ? Boolean(minParsed && viewYear <= minParsed.y)
              : !canGoPrevMonth
          }
          aria-label={pickerMode === 'months' ? 'Previous year' : 'Previous month'}
          className="w-8 h-8 rounded-lg border border-slate-200/80 bg-white text-[#162636] hover:border-slate-300 hover:bg-[#F3F6FA] disabled:opacity-35 disabled:cursor-not-allowed inline-flex items-center justify-center transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setPickerMode((m) => (m === 'days' ? 'months' : 'days'))}
          aria-label="Toggle month and year selector"
          className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg text-[13px] font-semibold text-[#162636] hover:bg-white hover:shadow-xs border border-transparent hover:border-slate-200/80 transition-all"
        >
          <span>
            {pickerMode === 'months'
              ? `${viewYear}`
              : `${MONTH_NAMES[viewMonth]} ${viewYear}`}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={`w-3.5 h-3.5 text-slate-600 transition-transform duration-150 ${
              pickerMode === 'months' ? 'rotate-180 text-[#8F6D25]' : ''
            }`}
          />
        </button>

        <button
          type="button"
          onClick={() => (pickerMode === 'months' ? setViewYear((y) => y + 1) : stepMonth(1))}
          disabled={
            pickerMode === 'months'
              ? Boolean(maxParsed && viewYear >= maxParsed.y)
              : !canGoNextMonth
          }
          aria-label={pickerMode === 'months' ? 'Next year' : 'Next month'}
          className="w-8 h-8 rounded-lg border border-slate-200/80 bg-white text-[#162636] hover:border-slate-300 hover:bg-[#F3F6FA] disabled:opacity-35 disabled:cursor-not-allowed inline-flex items-center justify-center transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Body: Month Grid OR Day Grid */}
      {pickerMode === 'months' ? (
        <div className="p-3 grid grid-cols-3 gap-1.5">
          {MONTH_SHORT.map((label, mIdx) => {
            const monthDisabled =
              Boolean(
                minParsed &&
                  (viewYear < minParsed.y || (viewYear === minParsed.y && mIdx < minParsed.m))
              ) ||
              Boolean(
                maxParsed &&
                  (viewYear > maxParsed.y || (viewYear === maxParsed.y && mIdx > maxParsed.m))
              );
            const isCurrentView = mIdx === viewMonth;
            return (
              <button
                key={label}
                type="button"
                disabled={monthDisabled}
                onClick={() => {
                  setViewMonth(mIdx);
                  setPickerMode('days');
                }}
                className={`h-10 rounded-lg text-xs font-semibold transition-colors ${
                  isCurrentView
                    ? 'bg-[#162636] text-white'
                    : monthDisabled
                      ? 'text-slate-300 cursor-not-allowed'
                      : 'text-[#162332] hover:bg-[#F3F6FA] hover:text-[#162636]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="p-2.5 sm:p-3">
          {/* Weekday labels */}
          <div className="grid grid-cols-7 mb-1">
            {CALENDAR_HEADERS.map((wd) => (
              <div
                key={wd}
                className="h-7 flex items-center justify-center text-[11px] font-semibold text-slate-600"
              >
                {wd}
              </div>
            ))}
          </div>

          {/* Days grid */}
          <div
            className="grid grid-cols-7 gap-y-0.5"
            onMouseLeave={() => setHoverIso(null)}
          >
            {calendarCells.map((cell) => {
              const disabledDay = isDateDisabled(cell.iso);
              const isSelected = value === cell.iso;
              const isToday = cell.iso === todayIso;
              const isRangeStart = previewRange?.start === cell.iso;
              const isRangeEnd = previewRange?.end === cell.iso;
              const isInRange = Boolean(
                previewRange && cell.iso > previewRange.start && cell.iso < previewRange.end
              );
              const isPairedAnchor =
                !isSelected &&
                ((rangeStart && cell.iso === rangeStart) ||
                  (rangeEnd && cell.iso === rangeEnd));

              return (
                <div
                  key={cell.iso}
                  className={`flex items-center justify-center ${
                    isInRange
                      ? 'bg-[#DFC17B]/15'
                      : isRangeStart && previewRange && previewRange.end > previewRange.start
                        ? 'bg-gradient-to-r from-transparent via-[#DFC17B]/15 to-[#DFC17B]/15 rounded-l-lg'
                        : isRangeEnd && previewRange && previewRange.end > previewRange.start
                          ? 'bg-gradient-to-l from-transparent via-[#DFC17B]/15 to-[#DFC17B]/15 rounded-r-lg'
                          : ''
                  }`}
                >
                  <button
                    type="button"
                    disabled={disabledDay}
                    aria-label={formatTriggerDate(cell.iso, false)}
                    aria-pressed={isSelected}
                    onMouseEnter={() => {
                      if (!disabledDay) setHoverIso(cell.iso);
                    }}
                    onClick={() => selectIso(cell.iso)}
                    className={`relative w-full h-10 sm:h-8.5 rounded-lg text-xs font-mono tabular-nums transition-all duration-100 flex items-center justify-center ${
                      isSelected
                        ? 'bg-[#162636] text-white font-bold shadow-xs ring-2 ring-[#DEC17E]/80 ring-offset-1'
                        : isPairedAnchor
                          ? 'bg-[#8F6D25] text-white font-bold'
                          : disabledDay
                            ? 'text-slate-300 cursor-not-allowed'
                            : !cell.inCurrentMonth
                              ? 'text-slate-600 hover:bg-[#F3F6FA] hover:text-[#162636]'
                              : isInRange
                                ? 'text-[#162636] font-semibold hover:bg-[#DFC17B]/25'
                                : isToday
                                  ? 'text-[#162636] font-bold bg-[#DEC17E]/15 hover:bg-[#DEC17E]/25'
                                  : 'text-[#162332] font-medium hover:bg-[#F3F6FA] hover:text-[#162636]'
                    }`}
                  >
                    <span>{cell.day}</span>
                    {isToday && !isSelected && !isPairedAnchor && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-1 w-1 h-1 rounded-full bg-[#B68F3E]"
                      />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Footer Quick Presets & Span Readout */}
      <div className="px-3 py-2 bg-[#FAFBFD] border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-1 min-w-0 overflow-x-auto no-scrollbar">
          {presets.map((preset) => {
            const targetIso =
              preset.daysFromBase === 0 && !isDateDisabled(todayIso)
                ? todayIso
                : addDaysIso(presetBase, preset.daysFromBase);
            if (isDateDisabled(targetIso)) return null;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => selectIso(targetIso)}
                className="px-2 py-1 rounded-md text-[11px] font-semibold text-slate-600 hover:text-[#162636] hover:bg-white border border-transparent hover:border-slate-200 transition-colors whitespace-nowrap shrink-0"
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {spanCount > 0 && previewRange && previewRange.end > previewRange.start && (
            <span className="font-mono text-[11px] font-semibold text-[#8F6D25] tabular-nums whitespace-nowrap">
              {spanCount} {spanCount === 1 ? rangeUnit.slice(0, -1) : rangeUnit}
            </span>
          )}
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange('');
                closeCalendar(true);
              }}
              className="text-[11px] font-semibold text-slate-500 hover:text-red-600 transition-colors whitespace-nowrap"
            >
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div ref={containerRef} className={`relative min-w-0 ${open ? 'z-[70]' : ''}`}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        aria-label={ariaLabel ?? title}
        onClick={() => (open ? closeCalendar(false) : openCalendar())}
        className={`group w-full min-w-0 max-w-full h-11 sm:h-[38px] ${
          compactDisplay ? 'px-2.5' : 'px-3'
        } text-base sm:text-[13px] leading-tight bg-white border rounded-xl text-left flex items-center justify-between gap-1.5 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC17B]/70 focus-visible:border-[#8F6D25] disabled:opacity-55 disabled:cursor-not-allowed ${
          open
            ? 'border-[#8F6D25] ring-2 ring-[#DFC17B]/25 shadow-[0_2px_10px_-4px_rgba(182,143,62,0.28)]'
            : error
              ? 'border-red-500 hover:border-red-600'
              : 'border-slate-200 hover:border-slate-300'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 flex-1">
          <Calendar
            aria-hidden="true"
            className={`w-3.5 h-3.5 shrink-0 transition-colors ${
              open ? 'text-[#8F6D25]' : value ? 'text-[#162636]' : 'text-slate-600 group-hover:text-slate-500'
            }`}
          />
          <span
            className={`truncate tabular-nums ${
              value ? 'text-[#162332] font-medium' : 'text-slate-600 font-normal'
            }`}
          >
            {value ? formattedValue : placeholder}
          </span>
        </span>
        {!compactDisplay && (
          <ChevronDown
            aria-hidden="true"
            className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ease-out ${
              open ? 'rotate-180 text-[#162636]' : 'text-slate-600 group-hover:text-slate-600'
            }`}
          />
        )}
      </button>

      {open &&
        (mobileSheet && typeof document !== 'undefined'
          ? createPortal(
              <div className="fixed inset-0 z-[100] flex items-end justify-center sm:hidden">
                <div
                  className="fixed inset-0 bg-[#0D1822]/45 backdrop-blur-[1px] dav-backdrop-fade"
                  onClick={() => closeCalendar(false)}
                  aria-hidden="true"
                />
                <div
                  ref={sheetRef}
                  className="relative z-10 w-full max-w-md px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] dav-sheet-up"
                >
                  {calendarInner}
                </div>
              </div>,
              document.body
            )
          : (
              <div
                className={`absolute z-[75] w-[296px] max-w-[calc(100vw-1.5rem)] ${desktopAlignClass} ${
                  direction === 'up' ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
                }`}
              >
                <div className={direction === 'up' ? 'dav-dropdown-up' : 'dav-dropdown-down'}>
                  {calendarInner}
                </div>
              </div>
            ))}
    </div>
  );
});
