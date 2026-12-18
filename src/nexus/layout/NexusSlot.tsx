import { useEffect, useMemo, useRef, useState } from 'react';import { useNexusTheme } from '../theme/hooks';
import { SlotSizeContext } from '../theme/contexts';
import type { NexusSlotProps } from '../types';

/**
 * Adaptive container. Measures itself with ResizeObserver and exposes
 * `{ width, height, isNarrow, isCompact }` through SlotSizeContext.
 */
export function NexusSlot({ children, className = '', style = {}, label }: NexusSlotProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { tokens, showSlotBounds } = useNexusTheme();
  const [size, setSize] = useState({ width: 600, height: 400 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      setSize({
        width: Math.round(rect.width),
        height: Math.round(rect.height)
      });
    };
    update();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const ctxValue = useMemo(
    () => ({
      width: size.width,
      height: size.height,
      isNarrow: size.width < 430,
      isCompact: size.height < 240
    }),
    [size.width, size.height]
  );

  return (
    <SlotSizeContext.Provider value={ctxValue}>
      <div
        ref={ref}
        className={`relative min-w-0 min-h-0 flex flex-col overflow-hidden ${className}`}
        style={{
          ...style,
          outline: showSlotBounds ? `1px dashed ${tokens.accent}` : undefined,
          outlineOffset: showSlotBounds ? '-1px' : undefined
        }}
      >
        {showSlotBounds && (
          <div
            className="pointer-events-none absolute top-1 right-1 z-40 px-1.5 py-0.5 rounded font-mono text-[9px] tabular-nums"
            style={{
              backgroundColor: tokens.accent,
              color: '#FFFFFF',
              boxShadow: `0 0 10px ${tokens.accentGlow}`
            }}
          >
            {label ? `${label} · ` : ''}
            {size.width}×{size.height}
          </div>
        )}
        {children}
      </div>
    </SlotSizeContext.Provider>
  );
}
