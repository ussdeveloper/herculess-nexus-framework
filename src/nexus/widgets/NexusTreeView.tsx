import {
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode
} from 'react';
import { ChevronRight } from 'lucide-react';
import { useNexusTheme } from '../theme/hooks';
import { hexToRgba } from '../theme/tokens';
import type {
  NexusTokens,
  NexusTreeBadgeTone,
  NexusTreeNode,
  NexusTreeViewProps
} from '../types';

const BASE_PADDING = 4;
const INDENT = 18;
const CHEVRON_CENTER = 8;
const BRANCH_WIDTH = INDENT - CHEVRON_CENTER;
const ROW_HEIGHT = 28;

interface VisibleTreeEntry {
  node: NexusTreeNode;
  depth: number;
  parentId: string | null;
  guides: readonly boolean[];
  isLast: boolean;
  hasChildren: boolean;
  expanded: boolean;
  posInSet: number;
  setSize: number;
}

function flattenVisible(
  nodes: readonly NexusTreeNode[],
  expandedSet: ReadonlySet<string>,
  depth = 0,
  guides: readonly boolean[] = [],
  parentId: string | null = null
): VisibleTreeEntry[] {
  const entries: VisibleTreeEntry[] = [];
  nodes.forEach((node, index) => {
    const isLast = index === nodes.length - 1;
    const children = node.children ?? [];
    const hasChildren = children.length > 0;
    const expanded = hasChildren && expandedSet.has(node.id);

    entries.push({
      node,
      depth,
      parentId,
      guides,
      isLast,
      hasChildren,
      expanded,
      posInSet: index + 1,
      setSize: nodes.length
    });

    if (expanded) {
      const childGuides = depth === 0 ? [] : [...guides, !isLast];
      entries.push(
        ...flattenVisible(children, expandedSet, depth + 1, childGuides, node.id)
      );
    }
  });
  return entries;
}

function badgeStyle(
  tone: NexusTreeBadgeTone | undefined,
  tokens: NexusTokens
): CSSProperties {
  switch (tone) {
    case 'accent':
      return {
        backgroundColor: tokens.accentSoft,
        borderColor: tokens.accentBorder,
        color: tokens.accent
      };
    case 'success':
      return {
        backgroundColor: hexToRgba('#10B981', 0.12),
        borderColor: hexToRgba('#10B981', 0.35),
        color: '#10B981'
      };
    case 'warning':
      return {
        backgroundColor: hexToRgba('#FF8A00', 0.12),
        borderColor: hexToRgba('#FF8A00', 0.35),
        color: '#FF8A00'
      };
    case 'danger':
      return {
        backgroundColor: hexToRgba('#FF4D6D', 0.12),
        borderColor: hexToRgba('#FF4D6D', 0.35),
        color: '#FF4D6D'
      };
    case 'neutral':
    default:
      return {
        backgroundColor: tokens.surfaceSubtle,
        borderColor: tokens.borderSubtle,
        color: tokens.textSecondary
      };
  }
}

