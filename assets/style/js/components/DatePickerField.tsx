import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, ChevronDown, X } from 'lucide-react';

interface DatePickerFieldProps {
  id?: string;
  value: string; // YYYY-MM-DD or ''
  onChange: (isoDate: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  inputClassName?: string;
  hasError?: boolean;
  required?: boolean;
}

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

const MONTHS_FULL = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const WEEKDAYS_SHORT = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];
const YEARS = Array.from({ length: 11 }, (_, idx) => 2023 + idx);

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoDate(iso: string): Date | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
    return null;
  }
  return dt;
}

export function formatIndonesianDate(iso: string): string {
  const dt = parseIsoDate(iso);
  if (!dt) return '';
  return `${dt.getDate()} ${MONTHS_FULL[dt.getMonth()]} ${dt.getFullYear()}`;
}

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff =
    date.getTime() -
    start.getTime() +
    (start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000;
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function getWeekOfYear(date: Date): number {
  const firstJan = new Date(date.getFullYear(), 0, 1);
  const dayOffset = firstJan.getDay();
  return Math.ceil((getDayOfYear(date) + dayOffset) / 7);
}

function getRelativeDayLabel(date: Date, today: Date): string {
  const a = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const b = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const diffDays = Math.round((a - b) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Hari ini';
  if (diffDays === 1) return 'Besok';
  if (diffDays === -1) return 'Kemarin';
  if (diffDays > 1) return `${diffDays} hari lagi`;
  return `${Math.abs(diffDays)} hari yang lalu`;
}

export const DatePickerField: React.FC<DatePickerFieldProps> = ({
  id,
  value,
  onChange,
  placeholder = 'Pilih Tanggal',
  ariaLabel = 'Pilih Tanggal',
  inputClassName,
  hasError = false,
  required = false,
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);
  const today = useMemo(() => new Date(), []);
  const selectedDate = useMemo(() => parseIsoDate(value), [value]);

  const [isOpen, setIsOpen] = useState(false);
  const [viewYear, setViewYear] = useState(() => (selectedDate ?? today).getFullYear());
  const [viewMonth, setViewMonth] = useState(() => (selectedDate ?? today).getMonth());
  const [popupStyle, setPopupStyle] = useState<React.CSSProperties | null>(null);

  const updatePopupPosition = useCallback(() => {
    const triggerEl = triggerRef.current;
    if (!triggerEl) return;

    const rect = triggerEl.getBoundingClientRect();
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const margin = 12;
    const gap = 8;
    const desiredW = Math.min(viewportW >= 640 ? 330 : 310, viewportW - margin * 2);
    const measuredH = popupRef.current?.offsetHeight || 408;

    let left = viewportW >= 640 ? rect.right - desiredW : rect.left;
    if (left + desiredW > viewportW - margin) {
      left = viewportW - desiredW - margin;
    }
    if (left < margin) {
      left = margin;
    }

    const spaceBelow = viewportH - rect.bottom - margin;
    const spaceAbove = rect.top - margin;

    let top: number;
    if (spaceBelow >= measuredH + gap) {
      top = rect.bottom + gap;
    } else if (spaceAbove >= measuredH + gap) {
      top = rect.top - measuredH - gap;
    } else if (spaceBelow >= spaceAbove) {
      top = Math.min(rect.bottom + gap, Math.max(margin, viewportH - measuredH - margin));
    } else {
      top = margin;
    }

    setPopupStyle({
      position: 'fixed',
      top: Math.round(top),
      left: Math.round(left),
      width: Math.round(desiredW),
      maxHeight: Math.round(viewportH - margin * 2),
      zIndex: 9999,
    });
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) {
      setPopupStyle(null);
      return;
    }
    updatePopupPosition();
    const rafId = window.requestAnimationFrame(updatePopupPosition);
    return () => window.cancelAnimationFrame(rafId);
  }, [isOpen, viewMonth, viewYear, updatePopupPosition]);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        (wrapperRef.current && wrapperRef.current.contains(target)) ||
        (popupRef.current && popupRef.current.contains(target))
      ) {
        return;
      }
      setIsOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    const handleReposition = () => {
      updatePopupPosition();
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('resize', handleReposition);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('resize', handleReposition);
    };
  }, [isOpen, updatePopupPosition]);

  const handleToggle = () => {
    if (!isOpen) {
      const base = selectedDate ?? today;
      setViewYear(base.getFullYear());
      setViewMonth(base.getMonth());
    }
    setIsOpen((prev) => !prev);
  };

  const previewDate = selectedDate ?? today;
  const todayIso = toIsoDate(today);

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstDayOfMonth.getDay(); // 0=MIN .. 6=SAB
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells: Array<{
      date: Date;
      iso: string;
      day: number;
      inCurrentMonth: boolean;
    }> = [];

    for (let i = startWeekday - 1; i >= 0; i--) {
      const d = new Date(viewYear, viewMonth - 1, daysInPrevMonth - i);
      cells.push({ date: d, iso: toIsoDate(d), day: d.getDate(), inCurrentMonth: false });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(viewYear, viewMonth, day);
      cells.push({ date: d, iso: toIsoDate(d), day, inCurrentMonth: true });
    }
    const remaining = 42 - cells.length;
    for (let day = 1; day <= remaining; day++) {
      const d = new Date(viewYear, viewMonth + 1, day);
      cells.push({ date: d, iso: toIsoDate(d), day, inCurrentMonth: false });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const handleSelectDate = (date: Date) => {
    onChange(toIsoDate(date));
    setViewYear(date.getFullYear());
    setViewMonth(date.getMonth());
    setIsOpen(false);
  };

  const handlePickToday = () => {
    handleSelectDate(today);
  };

  const baseTriggerClass =
    inputClassName ||
    'w-full px-4 py-3 rounded-xl bg-white border text-sm focus:outline-none';

  const borderStateClass = hasError
    ? 'border-red-500 focus:border-red-600'
    : isOpen
      ? 'border-clay'
      : 'border-atelier focus:border-clay';

  const calendarDialog =
    isOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={popupRef}
            role="dialog"
            aria-label="Kalender pemilih tanggal"
            style={
              popupStyle ?? {
                position: 'fixed',
                top: -9999,
                left: -9999,
                width: 330,
                zIndex: 9999,
              }
            }
            className="rounded-2xl bg-white border border-atelier shadow-[0_24px_60px_rgba(30,27,24,0.22)] overflow-y-auto text-espresso"
          >
          {/* Header summary matching reference calendar */}
          <div className="px-5 py-4 border-b border-atelier/80 bg-canvas flex items-center gap-4">
            <div className="text-center pr-4 border-r border-atelier/80 shrink-0 min-w-[54px]">
              <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-clay">
                {WEEKDAYS_SHORT[previewDate.getDay()]}
              </div>
              <div className="text-[32px] font-bold leading-none tracking-tight text-espresso mt-0.5 tabular-nums">
                {previewDate.getDate()}
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-base font-bold text-espresso leading-tight">
                {MONTHS_FULL[previewDate.getMonth()]} {previewDate.getFullYear()}
              </div>
              <div className="text-[11px] text-taupe mt-1 leading-snug tabular-nums">
                Hari {getDayOfYear(previewDate)}, Minggu {getWeekOfYear(previewDate)}
              </div>
              <div className="text-[11px] text-taupe leading-snug">
                {getRelativeDayLabel(previewDate, today)}
              </div>
            </div>
          </div>

          {/* Month / Year dropdowns + Today button */}
          <div className="px-4 py-3 flex items-center justify-between gap-2 border-b border-atelier/60 bg-white">
            <div className="flex items-center gap-2">
              <div className="relative">
                <select
                  aria-label="Pilih bulan"
                  value={viewMonth}
                  onChange={(e) => setViewMonth(Number(e.target.value))}
                  className="appearance-none pl-2.5 pr-6 py-1.5 rounded-lg bg-canvas border border-atelier text-xs font-semibold text-espresso focus:outline-none focus:border-clay cursor-pointer"
                >
                  {MONTHS_SHORT.map((m, idx) => (
                    <option key={m} value={idx}>
                      {m}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3 h-3 text-taupe pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
              </div>

              <div className="relative">
                <select
                  aria-label="Pilih tahun"
                  value={viewYear}
                  onChange={(e) => setViewYear(Number(e.target.value))}
                  className="appearance-none pl-2.5 pr-6 py-1.5 rounded-lg bg-canvas border border-atelier text-xs font-semibold text-espresso tabular-nums focus:outline-none focus:border-clay cursor-pointer"
                >
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3 h-3 text-taupe pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <button
              type="button"
              onClick={handlePickToday}
              className="px-2.5 py-1.5 rounded-lg bg-canvas hover:bg-espresso hover:text-white border border-atelier text-xs font-semibold text-espresso transition-colors cursor-pointer whitespace-nowrap"
            >
              Hari Ini
            </button>
          </div>

          {/* Weekday headers */}
          <div className="px-3 pt-3 pb-1 grid grid-cols-7 text-center">
            {WEEKDAYS_SHORT.map((day) => (
              <span
                key={day}
                className="text-[10px] font-semibold tracking-[0.04em] text-taupe"
              >
                {day}
              </span>
            ))}
          </div>

          {/* Calendar day grid */}
          <div className="px-3 pb-3.5 grid grid-cols-7 gap-y-1 text-center">
            {calendarCells.map((cell) => {
              const isSelected = value === cell.iso;
              const isToday = todayIso === cell.iso;
              const isSunday = cell.date.getDay() === 0;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => handleSelectDate(cell.date)}
                  className={`relative mx-auto w-9 h-9 rounded-lg text-xs font-semibold tabular-nums flex items-center justify-center transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-clay/10 border-2 border-clay text-espresso'
                      : isToday
                        ? 'bg-linen border border-atelier text-clay'
                        : cell.inCurrentMonth
                          ? isSunday
                            ? 'text-clay hover:bg-linen'
                            : 'text-espresso hover:bg-linen'
                          : 'text-taupe/45 hover:bg-canvas'
                  }`}
                >
                  {isToday && !isSelected && (
                    <span
                      aria-hidden="true"
                      className="w-1 h-1 rounded-full bg-clay absolute top-1 left-1"
                    />
                  )}
                  {cell.day}
                </button>
              );
            })}
          </div>
        </div>,
          document.body
        )
      : null;

  return (
    <div ref={wrapperRef} className="relative w-full">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        onClick={handleToggle}
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-invalid={hasError}
        aria-required={required}
        className={`${baseTriggerClass} ${borderStateClass} flex items-center justify-between gap-2 text-left cursor-pointer transition-colors`}
      >
        <span className={value ? 'text-espresso truncate' : 'text-taupe/65 truncate'}>
          {value ? formatIndonesianDate(value) : placeholder}
        </span>
        <span className="flex items-center gap-1.5 shrink-0">
          {value && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Hapus tanggal"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  onChange('');
                }
              }}
              className="p-0.5 rounded-full text-taupe hover:text-espresso hover:bg-linen transition-colors"
            >
              <X className="w-3.5 h-3.5" strokeWidth={2} />
            </span>
          )}
          <Calendar className="w-4 h-4 text-clay" strokeWidth={1.8} />
        </span>
      </button>

      {calendarDialog}
    </div>
  );
};
