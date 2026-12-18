import { useState } from 'react';
import { ChevronRight, Check } from 'lucide-react';
import { useNexusTheme } from '../../nexus/theme/hooks';
import type { NexusMenuDropdownProps } from '../../nexus/types';

export function NexusMenuDropdown({ items, onCloseMenu, depth = 0 }: NexusMenuDropdownProps) {
  const { tokens } = useNexusTheme();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`${
        depth === 0 ? 'left-0 top-full mt-0.5' : 'left-full -top-1 ml-0.5'
      } absolute min-w-[196px] py-1 rounded-md border z-50 flex flex-col text-[11px]`}
      style={{
        backgroundColor: tokens.panelBg,
        borderColor: tokens.border,
        boxShadow: tokens.windowShadow
      }}
    >
      {items.map((item, idx) => {
        if (item.type === 'separator') {
          return (
            <div
              key={`sep-${idx}`}
              className="my-1 h-px mx-2"
              style={{ backgroundColor: tokens.borderSubtle }}
            />
          );
        }

        const hasChildren = Array.isArray(item.children) && item.children.length > 0;
        const isHovered = hoveredIdx === idx;

        return (
          <div
            key={item.label}
            className="relative px-1"
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <button
              onClick={() => {
                if (hasChildren) {
                  setHoveredIdx(isHovered ? null : idx);
                  return;
                }
                item.action?.();
                onCloseMenu?.();
              }}
              className="w-full px-2.5 py-1.5 rounded text-left flex items-center justify-between gap-3 transition-colors"
              style={{
                backgroundColor: isHovered ? tokens.accentSoft : 'transparent',
                color: isHovered ? tokens.accent : tokens.textPrimary
              }}
            >
              <span className="truncate flex items-center gap-1.5">
                {item.checked !== undefined && (
                  <span className="w-3 inline-flex items-center justify-center">
                    {item.checked && <Check size={10} strokeWidth={2} style={{ color: tokens.accent }} />}
                  </span>
                )}
                <span>{item.label}</span>
              </span>

              <span className="flex items-center gap-1.5 shrink-0">
                {item.badge && (
                  <span
                    className="text-[9.5px] font-mono px-1 rounded"
                    style={{
                      color: item.badgeAccent ? tokens.accent : tokens.textMuted,
                      backgroundColor: item.badgeAccent ? tokens.accentSoft : 'transparent'
                    }}
                  >
                    {item.badge}
                  </span>
                )}
                {hasChildren && (
                  <ChevronRight
                    size={11}
                    strokeWidth={1.5}
                    style={{ color: isHovered ? tokens.accent : tokens.textMuted }}
                  />
                )}
              </span>
            </button>

            {hasChildren && isHovered && (
              <NexusMenuDropdown
                items={item.children ?? []}
                onCloseMenu={onCloseMenu}
                depth={depth + 1}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