export function NexusTreeView({
  nodes,
  selectedId,
  defaultSelectedId = null,
  onSelect,
  expandedIds,
  defaultExpandedIds,
  onExpandedChange,
  renderTrailing,
  showGuides = true,
  maxHeight,
  ariaLabel = 'Tree view',
  ariaDescribedBy,
  className
}: NexusTreeViewProps) {
  const { tokens } = useNexusTheme();
  const [internalExpanded, setInternalExpanded] = useState<Set<string>>(
    () => new Set(defaultExpandedIds ?? [])
  );
  const [internalSelected, setInternalSelected] = useState<string | null>(
    defaultSelectedId
  );
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const rowRefs = useRef(new Map<string, HTMLDivElement>());

  const expandedSet = useMemo(
    () => new Set(expandedIds ?? internalExpanded),
    [expandedIds, internalExpanded]
  );
  const selected = selectedId !== undefined ? selectedId : internalSelected;
  const visibleEntries = useMemo(
    () => flattenVisible(nodes, expandedSet),
    [nodes, expandedSet]
  );
  const enabledEntries = useMemo(
    () => visibleEntries.filter((entry) => !entry.node.disabled),
    [visibleEntries]
  );

  const activeTabStopId =
    focusedId !== null &&
    visibleEntries.some(
      (entry) => entry.node.id === focusedId && !entry.node.disabled
    )
      ? focusedId
      : selected !== null &&
          visibleEntries.some(
            (entry) => entry.node.id === selected && !entry.node.disabled
          )
        ? selected
        : enabledEntries[0]?.node.id ?? null;

  const guideColor = hexToRgba(tokens.textMuted, tokens.isDark ? 0.58 : 0.72);

  const focusNode = (id: string) => {
    setFocusedId(id);
    rowRefs.current.get(id)?.focus();
  };

  const toggleNode = (id: string) => {
    const next = new Set(expandedSet);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    if (expandedIds === undefined) {
      setInternalExpanded(next);
    }
    onExpandedChange?.(Array.from(next));
  };

  const selectNode = (node: NexusTreeNode) => {
    if (node.disabled) return;
    if (selectedId === undefined) {
      setInternalSelected(node.id);
    }
    onSelect?.(node);
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLDivElement>,
    entry: VisibleTreeEntry
  ) => {
    const { node } = entry;
    const enabledIndex = enabledEntries.findIndex(
      (item) => item.node.id === node.id
    );

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        const next = enabledEntries[enabledIndex + 1];
        if (next) focusNode(next.node.id);
        break;
      }
      case 'ArrowUp': {
        event.preventDefault();
        const previous = enabledEntries[enabledIndex - 1];
        if (previous) focusNode(previous.node.id);
        break;
      }
      case 'Home': {
        event.preventDefault();
        const first = enabledEntries[0];
        if (first) focusNode(first.node.id);
        break;
      }
      case 'End': {
        event.preventDefault();
        const last = enabledEntries[enabledEntries.length - 1];
        if (last) focusNode(last.node.id);
        break;
      }
      case 'ArrowRight': {
        event.preventDefault();
        if (!entry.hasChildren) break;
        if (!entry.expanded) {
          toggleNode(node.id);
        } else {
          const firstChild = visibleEntries.find(
            (item) => item.parentId === node.id && !item.node.disabled
          );
          if (firstChild) focusNode(firstChild.node.id);
        }
        break;
      }
      case 'ArrowLeft': {
        event.preventDefault();
        if (entry.hasChildren && entry.expanded) {
          toggleNode(node.id);
        } else if (entry.parentId) {
          focusNode(entry.parentId);
        }
        break;
      }
      case 'Enter':
      case ' ': {
        event.preventDefault();
        if (!node.disabled) selectNode(node);
        break;
      }
      default:
        break;
    }
  };

  const guide = (
    key: string,
    kind: 'ancestor' | 'parent' | 'parent-end' | 'branch' | 'stub',
    style: CSSProperties
  ) => (
    <span
      key={key}
      aria-hidden="true"
      data-guide={kind}
      className="pointer-events-none absolute z-0"
      style={{
        borderColor: guideColor,
        borderStyle: 'dotted',
        ...style
      }}
    />
  );

  return (
    <div
      role="tree"
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
      className={`nexus-scroll flex flex-col ${className ?? ''}`}
      style={{
        maxHeight,
        overflowY: maxHeight !== undefined ? 'auto' : undefined
      }}
      onMouseLeave={() => setHoveredId(null)}
    >
      {visibleEntries.length === 0 && (
        <div
          className="px-2 py-3 text-[10px]"
          style={{ color: tokens.textMuted }}
        >
          No items to display.
        </div>
      )}
      {visibleEntries.map((entry) => {
        const { node, depth } = entry;
        const isSelected = selected === node.id;
        const isHovered = hoveredId === node.id;
        const isTabStop = activeTabStopId === node.id;
        const NodeIcon = node.icon;
        const ownColumn = BASE_PADDING + depth * INDENT + CHEVRON_CENTER;
        const parentColumn = BASE_PADDING + (depth - 1) * INDENT + CHEVRON_CENTER;
        const guideLayers: ReactNode[] = [];

        if (showGuides) {
          for (let column = 0; column < depth - 1; column += 1) {
            if (entry.guides[column]) {
              guideLayers.push(
                guide(
                  `ancestor-${column}`,
                  'ancestor',
                  {
                    left: BASE_PADDING + column * INDENT + CHEVRON_CENTER,
                    top: 0,
                    bottom: 0,
                    borderLeftWidth: 1
                  }
                )
              );
            }
          }

          if (depth > 0) {
            guideLayers.push(
              guide(
                'parent',
                entry.isLast ? 'parent-end' : 'parent',
                entry.isLast
                  ? {
                      left: parentColumn,
                      top: 0,
                      height: '50%',
                      borderLeftWidth: 1
                    }
                  : {
                      left: parentColumn,
                      top: 0,
                      bottom: 0,
                      borderLeftWidth: 1
                    }
              )
            );
            guideLayers.push(
              guide('branch', 'branch', {
                left: parentColumn,
                top: '50%',
                width: BRANCH_WIDTH,
                borderTopWidth: 1
              })
            );
          }

          if (entry.expanded) {
            guideLayers.push(
              guide('stub', 'stub', {
                left: ownColumn,
                top: '50%',
                bottom: 0,
                borderLeftWidth: 1
              })
            );
          }
        }

        return (
          <div
            key={node.id}
            ref={(element) => {
              if (element) {
                rowRefs.current.set(node.id, element);
              } else {
                rowRefs.current.delete(node.id);
              }
            }}
            role="treeitem"
            aria-label={node.label}
            aria-level={depth + 1}
            aria-posinset={entry.posInSet}
            aria-setsize={entry.setSize}
            aria-expanded={entry.hasChildren ? entry.expanded : undefined}
            aria-selected={isSelected}
            aria-disabled={node.disabled || undefined}
            data-node-id={node.id}
            tabIndex={isTabStop ? 0 : -1}
            className="nexus-tree-row relative flex items-center gap-1.5 rounded pr-1.5 text-[11px] transition-colors"
            style={{
              height: ROW_HEIGHT,
              flexShrink: 0,
              paddingLeft: BASE_PADDING + depth * INDENT,
              backgroundColor: isSelected
                ? tokens.accentSoft
                : isHovered && !node.disabled
                  ? tokens.surfaceHover
                  : 'transparent',
              color: node.disabled
                ? tokens.textMuted
                : isSelected
                  ? tokens.accent
                  : tokens.textPrimary,
              opacity: node.disabled ? 0.55 : 1,
              cursor: node.disabled ? 'not-allowed' : 'pointer'
            }}
            onClick={(event) => {
              if (node.disabled) return;
              event.currentTarget.focus();
              selectNode(node);
            }}
            onDoubleClick={(event) => {
              if (entry.hasChildren && !node.disabled) {
                event.preventDefault();
                toggleNode(node.id);
              }
            }}
            onFocus={() => setFocusedId(node.id)}
            onKeyDown={(event) => handleKeyDown(event, entry)}
            onMouseEnter={() => setHoveredId(node.id)}
            onMouseLeave={() =>
              setHoveredId((current) => (current === node.id ? null : current))
            }
          >
            {guideLayers}

            {entry.hasChildren ? (
              <button
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                disabled={node.disabled}
                title={
                  entry.expanded
                    ? `Collapse ${node.label}`
                    : `Expand ${node.label}`
                }
                onMouseDown={(event) => event.preventDefault()}
                onClick={(event) => {
                  event.stopPropagation();
                  if (!node.disabled) toggleNode(node.id);
                }}
                onDoubleClick={(event) => event.stopPropagation()}
                className="relative z-10 flex h-4 w-4 shrink-0 items-center justify-center rounded"
                style={{
                  color: isSelected ? tokens.accent : tokens.textMuted
                }}
              >
                <ChevronRight
                  size={11}
                  strokeWidth={1.5}
                  className={`transition-transform duration-150 ${
                    entry.expanded ? 'rotate-90' : ''
                  }`}
                />
              </button>
            ) : (
              <span
                aria-hidden="true"
                className="relative z-10 flex h-4 w-4 shrink-0 items-center justify-center"
              >
                <span
                  className="h-1 w-1 rounded-full"
                  style={{ backgroundColor: guideColor }}
                />
              </span>
            )}

            {NodeIcon && (
              <NodeIcon
                size={12}
                strokeWidth={1.5}
                className="relative z-10 shrink-0"
                style={{
                  color: isSelected
                    ? tokens.accent
                    : depth === 0
                      ? tokens.accent
                      : tokens.textMuted
                }}
              />
            )}

            <span
              className="relative z-10 min-w-0 flex-1 truncate"
              style={{
                fontWeight: isSelected || depth === 0 ? 500 : 400
              }}
              title={node.label}
            >
              {node.label}
            </span>

            <span className="relative z-10 ml-auto flex shrink-0 items-center gap-1.5 pl-2">
              {node.badge !== undefined && (
                <span
                  className="inline-flex h-[15px] min-w-[18px] items-center justify-center rounded-full border px-1.5 font-mono text-[8.5px] leading-none tabular-nums"
                  style={badgeStyle(node.badgeTone, tokens)}
                >
                  {node.badge}
                </span>
              )}
              {renderTrailing && (
                <span
                  className="inline-flex items-center"
                  onClick={(event) => event.stopPropagation()}
                  onDoubleClick={(event) => event.stopPropagation()}
                >
                  {renderTrailing(node)}
                </span>
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}
