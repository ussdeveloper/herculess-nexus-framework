import type { CSSProperties } from 'react';
import { Activity, Trash2 } from 'lucide-react';
import { useNexusTheme } from '../../nexus/theme/hooks';
import { NexusPanel } from '../../nexus/layout/NexusPanel';

export type EventLevel = 'info' | 'success' | 'warning' | 'error';

export interface EventLogEntry {
  id: number;
  at: string;
  level: EventLevel;
  source: string;
  message: string;
}

export interface EventConsoleProps {
  events: readonly EventLogEntry[];
  onClear: () => void;
}

const LEVEL_COLORS: Record<EventLevel, string> = {
  info: '#38BDF8',
  success: '#10B981',
  warning: '#FF8A00',
  error: '#FF4D6D'
};

const EVENT_GRID_STYLE: CSSProperties = {
  gridTemplateColumns:
    'calc(52px * var(--nexus-scale, 1)) calc(60px * var(--nexus-scale, 1)) minmax(0, 1fr)',
  gap: 'calc(8px * var(--nexus-scale, 1))'
};

export function EventConsole({ events, onClear }: EventConsoleProps) {
  const { tokens } = useNexusTheme();

  return (
    <NexusPanel
      title="EVENT CONSOLE"
      icon={Activity}
      noPadding
      tools={
        <div className="flex items-center gap-1">
          <span
            className="px-1.5 py-px rounded-full text-[8.5px] font-mono tabular-nums"
            style={{
              backgroundColor: tokens.accentSoft,
              color: tokens.accent
            }}
          >
            {events.length}
          </span>
          <button
            onClick={onClear}
            title="Clear event console"
            className="p-1 rounded opacity-70 hover:opacity-100"
            style={{ color: tokens.textSecondary }}
          >
            <Trash2 size={11} strokeWidth={1.5} />
          </button>
        </div>
      }
    >
      <div className="flex flex-col flex-1 min-h-0">
        <div
          className="shrink-0 grid px-2.5 py-1 border-b text-[8.5px] uppercase tracking-wide font-mono"
          style={{
            ...EVENT_GRID_STYLE,
            backgroundColor: tokens.panelHeaderBg,
            borderColor: tokens.borderSubtle,
            color: tokens.textMuted
          }}
        >
          <span className="whitespace-nowrap">Time</span>
          <span className="whitespace-nowrap">Level</span>
          <span>Event</span>
        </div>
        <div className="flex-1 min-h-0 overflow-auto nexus-scroll">
          {events.length === 0 ? (
            <div
              className="h-full min-h-24 flex flex-col items-center justify-center gap-1 text-center px-4"
              style={{ color: tokens.textMuted }}
            >
              <Activity size={16} strokeWidth={1.5} />
              <p className="text-[10px]">No events yet.</p>
              <p className="text-[9px]">
                Interact with the form, switch categories or toggle panels.
              </p>
            </div>
          ) : (
            events.map((event) => {
              const color = LEVEL_COLORS[event.level];
              return (
                <div
                  key={event.id}
                  className="grid px-2.5 py-1 border-b items-start text-[9.5px]"
                  style={{ ...EVENT_GRID_STYLE, borderColor: tokens.borderSubtle }}
                >
                  <span
                    className="font-mono tabular-nums whitespace-nowrap"
                    style={{ color: tokens.textMuted }}
                  >
                    {event.at}
                  </span>
                  <span className="inline-flex items-center gap-1 min-w-0">
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: color,
                        boxShadow: `0 0 4px ${color}`
                      }}
                    />
                    <span
                      className="font-mono text-[8px] uppercase truncate whitespace-nowrap"
                      style={{ color }}
                    >
                      {event.level}
                    </span>
                  </span>
                  <span className="min-w-0 flex items-baseline gap-1.5">
                    <span
                      className="shrink-0 px-1 rounded text-[8px] font-mono"
                      style={{
                        backgroundColor: tokens.surfaceSubtle,
                        color: tokens.textSecondary
                      }}
                    >
                      {event.source}
                    </span>
                    <span
                      className="min-w-0 break-words"
                      style={{ color: tokens.textPrimary }}
                    >
                      {event.message}
                    </span>
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </NexusPanel>
  );
}
