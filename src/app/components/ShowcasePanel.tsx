import { useEffect, useRef } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  RefreshCw,
  UploadCloud
} from 'lucide-react';
import { useNexusTheme } from '../../nexus/theme/hooks';
import { NexusPanel } from '../../nexus/layout/NexusPanel';
import { hexToRgba } from '../../nexus/theme/tokens';
import { NexusDatePicker } from '../../nexus/widgets/NexusDatePicker';
import { TreeShowcase } from './TreeShowcase';
import {
  countValidationErrors,
  isFieldControl,
  SHOWCASE_CATEGORIES,
  validateControl,
  type ControlTone,
  type FormState,
  type FormValue,
  type ShowcaseCategory,
  type ShowcaseControl
} from '../showcaseData';

export interface ShowcasePanelProps {
  category: ShowcaseCategory;
  formState: FormState;
  activeControlId: string | null;
  onInspect: (control: ShowcaseControl) => void;
  onValueChange: (control: ShowcaseControl, value: FormValue) => void;
  onAction: (control: ShowcaseControl, action: string) => void;
  onReset: () => void;
}

const stringValue = (value: FormValue | undefined): string =>
  typeof value === 'string' ? value : value === undefined ? '' : String(value);

const numberValue = (value: FormValue | undefined): number =>
  typeof value === 'number' ? value : Number(value) || 0;

const booleanValue = (value: FormValue | undefined): boolean => value === true;

const ERROR_COLOR = '#FF4D6D';
const WARNING_COLOR = '#FF8A00';
const SUCCESS_COLOR = '#10B981';

interface FieldFeedbackProps {
  id: string;
  hint?: string;
  error?: string;
  warning?: string;
  hintColor: string;
}

function FieldFeedback({
  id,
  hint,
  error,
  warning,
  hintColor
}: FieldFeedbackProps) {
  const message = error ?? warning ?? hint;
  const hasError = Boolean(error);
  const isWarning = !error && Boolean(warning);
  const color = hasError ? ERROR_COLOR : isWarning ? WARNING_COLOR : hintColor;
  const Icon = hasError ? AlertCircle : isWarning ? AlertTriangle : null;

  return (
    <div
      id={id}
      data-testid={id}
      className="pt-1 flex items-start"
      style={{ minHeight: 'calc(30px * var(--nexus-scale, 1))' }}
    >
      {message && (
        <div
          role={hasError ? 'alert' : undefined}
          className="flex items-start gap-1 text-[9px] leading-[1.4]"
          style={{ color }}
        >
          {Icon && (
            <Icon size={10} strokeWidth={1.75} className="shrink-0 mt-[1px]" />
          )}
          <span>{message}</span>
        </div>
      )}
    </div>
  );
}

