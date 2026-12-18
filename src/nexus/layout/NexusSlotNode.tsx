import { useRef, useState } from 'react';
import { useNexusTheme, useWindowManager } from '../theme/hooks';
import type { NexusSlotNodeProps, WidgetType } from '../types';
import { NexusPanel } from './NexusPanel';
import { NexusSlot } from './NexusSlot';
import { NexusSplitter } from './NexusSplitter';
import { WidgetRenderer } from './WidgetRenderer';

type NexusNodeMode = 'single' | 'split-h' | 'split-v';

/**
 * Recursive composition node: single widget, horizontal split or vertical
 * split. Each split creates two child nodes that can be split again.
 */
export function NexusSlotNode({
  initialWidget = 'analytics',
  title,
  sharedProps
}: NexusSlotNodeProps) {
  const { tokens } = useNexusTheme();
  const { spawnWindow } = useWindowManager();
  const [mode, setMode] = useState<NexusNodeMode>('single');
  const [widgetType, setWidgetType] = useState<WidgetType>(initialWidget);
  const [ratio, setRatio] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleSplitDrag = (delta: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const total = mode === 'split-h' ? rect.width : rect.height;
    if (total <= 0) return;
    setRatio((prev) => Math.min(80, Math.max(20, prev + (delta / total) * 100)));
  };

  if (mode === 'split-h' || mode === 'split-v') {
    const isH = mode === 'split-h';
    return (
      <div
        ref={containerRef}
        className={`flex flex-1 min-w-0 min-h-0 ${isH ? 'flex-row' : 'flex-col'}`}
      >
        <div
          className="flex min-w-0 min-h-0"
          style={isH ? { width: `${ratio}%` } : { height: `${ratio}%` }}
        >
          <NexusSlotNode initialWidget={widgetType} sharedProps={sharedProps} />
        </div>
        <NexusSplitter orientation={isH ? 'vertical' : 'horizontal'} onDrag={handleSplitDrag} />
        <div className="flex flex-1 min-w-0 min-h-0">
          <NexusSlotNode
            initialWidget={widgetType === 'analytics' ? 'controls' : 'analytics'}
            sharedProps={sharedProps}
          />
        </div>
      </div>
    );
  }

  return (
    <NexusSlot label={title || widgetType} className="flex-1">
      <NexusPanel
        title={title || widgetType.toUpperCase()}
        noPadding={widgetType === 'grid'}
        onSplitH={() => setMode('split-h')}
        onSplitV={() => setMode('split-v')}
        onPopout={() => spawnWindow(widgetType, (title || widgetType).toUpperCase())}
        tools={
          <select
            value={widgetType}
            onChange={(e) => setWidgetType(e.target.value as WidgetType)}
            title="Swap Widget in Slot"
            className="text-[9.5px] px-1 py-0.5 rounded border outline-none mr-1 cursor-pointer"
            style={{
              backgroundColor: tokens.inputBg,
              borderColor: tokens.borderSubtle,
              color: tokens.textSecondary
            }}
          >
            <option value="analytics">Analytics</option>
            <option value="controls">UI Controls</option>
            <option value="grid">Data Grid</option>
            <option value="override">Override</option>
            <option value="tree">Nav Tree</option>
          </select>
        }
      >
        <WidgetRenderer widgetType={widgetType} sharedProps={sharedProps} />
      </NexusPanel>
    </NexusSlot>
  );
}
