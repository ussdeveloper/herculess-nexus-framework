import { useState } from 'react';
import type { MouseEvent as ReactMouseEvent, CSSProperties } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { useNexusTheme } from '../theme/hooks';
import type { NexusWindowProps } from '../types';
import { NexusSlot } from './NexusSlot';

/** Floating window with header drag, corner resize and maximize/restore. */
export function NexusWindow({
  id,
  title,
  initialX = 160,
  initialY = 96,
  initialWidth = 370,
  initialHeight = 250,
  zIndex = 30,
  onFocus,
  onClose,
  children
}: NexusWindowProps) {
  const { tokens } = useNexusTheme();
  const [pos, setPos] = useState({ x: initialX, y: initialY });
  const [dim, setDim] = useState({ w: initialWidth, h: initialHeight });
  const [maximized, setMaximized] = useState(false);

  const handleHeaderMouseDown = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (maximized || (e.target instanceof Element && e.target.closest('button'))) {
      return;
    }
    e.preventDefault();
    onFocus?.(id);
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = pos.x;
    const origY = pos.y;

    const onMove = (ev: MouseEvent) => {
      setPos({
        x: Math.max(8, origX + (ev.clientX - startX)),
        y: Math.max(8, origY + (ev.clientY - startY))
      });
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const handleResizeMouseDown = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (maximized) return;
    e.preventDefault();
    e.stopPropagation();
    onFocus?.(id);
    const startX = e.clientX;
    const startY = e.clientY;
    const origW = dim.w;
    const origH = dim.h;

    const onMove = (ev: MouseEvent) => {
      setDim({
        w: Math.max(290, origW + (ev.clientX - startX)),
        h: Math.max(190, origH + (ev.clientY - startY))
      });
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const windowStyle: CSSProperties = maximized
    ? {
        position: 'fixed',
        top: 68,
        left: 16,
        right: 16,
        bottom: 34,
        zIndex
      }
    : {
        position: 'fixed',
        left: pos.x,
        top: pos.y,
        width: dim.w,
        height: dim.h,
        zIndex
      };

  return (
    <div
      onMouseDown={() => onFocus?.(id)}
      className="flex flex-col rounded-lg border overflow-hidden backdrop-blur-md"
      style={{
        ...windowStyle,
        backgroundColor: tokens.isDark ? 'rgba(20, 31, 51, 0.96)' : 'rgba(255, 255, 255, 0.97)',
        borderColor: tokens.accentBorder,
        boxShadow: tokens.windowShadow
      }}
    >
      {/* Window Title Bar */}
      <div
        onMouseDown={handleHeaderMouseDown}
        className="shrink-0 flex items-center justify-between px-3 py-1 border-b select-none cursor-move"
        style={{
          minHeight: 'calc(32px * var(--nexus-scale, 1.05))',
          backgroundColor: tokens.panelHeaderBg,
          borderColor: tokens.borderSubtle
        }}
      >
        <span
          className="text-[10.5px] font-bold tracking-wider uppercase truncate"
          style={{ color: tokens.textPrimary }}
        >
          {title}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => setMaximized((v) => !v)}
            title={maximized ? 'Restore' : 'Maximize'}
            className="p-1 rounded transition-colors hover:opacity-100 opacity-75"
            style={{ color: tokens.textSecondary }}
          >
            <ExternalLink size={11} strokeWidth={1.5} />
          </button>
          <button
            onClick={() => onClose?.(id)}
            title="Close Window"
            className="p-1 rounded transition-colors hover:opacity-100 opacity-75"
            style={{ color: tokens.textSecondary }}
          >
            <X size={12} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Window Adaptive Content Slot */}
      <NexusSlot label="Window" className="flex-1">
        {children}
      </NexusSlot>

      {/* Bottom-Right Resize Grip */}
      {!maximized && (
        <div
          onMouseDown={handleResizeMouseDown}
          title="Drag to resize window"
          className="absolute bottom-0 right-0 w-3.5 h-3.5 cursor-nwse-resize flex items-end justify-end p-0.5 opacity-60 hover:opacity-100"
        >
          <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
            <path d="M7 1L1 7M7 4L4 7" stroke={tokens.accent} strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </div>
      )}
    </div>
  );
}
