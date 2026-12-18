import { useState } from 'react';
import { ChevronsDown, ChevronsUp, Trash2 } from 'lucide-react';
import { useNexusTheme } from '../../nexus/theme/hooks';
import { hexToRgba } from '../../nexus/theme/tokens';
import { NexusTreeView } from '../../nexus/widgets/NexusTreeView';
import type { NexusTreeNode } from '../../nexus/types';
import type { ShowcaseControl } from '../showcaseData';
import {
  WORKSPACE_TREE,
  WORKSPACE_TREE_BRANCH_IDS,
  WORKSPACE_TREE_DEFAULT_EXPANDED,
  WORKSPACE_TREE_DEPTH,
  WORKSPACE_TREE_NODE_COUNT,
  type DemoTreeNode
} from '../treeDemoData';

export interface TreeShowcaseProps {
  control: ShowcaseControl;
  value: string;
  describedBy?: string;
  onSelect: (node: NexusTreeNode) => void;
  onAction: (control: ShowcaseControl, action: string) => void;
}

export function TreeShowcase({
  control,
  value,
  describedBy,
  onSelect,
  onAction
}: TreeShowcaseProps) {
  const { tokens } = useNexusTheme();
  const [expandedIds, setExpandedIds] = useState<string[]>(() => [
    ...WORKSPACE_TREE_DEFAULT_EXPANDED
  ]);
  const [hoveredActionId, setHoveredActionId] = useState<string | null>(null);

  const expandAll = () => setExpandedIds([...WORKSPACE_TREE_BRANCH_IDS]);
  const collapseAll = () => setExpandedIds([]);

  const toolbarButtonStyle = {
    backgroundColor: tokens.surfaceSubtle,
    borderColor: tokens.borderSubtle,
    color: tokens.textSecondary
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span
          className="font-mono text-[9px] uppercase tracking-wide"
          style={{ color: tokens.textMuted }}
        >
          {WORKSPACE_TREE_NODE_COUNT} nodes · {WORKSPACE_TREE_DEPTH} levels
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={expandAll}
            title="Expand all nodes"
            className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[8.5px] transition-opacity hover:opacity-80"
            style={toolbarButtonStyle}
          >
            <ChevronsDown size={10} strokeWidth={1.5} />
            Expand all
          </button>
          <button
            type="button"
            onClick={collapseAll}
            title="Collapse all nodes"
            className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[8.5px] transition-opacity hover:opacity-80"
            style={toolbarButtonStyle}
          >
            <ChevronsUp size={10} strokeWidth={1.5} />
            Collapse all
          </button>
        </div>
      </div>
      <div
        className="rounded-md border p-1"
        style={{
          backgroundColor: tokens.inputBg,
          borderColor: tokens.borderSubtle
        }}
      >
        <NexusTreeView
          nodes={WORKSPACE_TREE}
          selectedId={value || null}
          onSelect={onSelect}
          expandedIds={expandedIds}
          onExpandedChange={setExpandedIds}
          showGuides
          maxHeight={308}
          ariaLabel={control.label}
          ariaDescribedBy={describedBy}
          renderTrailing={(node) => {
            if (!(node as DemoTreeNode).removable) {
              return <span aria-hidden="true" className="block h-5 w-5" />;
            }
            const hovered = hoveredActionId === node.id;
            return (
              <button
                type="button"
                aria-label={`Remove ${node.label}`}
                title={`Remove ${node.label}`}
                onClick={(event) => {
                  event.stopPropagation();
                  onAction(control, `Remove “${node.label}”`);
                }}
                onMouseEnter={() => setHoveredActionId(node.id)}
                onMouseLeave={() =>
                  setHoveredActionId((current) =>
                    current === node.id ? null : current
                  )
                }
                className="flex h-5 w-5 items-center justify-center rounded transition-colors"
                style={{
                  color: hovered ? '#FF4D6D' : tokens.textMuted,
                  backgroundColor: hovered
                    ? hexToRgba('#FF4D6D', 0.12)
                    : 'transparent'
                }}
              >
                <Trash2 size={11} strokeWidth={1.5} />
              </button>
            );
          }}
        />
      </div>
    </div>
  );
}
