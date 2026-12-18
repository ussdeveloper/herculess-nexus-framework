import { Columns, ExternalLink, Rows } from 'lucide-react';
import { useNexusTheme } from '../theme/hooks';
import type { NexusPanelProps } from '../types';

/** Framed panel with a docked header, tools and HBox/VBox/popout actions. */
export function NexusPanel({
  title,
  icon: Icon,
  tools,
  children,
  className = '',
  bodyClassName = '',
  noPadding = false,
  onPopout,
  onSplitH,
  onSplitV
}: NexusPanelProps) {
  const { tokens } = useNexusTheme();
  return (
    <div
      className={`flex flex-col flex-1 min-w-0 min-h-0 rounded-lg border overflow-hidden ${className}`}
      style={{
        backgroundColor: tokens.panelBg,
        borderColor: tokens.border,
        boxShadow: tokens.panelShadow
      }}
    >
      {title !== undefined && (
        <div
          className="shrink-0 flex items-center justify-between px-2.5 py-1 border-b select-none"
          style={{
            minHeight: 'calc(28px * var(--nexus-scale, 1.05))',
            backgroundColor: tokens.panelHeaderBg,
            borderColor: tokens.borderSubtle
          }}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            {Icon && <Icon size={12} strokeWidth={1.5} style={{ color: tokens.accent }} />}
            <span
              className="text-[10.5px] font-bold tracking-wider uppercase truncate"
              style={{ color: tokens.textPrimary }}
            >
              {title}
            </span>
          </div>
          <div className="flex items-center gap-0.5 shrink-0">
            {tools}
            {onSplitH && (
              <button
                onClick={onSplitH}
                title="Nest Horizontal Split (HBox)"
                className="p-1 rounded transition-colors hover:opacity-100 opacity-70"
                style={{ color: tokens.textSecondary }}
              >
                <Columns size={11} strokeWidth={1.5} />
              </button>
            )}
            {onSplitV && (
              <button
                onClick={onSplitV}
                title="Nest Vertical Split (VBox)"
                className="p-1 rounded transition-colors hover:opacity-100 opacity-70"
                style={{ color: tokens.textSecondary }}
              >
                <Rows size={11} strokeWidth={1.5} />
              </button>
            )}
            {onPopout && (
              <button
                onClick={onPopout}
                title="Popout to Floating NexusWindow"
                className="p-1 rounded transition-colors hover:opacity-100 opacity-70"
                style={{ color: tokens.textSecondary }}
              >
                <ExternalLink size={11} strokeWidth={1.5} />
              </button>
            )}
          </div>
        </div>
      )}
      <div
        className={`flex-1 min-w-0 min-h-0 flex flex-col overflow-auto nexus-scroll ${
          noPadding ? '' : 'p-2.5'
        } ${bodyClassName}`}
      >
        {children}
      </div>
    </div>
  );
}
