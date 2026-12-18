import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent
} from 'react';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNexusTheme } from '../theme/hooks';
import { hexToRgba } from '../theme/tokens';
import type { NexusDatePickerProps } from '../types';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] as const;
const ERROR_COLOR = '#FF4D6D';
const POPOVER_WIDTH = 264;
const POPOVER_HEIGHT = 292;

interface CalendarCell {
  date: Date;
  iso: string;
  inMonth: boolean;
}

interface PopoverPosition {
  left: number;
  width: number;
  placement: 'above' | 'below';
  top?: number;
  bottom?: number;
}

const pad2 = (value: number): string => String(value).padStart(2, '0');

function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function todayLocalDate(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function parseIsoDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

function isOutOfRange(iso: string, min?: string, max?: string): boolean {
  if (min && iso < min) return true;
  if (max && iso > max) return true;
  return false;
}

function formatDisplayDate(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(date);
}

function formatMonthLabel(year: number, month: number): string {
  return new Intl.DateTimeFormat('en-GB', {
    month: 'long',
    year: 'numeric'
  }).format(new Date(year, month, 1));
}

function formatDayLabel(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(date);
}

function buildMonthCells(year: number, month: number): CalendarCell[] {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const start = new Date(year, month, 1 - offset);
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate() + index
    );
    return {
      date,
      iso: toIsoDate(date),
      inMonth: date.getMonth() === month
    };
  });
}