export function ShowcasePanel({
  category,
  formState,
  activeControlId,
  onInspect,
  onValueChange,
  onAction,
  onReset
}: ShowcasePanelProps) {
  const { tokens } = useNexusTheme();
  const Icon = category.icon;
  const scrollRef = useRef<HTMLDivElement>(null);
  const previousCategoryRef = useRef(category.id);

  useEffect(() => {
    if (previousCategoryRef.current !== category.id) {
      previousCategoryRef.current = category.id;
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
      return;
    }
    if (!activeControlId) return;
    const target = document.getElementById(`control-${activeControlId}`);
    if (typeof target?.scrollIntoView === 'function') {
      target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeControlId, category.id]);

  const toneColor = (tone: ControlTone | undefined): string => {
    switch (tone) {
      case 'success':
        return '#10B981';
      case 'warning':
        return '#FF8A00';
      case 'danger':
        return '#FF4D6D';
      case 'info':
        return '#38BDF8';
      case 'neutral':
        return tokens.surfaceSubtle;
      default:
        return tokens.accent;
    }
  };

  const toneText = (tone: ControlTone | undefined): string =>
    tone === 'neutral' ? tokens.textPrimary : '#FFFFFF';

  const update = (control: ShowcaseControl, value: FormValue) => {
    onInspect(control);
    onValueChange(control, value);
  };

  const totalControls = SHOWCASE_CATEGORIES.reduce(
    (sum, entry) => sum + entry.controls.length,
    0
  );
  const filledControls = Object.values(formState).filter(
    (value) => value !== '' && value !== false
  ).length;
  const categoryErrors = countValidationErrors(category.controls, formState);

  const renderControl = (control: ShowcaseControl, invalid: boolean) => {
    const value = formState[control.id];
    const active = activeControlId === control.id;
    const isField = isFieldControl(control);
    const borderColor = invalid
      ? ERROR_COLOR
      : active
        ? tokens.accentBorder
        : tokens.border;
    const inputStyle = {
      backgroundColor: tokens.inputBg,
      borderColor,
      color: tokens.textPrimary,
      colorScheme: tokens.isDark ? ('dark' as const) : ('light' as const),
      boxShadow: invalid
        ? `0 0 0 1px ${hexToRgba(ERROR_COLOR, 0.35)}`
        : 'none'
    };
    const inputClass =
      'w-full px-2.5 py-1.5 rounded-md border text-[11px] outline-none transition-colors';
    const fieldA11y = isField
      ? {
          'aria-invalid': invalid,
          'aria-describedby': `feedback-${control.id}`,
          'aria-required': control.required || undefined,
          'data-invalid': invalid ? 'true' : 'false'
        }
      : {};

    switch (control.kind) {
      case 'text':
      case 'email':
      case 'password':
      case 'search':
        return (
          <input
            id={`field-${control.id}`}
            type={control.kind === 'search' ? 'search' : control.kind}
            value={stringValue(value)}
            placeholder={control.placeholder}
            aria-label={control.label}
            {...fieldA11y}
            onChange={(event) => update(control, event.target.value)}
            onFocus={() => onInspect(control)}
            className={inputClass}
            style={inputStyle}
          />
        );
      case 'number':
        return (
          <input
            id={`field-${control.id}`}
            type="number"
            value={numberValue(value)}
            min={control.min}
            max={control.max}
            step={control.step}
            aria-label={control.label}
            {...fieldA11y}
            onChange={(event) =>
              update(control, Number(event.target.value))
            }
            onFocus={() => onInspect(control)}
            className={inputClass}
            style={inputStyle}
          />
        );
      case 'textarea':
        return (
          <textarea
            id={`field-${control.id}`}
            value={stringValue(value)}
            rows={control.rows ?? 3}
            placeholder={control.placeholder}
            aria-label={control.label}
            {...fieldA11y}
            onChange={(event) => update(control, event.target.value)}
            onFocus={() => onInspect(control)}
            className={`${inputClass} resize-none`}
            style={inputStyle}
          />
        );
      case 'select':
        return (
          <select
            id={`field-${control.id}`}
            value={stringValue(value)}
            aria-label={control.label}
            {...fieldA11y}
            onChange={(event) => update(control, event.target.value)}
            onFocus={() => onInspect(control)}
            className={inputClass}
            style={inputStyle}
          >
            {control.options?.map((option) => (
              <option
                key={option.value}
                value={option.value}
                style={{
                  backgroundColor: tokens.inputBg,
                  color: tokens.textPrimary
                }}
              >
                {option.label}
              </option>
            ))}
          </select>
        );
      case 'checkbox':
        return (
          <label
            htmlFor={`field-${control.id}`}
            className="flex items-center gap-2 text-[10.5px] cursor-pointer"
            style={{
              color: tokens.textPrimary,
              outline: invalid ? `1px solid ${ERROR_COLOR}` : 'none',
              outlineOffset: 2,
              borderRadius: 4
            }}
          >
            <input
              id={`field-${control.id}`}
              type="checkbox"
              checked={booleanValue(value)}
              aria-label={control.label}
              {...fieldA11y}
              onChange={(event) => update(control, event.target.checked)}
              onFocus={() => onInspect(control)}
              className="rounded cursor-pointer"
              style={{ accentColor: tokens.accent }}
            />
            <span>
              {booleanValue(value)
                ? 'Enabled for this workspace'
                : 'Disabled for this workspace'}
            </span>
          </label>
        );
      case 'radio':
        return (
          <div
            role="radiogroup"
            aria-label={control.label}
            {...fieldA11y}
            className="flex flex-wrap gap-3"
            style={{
              outline: invalid ? `1px solid ${ERROR_COLOR}` : 'none',
              outlineOffset: 2,
              borderRadius: 4
            }}
          >
            {control.options?.map((option) => (
              <label
                key={option.value}
                className="flex items-center gap-1.5 text-[10.5px] cursor-pointer"
                style={{ color: tokens.textPrimary }}
              >
                <input
                  type="radio"
                  name={control.id}
                  value={option.value}
                  checked={stringValue(value) === option.value}
                  onChange={() => update(control, option.value)}
                  onFocus={() => onInspect(control)}
                  style={{ accentColor: tokens.accent }}
                />
                {option.label}
              </label>
            ))}
          </div>
        );
      case 'switch': {
        const checked = booleanValue(value);
        return (
          <div
            className="flex items-center gap-2.5"
            style={{
              outline: invalid ? `1px solid ${ERROR_COLOR}` : 'none',
              outlineOffset: 2,
              borderRadius: 9999
            }}
          >
            <button
              type="button"
              role="switch"
              aria-checked={checked}
              aria-label={control.label}
              {...fieldA11y}
              onClick={() => update(control, !checked)}
              className="relative w-8 h-4 rounded-full transition-all shrink-0"
              style={{
                backgroundColor: checked ? tokens.accent : tokens.border,
                boxShadow: checked ? `0 0 8px ${tokens.accentGlow}` : 'none'
              }}
            >
              <span
                className={`absolute top-[2px] left-[2px] w-3 h-3 rounded-full bg-white shadow-sm transition-transform ${
                  checked ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
            <span
              className="text-[10.5px]"
              style={{ color: checked ? tokens.accent : tokens.textSecondary }}
            >
              {checked ? 'Enabled' : 'Disabled'}
            </span>
          </div>
        );
      }
      case 'slider':
        return (
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={control.min ?? 0}
              max={control.max ?? 100}
              step={control.step ?? 1}
              value={numberValue(value)}
              aria-label={control.label}
              {...fieldA11y}
              onChange={(event) => update(control, Number(event.target.value))}
              onFocus={() => onInspect(control)}
              className="flex-1 h-1 rounded-lg cursor-pointer"
              style={{ accentColor: invalid ? ERROR_COLOR : tokens.accent }}
            />
            <span
              className="px-2 py-0.5 rounded border font-mono text-[10px] tabular-nums shrink-0"
              style={{
                backgroundColor: invalid
                  ? hexToRgba(ERROR_COLOR, 0.08)
                  : tokens.inputBg,
                borderColor: invalid ? ERROR_COLOR : tokens.border,
                color: invalid ? ERROR_COLOR : tokens.textPrimary
              }}
            >
              {numberValue(value)}%
            </span>
          </div>
        );
      case 'date':
        return (
          <NexusDatePicker
            id={`field-${control.id}`}
            value={stringValue(value)}
            label={control.label}
            invalid={invalid}
            active={active}
            required={control.required}
            describedBy={`feedback-${control.id}`}
            placeholder={control.placeholder ?? 'Select date'}
            onChange={(next) => update(control, next)}
          />
        );
      case 'time':
        return (
          <div className="relative flex items-center">
            <Clock3
              size={12}
              strokeWidth={1.5}
              className="pointer-events-none absolute z-10"
              style={{
                left: 10,
                color: invalid
                  ? ERROR_COLOR
                  : active
                    ? tokens.accent
                    : tokens.textSecondary
              }}
            />
            <input
              id={`field-${control.id}`}
              type="time"
              value={stringValue(value)}
              aria-label={control.label}
              {...fieldA11y}
              onChange={(event) => update(control, event.target.value)}
              onFocus={() => onInspect(control)}
              className={`${inputClass} nexus-time-input`}
              style={{
                ...inputStyle,
                paddingLeft: 30,
                paddingRight: 28
              }}
            />
          </div>
        );
      case 'file':
        return (
          <label
            htmlFor={`field-${control.id}`}
            onClick={() => onInspect(control)}
            data-invalid={invalid ? 'true' : 'false'}
            className="flex flex-col items-center justify-center gap-1 px-3 py-3 rounded-md border border-dashed cursor-pointer text-center transition-colors"
            style={{
              borderColor,
              backgroundColor: invalid
                ? hexToRgba(ERROR_COLOR, 0.06)
                : tokens.inputBg,
              boxShadow: invalid
                ? `0 0 0 1px ${hexToRgba(ERROR_COLOR, 0.3)}`
                : 'none'
            }}
          >
            <UploadCloud
              size={16}
              strokeWidth={1.5}
              style={{ color: invalid ? ERROR_COLOR : tokens.accent }}
            />
            <span
              className="text-[10.5px]"
              style={{ color: invalid ? ERROR_COLOR : tokens.textPrimary }}
            >
              {stringValue(value) || 'Drag & drop a bundle or browse'}
            </span>
            <span className="text-[9px]" style={{ color: tokens.textMuted }}>
              JSON · YAML · TOML
            </span>
            <input
              id={`field-${control.id}`}
              type="file"
              className="hidden"
              aria-label={control.label}
              {...fieldA11y}
              onChange={(event) =>
                update(control, event.target.files?.[0]?.name ?? '')
              }
            />
          </label>
        );
      case 'button': {
        const color = toneColor(control.tone);
        return (
          <button
            type="button"
            onClick={() => {
              onInspect(control);
              onAction(control, control.label);
            }}
            className="px-3 py-1.5 rounded-md text-[10.5px] font-medium transition-all hover:brightness-110"
            style={{
              backgroundColor: color,
              color: toneText(control.tone),
              border:
                control.tone === 'neutral'
                  ? `1px solid ${tokens.border}`
                  : '1px solid transparent',
              boxShadow:
                control.tone === 'neutral'
                  ? 'none'
                  : `0 0 10px ${hexToRgba(color, 0.28)}`
            }}
          >
            {control.label}
          </button>
        );
      }
      case 'button-group':
        return (
          <div
            role="group"
            aria-label={control.label}
            className="inline-flex items-center gap-0.5 p-0.5 rounded-md border"
            style={{
              backgroundColor: tokens.inputBg,
              borderColor: tokens.border
            }}
          >
            {control.options?.map((option) => {
              const selected = stringValue(value) === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    update(control, option.value);
                    onAction(control, option.label);
                  }}
                  className="px-2.5 py-1 rounded text-[10px] font-medium transition-all"
                  style={{
                    backgroundColor: selected ? tokens.accent : 'transparent',
                    color: selected ? '#FFFFFF' : tokens.textSecondary,
                    boxShadow: selected
                      ? `0 0 8px ${tokens.accentGlow}`
                      : 'none'
                  }}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        );
      case 'badge':
        return (
          <div className="flex flex-wrap items-center gap-1.5">
            {control.options?.map((option) => {
              const selected = stringValue(value) === option.value;
              const color =
                option.value === 'stable'
                  ? '#10B981'
                  : option.value === 'beta'
                    ? '#38BDF8'
                    : option.value === 'deprecated'
                      ? '#FF8A00'
                      : tokens.accent;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    update(control, option.value);
                    onAction(control, option.label);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[9.5px] font-medium"
                  style={{
                    backgroundColor: selected
                      ? hexToRgba(color, 0.18)
                      : tokens.inputBg,
                    borderColor: selected
                      ? hexToRgba(color, 0.5)
                      : tokens.border,
                    color: selected ? color : tokens.textSecondary
                  }}
                >
                  <span
                    className="w-1 h-1 rounded-full"
                    style={{
                      backgroundColor: color,
                      boxShadow: `0 0 4px ${color}`
                    }}
                  />
                  {option.label}
                </button>
              );
            })}
          </div>
        );
      case 'avatar-group': {
        const avatars = [
          { initials: 'AK', color: '#3B82F6' },
          { initials: 'MR', color: '#10B981' },
          { initials: 'JN', color: '#FF8A00' },
          { initials: 'KL', color: '#EC4899' }
        ];
        return (
          <div className="flex items-center -space-x-2">
            {avatars.map((avatar) => (
              <div
                key={avatar.initials}
                className="w-7 h-7 rounded-full flex items-center justify-center text-[9px] font-bold text-white border-2"
                style={{
                  backgroundColor: avatar.color,
                  borderColor: tokens.panelBg
                }}
              >
                {avatar.initials}
              </div>
            ))}
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-[9px] font-bold border-2"
              style={{
                backgroundColor: tokens.inputBg,
                borderColor: tokens.panelBg,
                color: tokens.textPrimary
              }}
            >
              +{stringValue(value) || '3'}
            </div>
          </div>
        );
      }
      case 'progress': {
        const primary = Math.min(100, Math.max(0, numberValue(value)));
        return (
          <div className="flex flex-col gap-2">
            {[
              { label: 'Design tokens', amount: primary, color: tokens.accent },
              { label: 'Component coverage', amount: 82, color: '#10B981' },
              { label: 'Documentation', amount: 54, color: '#FF8A00' }
            ].map((entry) => (
              <div key={entry.label} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[9.5px]">
                  <span style={{ color: tokens.textSecondary }}>
                    {entry.label}
                  </span>
                  <span
                    className="font-mono tabular-nums"
                    style={{ color: tokens.textPrimary }}
                  >
                    {entry.amount}%
                  </span>
                </div>
                <div
                  className="h-1.5 rounded-full overflow-hidden"
                  style={{ backgroundColor: tokens.surfaceSubtle }}
                >
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${entry.amount}%`,
                      backgroundColor: entry.color,
                      boxShadow: `0 0 6px ${entry.color}`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        );
      }
      case 'stats':
        return (
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Controls', value: totalControls },
              { label: 'Categories', value: SHOWCASE_CATEGORIES.length },
              { label: 'Filled', value: filledControls }
            ].map((entry) => (
              <div
                key={entry.label}
                className="rounded-md border px-2 py-1.5"
                style={{
                  backgroundColor: tokens.inputBg,
                  borderColor: tokens.borderSubtle
                }}
              >
                <div
                  className="text-[9px] uppercase tracking-wide"
                  style={{ color: tokens.textMuted }}
                >
                  {entry.label}
                </div>
                <div
                  className="font-mono text-[14px] tabular-nums"
                  style={{ color: tokens.textPrimary }}
                >
                  {entry.value}
                </div>
              </div>
            ))}
          </div>
        );
      case 'alert': {
        const color = toneColor(control.tone);
        const message =
          control.tone === 'success'
            ? 'The form state was synced with the demo inspector.'
            : control.tone === 'warning'
              ? 'Review the upload format before publishing the bundle.'
              : 'All controls are rendered from the local showcase catalog.';
        return (
          <div
            className="rounded-md border px-2.5 py-2 text-[10px]"
            style={{
              backgroundColor: hexToRgba(color, 0.12),
              borderColor: hexToRgba(color, 0.36),
              color: control.tone === 'warning' ? '#FFD8A8' : tokens.textPrimary
            }}
          >
            <div className="font-medium" style={{ color }}>
              {control.label}
            </div>
            <div className="mt-0.5" style={{ color: tokens.textSecondary }}>
              {message}
            </div>
          </div>
        );
      }
      case 'skeleton':
        return (
          <div className="flex flex-col gap-1.5 animate-pulse">
            {[82, 64, 91].map((width) => (
              <div
                key={width}
                className="h-2 rounded-full"
                style={{
                  width: `${width}%`,
                  backgroundColor: tokens.surfaceHover
                }}
              />
            ))}
            <div
              className="h-2 rounded-full"
              style={{ width: '46%', backgroundColor: tokens.surfaceHover }}
            />
          </div>
        );
      case 'tree':
        return (
          <TreeShowcase
            control={control}
            value={stringValue(value)}
            describedBy={`feedback-${control.id}`}
            onSelect={(node) => update(control, node.id)}
            onAction={onAction}
          />
        );
      case 'toast':
        return (
          <button
            type="button"
            onClick={() => {
              onInspect(control);
              onAction(control, 'Show toast');
            }}
            className="px-3 py-1.5 rounded-md text-[10.5px] font-medium text-white transition-all hover:brightness-110"
            style={{
              backgroundColor: tokens.accent,
              boxShadow: `0 0 10px ${tokens.accentGlow}`
            }}
          >
            Show toast notification
          </button>
        );
      case 'tabs': {
        const activeValue = stringValue(value);
        return (
          <div className="flex flex-col gap-2">
            <div
              role="tablist"
              aria-label={control.label}
              className="flex flex-wrap items-center gap-1 border-b pb-1.5"
              style={{ borderColor: tokens.borderSubtle }}
            >
              {control.options?.map((option) => {
                const selected = activeValue === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => {
                      update(control, option.value);
                      onAction(control, option.label);
                    }}
                    className="px-2 py-1 rounded text-[10px] font-medium transition-colors"
                    style={{
                      backgroundColor: selected
                        ? tokens.accentSoft
                        : 'transparent',
                      color: selected ? tokens.accent : tokens.textSecondary
                    }}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            <div
              className="rounded-md border px-2.5 py-2 text-[10px]"
              style={{
                backgroundColor: tokens.inputBg,
                borderColor: tokens.borderSubtle,
                color: tokens.textSecondary
              }}
            >
              Active view:{' '}
              <span style={{ color: tokens.textPrimary }}>
                {control.options?.find((option) => option.value === activeValue)
                  ?.label ?? '—'}
              </span>
            </div>
          </div>
        );
      }
      case 'breadcrumb':
        return (
          <nav
            aria-label={control.label}
            className="flex items-center gap-1.5 text-[10px]"
            style={{ color: tokens.textSecondary }}
          >
            <span>Workspace</span>
            <ChevronRight size={10} strokeWidth={1.5} />
            <span>Components</span>
            <ChevronRight size={10} strokeWidth={1.5} />
            <span style={{ color: tokens.accent }}>{category.label}</span>
          </nav>
        );
      case 'stepper': {
        const activeValue = stringValue(value);
        const activeIndex = Math.max(
          0,
          control.options?.findIndex((option) => option.value === activeValue) ??
            0
        );
        return (
          <div className="flex items-center gap-1.5 flex-wrap">
            {control.options?.map((option, index) => {
              const done = index < activeIndex;
              const current = index === activeIndex;
              return (
                <div key={option.value} className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-current={current ? 'step' : undefined}
                    onClick={() => {
                      update(control, option.value);
                      onAction(control, option.label);
                    }}
                    className="flex items-center gap-1.5 text-[10px]"
                    style={{
                      color: current ? tokens.textPrimary : tokens.textSecondary
                    }}
                  >
                    <span
                      className="w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-mono"
                      style={{
                        backgroundColor:
                          done || current ? tokens.accent : tokens.surfaceSubtle,
                        color:
                          done || current ? '#FFFFFF' : tokens.textSecondary,
                        boxShadow:
                          done || current
                            ? `0 0 6px ${tokens.accentGlow}`
                            : 'none'
                      }}
                    >
                      {done ? <Check size={8} strokeWidth={2} /> : index + 1}
                    </span>
                    <span className="whitespace-nowrap">{option.label}</span>
                  </button>
                  {index < (control.options?.length ?? 0) - 1 && (
                    <span
                      className="w-4 h-px"
                      style={{ backgroundColor: tokens.border }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        );
      }
      case 'pagination': {
        const page = Math.max(1, Math.min(4, Number(value) || 1));
        const pages = [1, 2, 3, 4];
        return (
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous page"
              disabled={page === 1}
              onClick={() => update(control, Math.max(1, page - 1))}
              className="p-1 rounded border disabled:opacity-40"
              style={{
                backgroundColor: tokens.inputBg,
                borderColor: tokens.border,
                color: tokens.textSecondary
              }}
            >
              <ChevronLeft size={11} strokeWidth={1.5} />
            </button>
            {pages.map((entry) => (
              <button
                key={entry}
                type="button"
                aria-current={entry === page ? 'page' : undefined}
                onClick={() => update(control, entry)}
                className="w-6 h-6 rounded border text-[10px] font-mono"
                style={{
                  backgroundColor:
                    entry === page ? tokens.accent : tokens.inputBg,
                  borderColor:
                    entry === page ? tokens.accent : tokens.border,
                  color: entry === page ? '#FFFFFF' : tokens.textSecondary
                }}
              >
                {entry}
              </button>
            ))}
            <button
              type="button"
              aria-label="Next page"
              disabled={page === 4}
              onClick={() => update(control, Math.min(4, page + 1))}
              className="p-1 rounded border disabled:opacity-40"
              style={{
                backgroundColor: tokens.inputBg,
                borderColor: tokens.border,
                color: tokens.textSecondary
              }}
            >
              <ChevronRight size={11} strokeWidth={1.5} />
            </button>
          </div>
        );
      }
      case 'accordion': {
        const openIndex = stringValue(value);
        const items = [
          {
            title: 'What is Hexus?',
            body: 'A typed React UI framework with adaptive slots and a recursive layout engine.'
          },
          {
            title: 'Border layout',
            body: 'North, West, Center, East and South regions are composed from NexusSlot and NexusPanel.'
          },
          {
            title: 'Theming',
            body: 'Design tokens become inline styles and CSS custom properties, so accents change instantly.'
          }
        ];
        return (
          <div className="flex flex-col gap-1">
            {items.map((item, index) => {
              const open = openIndex === String(index);
              return (
                <div
                  key={item.title}
                  className="rounded-md border overflow-hidden"
                  style={{
                    borderColor: tokens.borderSubtle,
                    backgroundColor: tokens.inputBg
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => {
                      update(control, open ? '' : String(index));
                    }}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[10.5px]"
                    style={{ color: tokens.textPrimary }}
                  >
                    {item.title}
                    <ChevronRight
                      size={10}
                      strokeWidth={1.5}
                      className={open ? 'rotate-90 transition-transform' : 'transition-transform'}
                      style={{ color: tokens.textMuted }}
                    />
                  </button>
                  {open && (
                    <div
                      className="px-2.5 pb-2 text-[9.5px] leading-snug"
                      style={{ color: tokens.textSecondary }}
                    >
                      {item.body}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        );
      }
      case 'divider':
        return (
          <div className="flex items-center gap-2">
            <span
              className="flex-1 h-px"
              style={{ backgroundColor: tokens.border }}
            />
            <span
              className="text-[9px] uppercase tracking-wider"
              style={{ color: tokens.textMuted }}
            >
              Section
            </span>
            <span
              className="flex-1 h-px"
              style={{ backgroundColor: tokens.border }}
            />
          </div>
        );
      case 'card':
        return (
          <div
            className="rounded-md border p-2.5 flex flex-col gap-1.5"
            style={{
              backgroundColor: tokens.inputBg,
              borderColor: tokens.borderSubtle
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="text-[11px] font-bold"
                style={{ color: tokens.textPrimary }}
              >
                {stringValue(value) || 'Summary card'}
              </span>
              <span
                className="px-1.5 py-0.5 rounded-full text-[8.5px] font-mono"
                style={{
                  backgroundColor: tokens.accentSoft,
                  color: tokens.accent
                }}
              >
                v4.2
              </span>
            </div>
            <p className="text-[9.5px]" style={{ color: tokens.textSecondary }}>
              Five-region border layout with a live control catalog and
              inspector.
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onAction(control, 'Open card')}
                className="px-2 py-1 rounded text-[9.5px] font-medium text-white"
                style={{ backgroundColor: tokens.accent }}
              >
                Open card
              </button>
              <span className="text-[9px]" style={{ color: tokens.textMuted }}>
                Local state · no server
              </span>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <NexusPanel
      title="FORM CONTROL DETAILS"
      icon={Icon}
      noPadding
      tools={
        <button
          onClick={onReset}
          title="Reset all form controls"
          className="p-1 rounded opacity-70 hover:opacity-100"
          style={{ color: tokens.textSecondary }}
        >
          <RefreshCw size={11} strokeWidth={1.5} />
        </button>
      }
    >
      <div
        ref={scrollRef}
        className="flex flex-col flex-1 min-h-0 overflow-auto nexus-scroll p-3 gap-3"
      >
        <div
          className="rounded-lg border p-3 flex flex-col gap-2"
          style={{
            background: `linear-gradient(120deg, ${tokens.accentSoft}, ${tokens.panelBg})`,
            borderColor: tokens.accentBorder
          }}
        >
          <div className="flex items-start gap-2.5">
            <div
              className="w-9 h-9 rounded-md flex items-center justify-center shrink-0"
              style={{
                backgroundColor: tokens.accentSoft,
                border: `1px solid ${tokens.accentBorder}`,
                boxShadow: `0 0 12px ${tokens.accentGlow}`
              }}
            >
              <Icon size={16} strokeWidth={1.5} style={{ color: tokens.accent }} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2
                  className="text-[13px] font-bold"
                  style={{ color: tokens.textPrimary }}
                >
                  {category.label}
                </h2>
                <span
                  className="px-1.5 py-0.5 rounded-full text-[8.5px] font-mono"
                  style={{
                    backgroundColor: tokens.accentSoft,
                    color: tokens.accent
                  }}
                >
                  {category.controls.length} controls
                </span>
              </div>
              <p
                className="text-[10px] mt-0.5 leading-snug"
                style={{ color: tokens.textSecondary }}
              >
                {category.description}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {['Adaptive grid', 'Live inspector', 'Local state'].map((tag) => (
              <span
                key={tag}
                className="px-1.5 py-0.5 rounded border text-[8.5px]"
                style={{
                  backgroundColor: tokens.panelBg,
                  borderColor: tokens.borderSubtle,
                  color: tokens.textSecondary
                }}
              >
                {tag}
              </span>
            ))}
            <span className="ml-auto flex items-center gap-2">
              <span
                data-testid="category-validation"
                className="px-1.5 py-0.5 rounded border text-[8.5px] inline-flex items-center gap-1"
                style={
                  categoryErrors > 0
                    ? {
                        backgroundColor: hexToRgba(ERROR_COLOR, 0.12),
                        borderColor: hexToRgba(ERROR_COLOR, 0.4),
                        color: ERROR_COLOR
                      }
                    : {
                        backgroundColor: hexToRgba(SUCCESS_COLOR, 0.1),
                        borderColor: hexToRgba(SUCCESS_COLOR, 0.35),
                        color: SUCCESS_COLOR
                      }
                }
              >
                {categoryErrors > 0 ? (
                  <AlertCircle size={9} strokeWidth={1.75} />
                ) : (
                  <CheckCircle2 size={9} strokeWidth={1.75} />
                )}
                {categoryErrors > 0
                  ? `${categoryErrors} validation ${categoryErrors === 1 ? 'error' : 'errors'}`
                  : 'Validation OK'}
              </span>
              <span
                className="text-[9px] font-mono"
                style={{ color: tokens.textMuted }}
              >
                {filledControls}/{totalControls} filled
              </span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-2.5">
          {category.controls.map((control) => {
            const active = activeControlId === control.id;
            const field = isFieldControl(control);
            const validation = field
              ? validateControl(control, formState[control.id])
              : null;
            const errorMessage =
              validation && validation.level === 'error'
                ? validation.message
                : undefined;
            const warningMessage =
              validation && validation.level === 'warning'
                ? validation.message
                : undefined;
            const invalid = Boolean(errorMessage);
            const hint = control.hint ?? control.description;
            return (
              <div
                key={control.id}
                id={`control-${control.id}`}
                data-control-id={control.id}
                data-invalid={field && invalid ? 'true' : 'false'}
                onClick={() => onInspect(control)}
                className={`rounded-lg border p-2.5 flex flex-col gap-2 transition-colors ${
                  control.span === 2 ? 'xl:col-span-2' : ''
                }`}
                style={{
                  backgroundColor: active
                    ? tokens.accentSoft
                    : tokens.surfaceSubtle,
                  borderColor: invalid
                    ? hexToRgba(ERROR_COLOR, 0.55)
                    : active
                      ? tokens.accentBorder
                      : tokens.borderSubtle,
                  boxShadow: invalid
                    ? `0 0 0 1px ${hexToRgba(ERROR_COLOR, 0.22)}`
                    : active
                      ? `0 0 0 1px ${tokens.accentBorder}`
                      : 'none'
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div
                      className="text-[11px] font-bold"
                      style={{ color: tokens.textPrimary }}
                    >
                      {control.label}
                      {control.required && (
                        <span style={{ color: ERROR_COLOR }}> *</span>
                      )}
                    </div>
                    {!field && (
                      <div
                        className="mt-0.5 text-[9.5px] leading-snug"
                        style={{ color: tokens.textSecondary }}
                      >
                        {control.description}
                      </div>
                    )}
                  </div>
                  <div className="shrink-0 flex items-center gap-1">
                    {invalid && (
                      <span
                        data-testid={`invalid-badge-${control.id}`}
                        className="px-1 py-px rounded border text-[8px] font-mono uppercase tracking-wide"
                        style={{
                          backgroundColor: hexToRgba(ERROR_COLOR, 0.14),
                          borderColor: hexToRgba(ERROR_COLOR, 0.45),
                          color: ERROR_COLOR
                        }}
                      >
                        invalid
                      </span>
                    )}
                    <span
                      className="shrink-0 px-1 py-px rounded border text-[8px] font-mono uppercase tracking-wide"
                      style={{
                        backgroundColor: tokens.panelBg,
                        borderColor: tokens.borderSubtle,
                        color: tokens.textMuted
                      }}
                    >
                      {control.kind}
                    </span>
                  </div>
                </div>
                <div className="min-w-0">
                  {renderControl(control, invalid)}
                  {field && (
                    <FieldFeedback
                      id={`feedback-${control.id}`}
                      hint={hint}
                      error={errorMessage}
                      warning={warningMessage}
                      hintColor={tokens.textMuted}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </NexusPanel>
  );
}
