import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Info,
  Sliders,
  X
} from 'lucide-react';
import { useNexusTheme } from '../../nexus/theme/hooks';
import { NexusPanel } from '../../nexus/layout/NexusPanel';
import {
  buildUsageSnippet,
  formatFieldValue,
  SHOWCASE_CATEGORIES,
  validateControl,
  type FormState,
  type ShowcaseCategory,
  type ShowcaseControl
} from '../showcaseData';

export interface InspectorPanelProps {
  category: ShowcaseCategory;
  control: ShowcaseControl | null;
  formState: FormState;
  onClear: () => void;
  onToast: (message: string) => void;
}

export function InspectorPanel({
  category,
  control,
  formState,
  onClear,
  onToast
}: InspectorPanelProps) {
  const { tokens } = useNexusTheme();
  const totalControls = SHOWCASE_CATEGORIES.reduce(
    (sum, entry) => sum + entry.controls.length,
    0
  );
  const filledControls = Object.values(formState).filter(
    (value) => value !== '' && value !== false
  ).length;

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onToast(`${label} copied to clipboard`);
    } catch {
      onToast('Clipboard is unavailable in this browser context');
    }
  };

  const state = control
    ? validateControl(control, formState[control.id])
    : { level: 'info' as const, message: 'Select a control to inspect.' };
  const stateColor =
    state.level === 'success'
      ? '#10B981'
      : state.level === 'warning'
        ? '#FF8A00'
        : state.level === 'error'
          ? '#FF4D6D'
          : '#38BDF8';
  const StateIcon =
    state.level === 'success'
      ? CheckCircle2
      : state.level === 'warning'
        ? AlertTriangle
        : state.level === 'error'
          ? AlertCircle
          : Info;

  const currentValue = control ? formState[control.id] : undefined;
  const formattedValue = control
    ? formatFieldValue(control, currentValue)
    : '—';
  const usage = control ? buildUsageSnippet(control, currentValue) : '';
  const formJson = JSON.stringify(formState, null, 2);

  return (
    <NexusPanel
      title="CONTROL INSPECTOR"
      icon={Sliders}
      noPadding
      tools={
        control ? (
          <button
            onClick={onClear}
            title="Clear inspected control"
            className="p-1 rounded opacity-70 hover:opacity-100"
            style={{ color: tokens.textSecondary }}
          >
            <X size={11} strokeWidth={1.5} />
          </button>
        ) : undefined
      }
    >
      <div className="flex flex-col flex-1 min-h-0 overflow-auto nexus-scroll p-3 gap-3">
        {control ? (
          <>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className="text-[9px] uppercase tracking-wider"
                    style={{ color: tokens.textMuted }}
                  >
                    Selected control
                  </span>
                  <span
                    className="px-1.5 py-px rounded-full text-[8px] font-mono uppercase"
                    style={{
                      backgroundColor: tokens.accentSoft,
                      color: tokens.accent
                    }}
                  >
                    {control.kind}
                  </span>
                </div>
                <h3
                  className="text-[13px] font-bold mt-0.5"
                  style={{ color: tokens.textPrimary }}
                >
                  {control.label}
                </h3>
                <p
                  className="text-[9.5px] mt-0.5 leading-snug"
                  style={{ color: tokens.textSecondary }}
                >
                  {control.description}
                </p>
              </div>
            </div>

            <div
              className="rounded-lg border p-2.5 flex flex-col gap-1"
              style={{
                backgroundColor: tokens.surfaceSubtle,
                borderColor: tokens.borderSubtle
              }}
            >
              <div className="flex items-center justify-between">
                <span
                  className="text-[9px] uppercase tracking-wide"
                  style={{ color: tokens.textMuted }}
                >
                  Current value
                </span>
                <button
                  onClick={() => void copyText(formattedValue, 'Value')}
                  className="p-0.5 rounded opacity-70 hover:opacity-100"
                  title="Copy current value"
                  style={{ color: tokens.textSecondary }}
                >
                  <Copy size={10} strokeWidth={1.5} />
                </button>
              </div>
              <code
                data-testid="inspector-value"
                className="text-[11px] font-mono break-all"
                style={{ color: tokens.textPrimary }}
              >
                {formattedValue}
              </code>
            </div>

            <div className="flex flex-col gap-1.5">
              <span
                className="text-[9px] uppercase tracking-wide"
                style={{ color: tokens.textMuted }}
              >
                Properties
              </span>
              <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                {[
                  { label: 'ID', value: control.id },
                  { label: 'Type', value: control.kind },
                  { label: 'Category', value: category.label },
                  { label: 'Required', value: control.required ? 'yes' : 'no' },
                  {
                    label: 'Options',
                    value: control.options ? String(control.options.length) : '—'
                  },
                  {
                    label: 'Span',
                    value: control.span === 2 ? 'full' : 'single'
                  }
                ].map((entry) => (
                  <div
                    key={entry.label}
                    className="rounded border px-1.5 py-1"
                    style={{
                      backgroundColor: tokens.inputBg,
                      borderColor: tokens.borderSubtle
                    }}
                  >
                    <div
                      className="text-[8px] uppercase tracking-wide"
                      style={{ color: tokens.textMuted }}
                    >
                      {entry.label}
                    </div>
                    <div
                      className="font-mono truncate"
                      style={{ color: tokens.textPrimary }}
                      title={entry.value}
                    >
                      {entry.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              className="rounded-lg border px-2.5 py-2 flex items-start gap-1.5"
              style={{
                backgroundColor: `${stateColor}14`,
                borderColor: `${stateColor}55`
              }}
            >
              <StateIcon
                size={12}
                strokeWidth={1.5}
                style={{ color: stateColor, marginTop: 1 }}
              />
              <div className="min-w-0">
                <div
                  className="text-[9px] font-medium uppercase tracking-wide"
                  style={{ color: stateColor }}
                >
                  Validation
                </div>
                <div
                  data-testid="inspector-validation"
                  className="text-[9.5px] mt-0.5"
                  style={{ color: tokens.textSecondary }}
                >
                  {state.message}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span
                  className="text-[9px] uppercase tracking-wide"
                  style={{ color: tokens.textMuted }}
                >
                  Usage
                </span>
                <button
                  onClick={() => void copyText(usage, 'Snippet')}
                  className="text-[8.5px] px-1.5 py-0.5 rounded border"
                  style={{
                    backgroundColor: tokens.inputBg,
                    borderColor: tokens.border,
                    color: tokens.textSecondary
                  }}
                >
                  Copy
                </button>
              </div>
              <pre
                className="rounded-lg border p-2 text-[8.5px] leading-relaxed overflow-auto nexus-scroll"
                style={{
                  backgroundColor: tokens.inputBg,
                  borderColor: tokens.borderSubtle,
                  color: tokens.textSecondary
                }}
              >
                {usage}
              </pre>
            </div>
          </>
        ) : (
          <div
            className="rounded-lg border border-dashed px-3 py-6 text-center"
            style={{
              borderColor: tokens.border,
              backgroundColor: tokens.surfaceSubtle
            }}
          >
            <Sliders
              size={18}
              strokeWidth={1.5}
              className="mx-auto"
              style={{ color: tokens.accent }}
            />
            <p
              className="text-[11px] font-medium mt-2"
              style={{ color: tokens.textPrimary }}
            >
              Select a control
            </p>
            <p
              className="text-[9.5px] mt-0.5"
              style={{ color: tokens.textSecondary }}
            >
              Pick a control in the center or in the component library to inspect
              its value and usage.
            </p>
          </div>
        )}

        <div
          className="rounded-lg border p-2.5 flex flex-col gap-2"
          style={{
            backgroundColor: tokens.surfaceSubtle,
            borderColor: tokens.borderSubtle
          }}
        >
          <div className="flex items-center justify-between">
            <span
              className="text-[9px] uppercase tracking-wide"
              style={{ color: tokens.textMuted }}
            >
              Form summary
            </span>
            <span
              className="text-[9px] font-mono"
              style={{ color: tokens.accent }}
            >
              {filledControls}/{totalControls}
            </span>
          </div>
          <div
            className="h-1.5 rounded-full overflow-hidden"
            style={{ backgroundColor: tokens.surfaceHover }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${Math.round((filledControls / totalControls) * 100)}%`,
                backgroundColor: tokens.accent,
                boxShadow: `0 0 8px ${tokens.accentGlow}`
              }}
            />
          </div>
          <div className="flex items-center justify-between text-[9px]">
            <span style={{ color: tokens.textSecondary }}>
              {category.label}
            </span>
            <span style={{ color: tokens.textMuted }}>
              {category.controls.length} controls
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span
              className="text-[9px] uppercase tracking-wide"
              style={{ color: tokens.textMuted }}
            >
              Form state
            </span>
            <button
              onClick={() => void copyText(formJson, 'Form state')}
              className="text-[8.5px] px-1.5 py-0.5 rounded border"
              style={{
                backgroundColor: tokens.inputBg,
                borderColor: tokens.border,
                color: tokens.textSecondary
              }}
            >
              Copy JSON
            </button>
          </div>
          <pre
            className="max-h-32 rounded-lg border p-2 text-[8px] leading-relaxed overflow-auto nexus-scroll"
            style={{
              backgroundColor: tokens.inputBg,
              borderColor: tokens.borderSubtle,
              color: tokens.textMuted
            }}
          >
            {formJson}
          </pre>
        </div>

        <div className="flex flex-col gap-1.5">
          <span
            className="text-[9px] uppercase tracking-wide"
            style={{ color: tokens.textMuted }}
          >
            Design tokens
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { label: 'Accent', value: tokens.accent },
              { label: 'App', value: tokens.appBg },
              { label: 'Panel', value: tokens.panelBg },
              { label: 'Surface', value: tokens.surfaceSubtle },
              { label: 'Border', value: tokens.border },
              { label: 'Text', value: tokens.textPrimary }
            ].map((swatch) => (
              <div key={swatch.label} className="flex items-center gap-1.5">
                <span
                  className="w-3.5 h-3.5 rounded border shrink-0"
                  style={{
                    backgroundColor: swatch.value,
                    borderColor: tokens.border
                  }}
                />
                <div className="min-w-0">
                  <div
                    className="text-[8px] leading-none"
                    style={{ color: tokens.textMuted }}
                  >
                    {swatch.label}
                  </div>
                  <div
                    className="text-[7.5px] font-mono truncate leading-tight"
                    style={{ color: tokens.textSecondary }}
                    title={swatch.value}
                  >
                    {swatch.value}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </NexusPanel>
  );
}
