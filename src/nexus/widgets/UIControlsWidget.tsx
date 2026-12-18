import React, { useRef, useState } from 'react';
import {
  Check,
  ChevronRight,
  UploadCloud
} from 'lucide-react';
import { useNexusTheme, useSlotSize } from '../theme/hooks';
import type { UIControlsWidgetProps } from '../types';

/** Design-system controls: stepper, tags, color picker, upload and range slider. */
export function UIControlsWidget({ onToast }: UIControlsWidgetProps) {
  const { tokens, accentColor, setAccentColor } = useNexusTheme();
  const { isNarrow } = useSlotSize();
  const [step, setStep] = useState(2);
  const [selectedFw, setSelectedFw] = useState('React');
  const [hoveredFw, setHoveredFw] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [uploadedName, setUploadedName] = useState('');
  const [rangeMin, setRangeMin] = useState(20);
  const [rangeMax, setRangeMax] = useState(80);
  const [activeThumb, setActiveThumb] = useState<'min' | 'max' | null>(null);
  const sliderTrackRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const frameworks = [
    { name: 'React', ver: 'v18.3', state: 'Active' },
    { name: 'Vue', ver: 'v3.5', state: 'Ready' },
    { name: 'Angular', ver: 'v19.0', state: 'Ready' },
    { name: 'Svelte', ver: 'v5.1', state: 'Beta' },
    { name: 'Next.js', ver: 'v15.2', state: 'Active' }
  ];

  const activeTipFw = frameworks.find((f) => f.name === hoveredFw);

  const showFwTooltip = (fwName: string, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    setTooltipPos({
      x: rect.left + rect.width / 2,
      y: rect.top - 10
    });
    setHoveredFw(fwName);
  };

  /* Dual-thumb pointer-driven Range Slider handlers */
  const startSliderDrag = (
    thumb: 'min' | 'max',
    e: React.PointerEvent<HTMLElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveThumb(thumb);

    const applyClientX = (clientX: number) => {
      const rect = sliderTrackRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0) return;
      const pct = Math.round(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)));
      if (thumb === 'min') {
        setRangeMin((prev) => {
          const next = Math.min(pct, rangeMax - 5);
          return next === prev ? prev : next;
        });
      } else {
        setRangeMax((prev) => {
          const next = Math.max(pct, rangeMin + 5);
          return next === prev ? prev : next;
        });
      }
    };

    applyClientX(e.clientX);

    const handleMove = (ev: PointerEvent) => applyClientX(ev.clientX);
    const handleUp = () => {
      setActiveThumb(null);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = sliderTrackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = Math.round(Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100)));
    const distMin = Math.abs(pct - rangeMin);
    const distMax = Math.abs(pct - rangeMax);
    const closer = distMin <= distMax ? 'min' : 'max';
    startSliderDrag(closer, e);
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 gap-2.5 overflow-auto nexus-scroll">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-[10.5px]" style={{ color: tokens.textSecondary }}>
        <span>Home</span>
        <ChevronRight size={10} strokeWidth={1.5} style={{ color: tokens.textMuted }} />
        <span>UI Design</span>
        <ChevronRight size={10} strokeWidth={1.5} style={{ color: tokens.textMuted }} />
        <span className="font-medium" style={{ color: tokens.textPrimary }}>
          Framework Elements
        </span>
      </div>

      {/* Stepper */}
      <div className="flex flex-col gap-1">
        <span className="text-[10.5px] font-bold" style={{ color: tokens.textPrimary }}>
          Stepper
        </span>
        <div className="flex items-center gap-1.5 flex-wrap">
          {['Select', 'Configure', 'Preview', 'Build'].map((lbl, idx) => {
            const num = idx + 1;
            const done = num < step;
            const current = num === step;
            return (
              <React.Fragment key={lbl}>
                <button
                  onClick={() => setStep(num)}
                  className="flex items-center gap-1.5 text-[10.5px] transition-opacity hover:opacity-100"
                  style={{
                    color: current || done ? tokens.textPrimary : tokens.textMuted
                  }}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8.5px] font-mono shrink-0"
                    style={{
                      backgroundColor: done || current ? tokens.accent : tokens.surfaceSubtle,
                      color: done || current ? '#FFFFFF' : tokens.textSecondary,
                      boxShadow: done || current ? `0 0 6px ${tokens.accentGlow}` : 'none'
                    }}
                  >
                    {done ? <Check size={8} strokeWidth={2} /> : num}
                  </span>
                  <span className="whitespace-nowrap">
                    {num}. {lbl}
                  </span>
                </button>
                {idx < 3 && (
                  <span
                    className="flex-1 min-w-[10px] h-[0.75px] opacity-75"
                    style={{ backgroundColor: tokens.border }}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Framework Components + Color Picker */}
      <div className={`flex ${isNarrow ? 'flex-col' : 'flex-row'} items-start justify-between gap-2.5`}>
        <div className="flex flex-col gap-1 flex-1 min-w-0">
          <span className="text-[10.5px] font-bold" style={{ color: tokens.textPrimary }}>
            Framework Components
          </span>
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-md border"
            style={{
              backgroundColor: tokens.inputBg,
              borderColor: tokens.border
            }}
          >
            {frameworks.map((fw) => {
              const active = selectedFw === fw.name;
              return (
                <button
                  key={fw.name}
                  onClick={() => {
                    setSelectedFw(fw.name);
                    onToast?.(`Selected ${fw.name} (${fw.ver}) component adapter`);
                  }}
                  onMouseEnter={(e) => showFwTooltip(fw.name, e.currentTarget)}
                  onMouseLeave={() => setHoveredFw(null)}
                  className="px-2 py-0.5 rounded text-[10.5px] font-medium transition-all"
                  style={{
                    backgroundColor: active ? tokens.accent : 'transparent',
                    color: active ? '#FFFFFF' : tokens.textSecondary,
                    boxShadow: active ? `0 0 10px ${tokens.accentGlow}` : 'none'
                  }}
                >
                  {fw.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Live Color Picker */}
        <div className="flex flex-col gap-1 shrink-0">
          <span className="text-[10.5px] font-bold" style={{ color: tokens.textPrimary }}>
            Color Picker
          </span>
          <div
            className="flex items-center gap-1.5 px-2 py-1 rounded-md border"
            style={{
              backgroundColor: tokens.inputBg,
              borderColor: tokens.border
            }}
          >
            <input
              type="color"
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              className="w-4 h-4 rounded cursor-pointer border-0 bg-transparent p-0"
              title="Pick Primary Theme Accent"
            />
            <span className="font-mono text-[10.5px] uppercase" style={{ color: tokens.textPrimary }}>
              {accentColor}
            </span>
          </div>
        </div>
      </div>

      {/* Speech-Bubble Tooltip with Pointer Caret (Fixed positioned so it never clips) */}
      {activeTipFw && (
        <div
          className="pointer-events-none fixed z-[100] -translate-x-1/2 -translate-y-full px-3 py-2 rounded-lg border"
          style={{
            left: tooltipPos.x,
            top: tooltipPos.y,
            backgroundColor: tokens.isDark ? '#0F1A2E' : '#FFFFFF',
            borderColor: tokens.accentBorder,
            boxShadow: tokens.windowShadow,
            minWidth: 215
          }}
        >
          <div className="text-[11px] font-bold" style={{ color: tokens.textPrimary }}>
            {activeTipFw.name} Component • Framework Tag
          </div>
          <div className="text-[10px] mt-0.5" style={{ color: tokens.textSecondary }}>
            Framework: {activeTipFw.name} {activeTipFw.ver} · State: {activeTipFw.state}
          </div>
          <div className="text-[9.5px] mt-0.5" style={{ color: tokens.textMuted }}>
            Click to view API docs, bindings &amp; props
          </div>
          {/* Speech-bubble bottom pointer arrow */}
          <div
            className="absolute left-1/2 -translate-x-1/2 -bottom-[5px] w-2.5 h-2.5 rotate-45 border-r border-b"
            style={{
              backgroundColor: tokens.isDark ? '#0F1A2E' : '#FFFFFF',
              borderColor: tokens.accentBorder
            }}
          />
        </div>
      )}

      {/* File Upload + Stacked Avatar Group */}
      <div className={`flex ${isNarrow ? 'flex-col' : 'flex-row'} items-stretch gap-2.5`}>
        <div className="flex-1 flex flex-col gap-1 min-w-0">
          <span className="text-[10.5px] font-bold" style={{ color: tokens.textPrimary }}>
            File Upload
          </span>
          <div
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 flex flex-col items-center justify-center px-2.5 py-2 rounded-md border border-dashed cursor-pointer text-center transition-colors"
            style={{
              backgroundColor: tokens.surfaceSubtle,
              borderColor: tokens.border
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setUploadedName(file.name);
                  onToast?.(`Loaded template: ${file.name}`);
                }
              }}
            />
            <div className="flex items-center gap-1.5 text-[10.5px]" style={{ color: tokens.textPrimary }}>
              <UploadCloud size={12} strokeWidth={1.5} style={{ color: tokens.accent }} />
              <span>
                {uploadedName ? (
                  uploadedName
                ) : (
                  <>
                    Drag &amp; drop file or{' '}
                    <span className="underline" style={{ color: tokens.accent }}>
                      Browse
                    </span>
                  </>
                )}
              </span>
            </div>
            <span className="text-[9.5px] mt-0.5" style={{ color: tokens.textMuted }}>
              (React/Vue/Angular templates)
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1 shrink-0">
          <span className="text-[10.5px] font-bold" style={{ color: tokens.textPrimary }}>
            Avatar Group
          </span>
          <div className="flex items-center -space-x-2 pt-0.5">
            {[
              { init: 'AK', bg: '#3B82F6' },
              { init: 'MR', bg: '#10B981' },
              { init: 'JN', bg: '#FF8A00' },
              { init: 'KL', bg: '#EC4899' }
            ].map((av) => (
              <div
                key={av.init}
                className="w-7 h-7 rounded-full flex items-center justify-center text-[9.5px] font-bold text-white border-2"
                style={{ backgroundColor: av.bg, borderColor: tokens.panelBg }}
              >
                {av.init}
              </div>
            ))}
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-[9.5px] font-bold border-2"
              style={{
                backgroundColor: tokens.surfaceSubtle,
                borderColor: tokens.panelBg,
                color: tokens.textPrimary
              }}
            >
              +3
            </div>
          </div>
          <span className="text-[9.5px]" style={{ color: tokens.textMuted }}>
            Stacked users
          </span>
        </div>
      </div>

      {/* Bottom Row: Vibrant Action Buttons + Dual-Thumb Range Slider */}
      <div className="flex flex-wrap items-end justify-between gap-2 pt-0.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => onToast?.('Primary action dispatched')}
            className="px-2.5 py-1 rounded text-[10.5px] font-medium text-white transition-all hover:brightness-110"
            style={{
              backgroundColor: tokens.accent,
              boxShadow: `0 0 8px ${tokens.accentGlow}`
            }}
          >
            Primary
          </button>
          <button
            onClick={() => onToast?.('Success state verified')}
            className="relative px-2.5 py-1 rounded text-[10.5px] font-medium text-white transition-all hover:brightness-110"
            style={{
              backgroundColor: '#10B981',
              boxShadow: '0 0 8px rgba(16, 185, 129, 0.32)'
            }}
          >
            Success
            <span
              className="absolute -top-2 -right-1 px-1 py-px rounded text-[8px] font-bold"
              style={{ backgroundColor: '#FACC15', color: '#0F172A' }}
            >
              New
            </span>
          </button>
          <button
            onClick={() => onToast?.('Warning threshold inspected')}
            className="px-2.5 py-1 rounded text-[10.5px] font-medium text-white transition-all hover:brightness-110"
            style={{
              backgroundColor: '#FF8A00',
              boxShadow: '0 0 8px rgba(255, 138, 0, 0.32)'
            }}
          >
            Warning
          </button>
          <button
            onClick={() => onToast?.('Danger override armed')}
            className="px-2.5 py-1 rounded text-[10.5px] font-medium text-white transition-all hover:brightness-110"
            style={{
              backgroundColor: '#FF4D6D',
              boxShadow: '0 0 8px rgba(255, 77, 109, 0.32)'
            }}
          >
            Danger
          </button>
        </div>

        {/* Dual-Thumb Range Slider */}
        <div className="flex flex-col items-end gap-0.5 w-40 shrink-0">
          <div className="flex items-center justify-between w-full text-[10px]">
            <span className="font-bold" style={{ color: tokens.textPrimary }}>
              Range Slider
            </span>
            <span className="font-mono tabular-nums" style={{ color: tokens.textSecondary }}>
              {rangeMin}% – {rangeMax}%
            </span>
          </div>
          <div
            ref={sliderTrackRef}
            onPointerDown={handleTrackPointerDown}
            className="relative w-full h-5 flex items-center cursor-pointer touch-none select-none"
          >
            <div
              className="w-full h-1 rounded-full"
              style={{ backgroundColor: tokens.surfaceSubtle }}
            />
            <div
              className="absolute h-1 rounded-full pointer-events-none"
              style={{
                left: `${rangeMin}%`,
                width: `${Math.max(0, rangeMax - rangeMin)}%`,
                backgroundColor: tokens.accent,
                boxShadow: `0 0 5px ${tokens.accentGlow}`
              }}
            />
            {/* Min Thumb */}
            <div
              role="slider"
              tabIndex={0}
              aria-label="Minimum range"
              aria-valuemin={0}
              aria-valuemax={rangeMax - 5}
              aria-valuenow={rangeMin}
              onPointerDown={(e) => startSliderDrag('min', e)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') setRangeMin((v) => Math.max(0, v - 1));
                if (e.key === 'ArrowRight') setRangeMin((v) => Math.min(rangeMax - 5, v + 1));
              }}
              className="absolute w-3 h-3 rounded-full bg-white border-[1.5px] cursor-grab active:cursor-grabbing transition-transform outline-none"
              style={{
                left: `calc(${rangeMin}% - 6px)`,
                borderColor: tokens.accent,
                transform: activeThumb === 'min' ? 'scale(1.16)' : 'scale(1)',
                zIndex: activeThumb === 'min' ? 3 : 2,
                boxShadow: `0 0 5px ${tokens.accentGlow}`
              }}
            />
            {/* Max Thumb */}
            <div
              role="slider"
              tabIndex={0}
              aria-label="Maximum range"
              aria-valuemin={rangeMin + 5}
              aria-valuemax={100}
              aria-valuenow={rangeMax}
              onPointerDown={(e) => startSliderDrag('max', e)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') setRangeMax((v) => Math.max(rangeMin + 5, v - 1));
                if (e.key === 'ArrowRight') setRangeMax((v) => Math.min(100, v + 1));
              }}
              className="absolute w-3 h-3 rounded-full bg-white border-[1.5px] cursor-grab active:cursor-grabbing transition-transform outline-none"
              style={{
                left: `calc(${rangeMax}% - 6px)`,
                borderColor: tokens.accent,
                transform: activeThumb === 'max' ? 'scale(1.16)' : 'scale(1)',
                zIndex: activeThumb === 'max' ? 3 : 2,
                boxShadow: `0 0 5px ${tokens.accentGlow}`
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