export function NexusDatePicker({
  id,
  value,
  onChange,
  label,
  invalid = false,
  active = false,
  required = false,
  describedBy,
  min,
  max,
  placeholder = 'Select date',
  className
}: NexusDatePickerProps) {
  const { tokens } = useNexusTheme();
  const generatedId = useId();
  const triggerId = id ?? `${generatedId}-trigger`;
  const calendarId = `${triggerId}-calendar`;

  const parsedValue = parseIsoDate(value);
  const selectedIso = parsedValue ? toIsoDate(parsedValue) : null;
  const [todayIso] = useState(() => toIsoDate(todayLocalDate()));
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(
    () => (parseIsoDate(value) ?? todayLocalDate()).getFullYear()
  );
  const [viewMonth, setViewMonth] = useState(
    () => (parseIsoDate(value) ?? todayLocalDate()).getMonth()
  );
  const [focusedIso, setFocusedIso] = useState(
    () => selectedIso ?? todayIso
  );
  const [position, setPosition] = useState<PopoverPosition | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const viewportWidth = window.innerWidth || 1024;
    const viewportHeight = window.innerHeight || 768;
    const width = Math.min(POPOVER_WIDTH, Math.max(232, viewportWidth - 16));
    const spaceBelow = viewportHeight - rect.bottom;
    const placeAbove = spaceBelow < POPOVER_HEIGHT && rect.top > spaceBelow;
    const left = Math.max(8, Math.min(rect.left, viewportWidth - width - 8));

    setPosition(
      placeAbove
        ? {
            left,
            width,
            placement: 'above',
            bottom: Math.max(8, viewportHeight - rect.top + 6)
          }
        : {
            left,
            width,
            placement: 'below',
            top: rect.bottom + 6
          }
    );
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();

    const handleViewportChange = () => updatePosition();
    const handlePointerDown = (event: Event) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open || !position) return;
    const target = popoverRef.current?.querySelector<HTMLButtonElement>(
      `[data-date="${focusedIso}"]`
    );
    target?.focus();
  }, [open, position, focusedIso, viewYear, viewMonth]);

  const openPicker = () => {
    const parsed = parseIsoDate(value);
    const base = parsed ?? todayLocalDate();
    setViewYear(base.getFullYear());
    setViewMonth(base.getMonth());
    setFocusedIso(parsed ? toIsoDate(parsed) : todayIso);
    setOpen(true);
  };

  const commitDate = (iso: string) => {
    setFocusedIso(iso);
    onChange(iso);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const clearDate = () => {
    setFocusedIso(todayIso);
    onChange('');
    setOpen(false);
    triggerRef.current?.focus();
  };

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const moveDayFocus = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    nextDate: Date
  ) => {
    event.preventDefault();
    const nextIso = toIsoDate(nextDate);
    if (isOutOfRange(nextIso, min, max)) return;
    setFocusedIso(nextIso);
    setViewYear(nextDate.getFullYear());
    setViewMonth(nextDate.getMonth());
  };

  const handleDayKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    cell: CalendarCell
  ) => {
    const year = cell.date.getFullYear();
    const month = cell.date.getMonth();
    const day = cell.date.getDate();
    const weekOffset = (cell.date.getDay() + 6) % 7;

    switch (event.key) {
      case 'ArrowLeft':
        moveDayFocus(event, new Date(year, month, day - 1));
        break;
      case 'ArrowRight':
        moveDayFocus(event, new Date(year, month, day + 1));
        break;
      case 'ArrowUp':
        moveDayFocus(event, new Date(year, month, day - 7));
        break;
      case 'ArrowDown':
        moveDayFocus(event, new Date(year, month, day + 7));
        break;
      case 'Home':
        moveDayFocus(event, new Date(year, month, day - weekOffset));
        break;
      case 'End':
        moveDayFocus(event, new Date(year, month, day + (6 - weekOffset)));
        break;
      case 'PageUp':
        moveDayFocus(
          event,
          new Date(year, month - (event.shiftKey ? 12 : 1), day)
        );
        break;
      case 'PageDown':
        moveDayFocus(
          event,
          new Date(year, month + (event.shiftKey ? 12 : 1), day)
        );
        break;
      default:
        break;
    }
  };

  const cells = buildMonthCells(viewYear, viewMonth);
  const todayDisabled = isOutOfRange(todayIso, min, max);
  const borderColor = invalid
    ? ERROR_COLOR
    : active || open
      ? tokens.accentBorder
      : tokens.border;
  const triggerStyle: CSSProperties = {
    backgroundColor: tokens.inputBg,
    borderColor,
    color: parsedValue ? tokens.textPrimary : tokens.textMuted,
    boxShadow: invalid
      ? `0 0 0 1px ${hexToRgba(ERROR_COLOR, 0.35)}`
      : open
        ? `0 0 0 1px ${tokens.accentBorder}`
        : 'none'
  };

  return (
    <>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? calendarId : undefined}
        aria-invalid={invalid}
        aria-required={required || undefined}
        aria-describedby={describedBy}
        data-invalid={invalid ? 'true' : 'false'}
        onClick={() => {
          if (open) {
            setOpen(false);
          } else {
            openPicker();
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' && !open) {
            event.preventDefault();
            openPicker();
          } else if (event.key === 'Escape' && open) {
            event.preventDefault();
            setOpen(false);
          }
        }}
        className={`nexus-date-trigger flex w-full items-center gap-2 rounded-md border px-2.5 py-1.5 text-left text-[11px] outline-none transition-colors ${className ?? ''}`}
        style={triggerStyle}
      >
        <CalendarDays
          size={13}
          strokeWidth={1.5}
          className="shrink-0"
          style={{
            color: invalid
              ? ERROR_COLOR
              : active || open
                ? tokens.accent
                : tokens.textSecondary
          }}
        />
        <span className="min-w-0 flex-1 truncate">
          {parsedValue ? formatDisplayDate(parsedValue) : placeholder}
        </span>
        <ChevronDown
          size={11}
          strokeWidth={1.5}
          className={`shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          style={{ color: tokens.textMuted }}
        />
      </button>

      {open && position && (
        <div
          ref={popoverRef}
          id={calendarId}
          role="dialog"
          aria-label={`${label} calendar`}
          className="rounded-lg border p-2"
          style={{
            position: 'fixed',
            left: position.left,
            width: position.width,
            ...(position.placement === 'above'
              ? { bottom: position.bottom }
              : { top: position.top }),
            zIndex: 80,
            backgroundColor: tokens.panelBg,
            borderColor: tokens.border,
            boxShadow: tokens.windowShadow
          }}
        >
          <div className="flex items-center justify-between gap-1 pb-1.5">
            <button
              type="button"
              aria-label="Previous month"
              title="Previous month"
              onClick={() => shiftMonth(-1)}
              className="flex h-6 w-6 items-center justify-center rounded border-0 bg-transparent transition-opacity hover:opacity-70"
              style={{ color: tokens.textSecondary }}
            >
              <ChevronLeft size={12} strokeWidth={1.5} />
            </button>
            <div
              className="text-[11px] font-medium"
              style={{ color: tokens.textPrimary }}
            >
              {formatMonthLabel(viewYear, viewMonth)}
            </div>
            <button
              type="button"
              aria-label="Next month"
              title="Next month"
              onClick={() => shiftMonth(1)}
              className="flex h-6 w-6 items-center justify-center rounded border-0 bg-transparent transition-opacity hover:opacity-70"
              style={{ color: tokens.textSecondary }}
            >
              <ChevronRight size={12} strokeWidth={1.5} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-0.5 pb-1">
            {WEEKDAYS.map((weekday) => (
              <div
                key={weekday}
                className="text-center text-[8px] uppercase tracking-wide"
                style={{ color: tokens.textMuted }}
              >
                {weekday}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5">
            {cells.map((cell) => {
              const isSelected = selectedIso === cell.iso;
              const isToday = todayIso === cell.iso;
              const isFocused = focusedIso === cell.iso;
              const isDisabled = isOutOfRange(cell.iso, min, max);
              return (
                <button
                  key={cell.iso}
                  type="button"
                  data-date={cell.iso}
                  aria-label={formatDayLabel(cell.date)}
                  aria-pressed={isSelected}
                  aria-current={isToday ? 'date' : undefined}
                  disabled={isDisabled}
                  onClick={() => commitDate(cell.iso)}
                  onFocus={() => setFocusedIso(cell.iso)}
                  onKeyDown={(event) => handleDayKeyDown(event, cell)}
                  className="flex h-7 items-center justify-center rounded font-mono text-[10px] tabular-nums transition-colors outline-none"
                  style={{
                    backgroundColor: isSelected
                      ? tokens.accent
                      : isFocused && !isDisabled
                        ? tokens.accentSoft
                        : 'transparent',
                    color: isDisabled
                      ? tokens.textMuted
                      : isSelected
                        ? '#FFFFFF'
                        : cell.inMonth
                          ? tokens.textPrimary
                          : tokens.textMuted,
                    opacity: isDisabled ? 0.35 : 1,
                    border:
                      isToday && !isSelected
                        ? `1px solid ${tokens.accentBorder}`
                        : '1px solid transparent',
                    boxShadow: isFocused
                      ? `0 0 0 1px ${tokens.accentBorder}`
                      : 'none',
                    cursor: isDisabled ? 'not-allowed' : 'pointer'
                  }}
                >
                  {cell.date.getDate()}
                </button>
              );
            })}
          </div>

          <div
            className="mt-1 flex items-center justify-between gap-2 border-t pt-1.5"
            style={{ borderColor: tokens.borderSubtle }}
          >
            <button
              type="button"
              disabled={todayDisabled}
              onClick={() => commitDate(todayIso)}
              className="rounded border px-2 py-0.5 text-[9px] transition-opacity hover:opacity-80"
              style={{
                backgroundColor: tokens.surfaceSubtle,
                borderColor: tokens.borderSubtle,
                color: tokens.textSecondary,
                opacity: todayDisabled ? 0.4 : 1
              }}
            >
              Today
            </button>
            <button
              type="button"
              onClick={clearDate}
              className="rounded border-0 bg-transparent px-2 py-0.5 text-[9px] transition-opacity hover:opacity-80"
              style={{ color: tokens.textMuted }}
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </>
  );
}
