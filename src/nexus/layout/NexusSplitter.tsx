import { useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { useNexusTheme } from '../theme/hooks';
import type { NexusSplitterProps } from '../types';

/**
 * Draggable divider. Reports incremental `dx` (vertical) or `dy` (horizontal)
 * deltas; the parent owns clamping and the layout model.
 */
export function NexusSplitter({ orientation = 'vertical', onDrag }: NexusSplitterProps) {
  const { tokens } = useNexusTheme();
  const [dragging, setDragging] = useState(false);

  const handleMouseDown = (e: ReactMouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(true);
    let lastX = e.clientX;
    let lastY = e.clientY;

    const handleMove = (ev: MouseEvent) => {
      const dx = ev.clientX - lastX;
      const dy = ev.clientY - lastY;
      lastX = ev.clientX;
      lastY = ev.clientY;
      onDrag(orientation === 'vertical' ? dx : dy);
    };

    const handleUp = () => {
      setDragging(false);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
  };

  const isVert = orientation === 'vertical';
  return (
    <div
      onMouseDown={handleMouseDown}
      title={isVert ? 'Drag to resize horizontally' : 'Drag to resize vertically'}
      className={`shrink-0 flex items-center justify-center transition-colors select-none ${
        isVert ? 'w-1.5 cursor-col-resize' : 'h-1.5 cursor-row-resize'
      }`}
      style={{
        backgroundColor: dragging ? tokens.accentSoft : 'transparent'
      }}
    >
      <div
        className={`rounded-full transition-all ${isVert ? 'w-[1.5px] h-6' : 'h-[1.5px] w-6'}`}
        style={{
          backgroundColor: dragging ? tokens.accent : tokens.border,
          boxShadow: dragging ? `0 0 6px ${tokens.accentGlow}` : 'none'
        }}
      />
    </div>
  );
}
