import type { CSSProperties, Dispatch, ReactNode, SetStateAction } from 'react';
import type { LucideIcon } from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  Theme                                                                     */
/* -------------------------------------------------------------------------- */

export type ThemeMode = 'dark' | 'light';

export interface NexusTokens {
  isDark: boolean;
  accent: string;
  accentSoft: string;
  accentGlow: string;
  accentBorder: string;
  appBg: string;
  titleBg: string;
  menuBg: string;
  toolbarBg: string;
  panelBg: string;
  panelHeaderBg: string;
  surfaceSubtle: string;
  surfaceHover: string;
  inputBg: string;
  border: string;
  borderSubtle: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  gridLine: string;
  windowShadow: string;
  panelShadow: string;
  scrollTrack: string;
  scrollThumb: string;
  scrollThumbHover: string;
}

export interface NexusThemeContextValue {
  tokens: NexusTokens;
  themeMode: ThemeMode;
  setThemeMode: Dispatch<SetStateAction<ThemeMode>>;
  accentColor: string;
  setAccentColor: Dispatch<SetStateAction<string>>;
  fontScale: number;
  setFontScale: Dispatch<SetStateAction<number>>;
  showSlotBounds: boolean;
  setShowSlotBounds: Dispatch<SetStateAction<boolean>>;
}

export interface NexusThemeProviderProps {
  children: ReactNode;
  /** Initial colour scheme. Defaults to `dark`. */
  defaultMode?: ThemeMode;
  /** Initial accent colour (hex). Defaults to Electric Blue. */
  defaultAccent?: string;
  /** Initial global font scale, clamped to 0.85 - 1.30. Defaults to 1.05. */
  defaultFontScale?: number;
  /** Persist the user's choices in `localStorage`. Defaults to `true`. */
  persist?: boolean;
  /** Storage key used when `persist` is enabled. */
  storageKey?: string;
}

export type NexusCssVariables = CSSProperties & {
  [key: `--nexus-${string}`]: string | number;
};

/* -------------------------------------------------------------------------- */
/*  Layout primitives                                                         */
/* -------------------------------------------------------------------------- */

export interface SlotSize {
  width: number;
  height: number;
  isNarrow: boolean;
  isCompact: boolean;
}

export interface NexusSlotProps {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Optional label rendered in the slot-bounds debug overlay. */
  label?: string;
}

export interface NexusSplitterProps {
  orientation?: 'vertical' | 'horizontal';
  onDrag: (delta: number) => void;
}

export interface NexusPanelProps {
  title?: ReactNode;
  icon?: LucideIcon;
  tools?: ReactNode;
  children?: ReactNode;
  className?: string;
  bodyClassName?: string;
  noPadding?: boolean;
  onPopout?: () => void;
  onSplitH?: () => void;
  onSplitV?: () => void;
}

export interface NexusWindowProps {
  id: string;
  title: ReactNode;
  initialX?: number;
  initialY?: number;
  initialWidth?: number;
  initialHeight?: number;
  zIndex?: number;
  onFocus?: (id: string) => void;
  onClose?: (id: string) => void;
  children?: ReactNode;
}

/* -------------------------------------------------------------------------- */
/*  Widgets                                                                   */
/* -------------------------------------------------------------------------- */

export type NodeStatus = 'Active' | 'Warning' | 'Error' | 'Idle';
export type NodePriority = 'High' | 'Normal' | 'Low';

export interface ServiceNode {
  id: number;
  node: string;
  status: NodeStatus;
  throughput: string;
  load: number;
  priority: NodePriority;
}

export interface DataGridWidgetProps {
  rows: ServiceNode[];
  setRows: Dispatch<SetStateAction<ServiceNode[]>>;
  onEditNode?: (row: ServiceNode) => void;
  onToast?: (message: string) => void;
}

export interface SystemOverrideConfig {
  nodeName: string;
  routingEnabled: boolean;
  threshold: number;
  aclMode: string;
}

export interface SystemOverrideWidgetProps {
  initialNodeName?: string;
  onApply?: (config: SystemOverrideConfig) => void;
  onCancel?: () => void;
}

export interface UIControlsWidgetProps {
  onToast?: (message: string) => void;
}

export interface NavigationTreeWidgetProps {
  selectedNode?: string;
  onSelectNode?: (id: string) => void;
}

export type NexusTreeBadgeTone =
  | 'neutral'
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger';

export interface NexusTreeNode {
  id: string;
  label: string;
  icon?: LucideIcon;
  badge?: string | number;
  badgeTone?: NexusTreeBadgeTone;
  disabled?: boolean;
  children?: NexusTreeNode[];
}

export interface NexusTreeViewProps {
  nodes: readonly NexusTreeNode[];
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onSelect?: (node: NexusTreeNode) => void;
  expandedIds?: readonly string[];
  defaultExpandedIds?: readonly string[];
  onExpandedChange?: (expandedIds: string[]) => void;
  renderTrailing?: (node: NexusTreeNode) => ReactNode;
  showGuides?: boolean;
  maxHeight?: number | string;
  ariaLabel?: string;
  ariaDescribedBy?: string;
  className?: string;
}

export interface NexusDatePickerProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  label: string;
  invalid?: boolean;
  active?: boolean;
  required?: boolean;
  describedBy?: string;
  min?: string;
  max?: string;
  placeholder?: string;
  className?: string;
}

export type WidgetType = 'grid' | 'analytics' | 'controls' | 'tree' | 'override';

export interface SharedWidgetProps {
  rows: ServiceNode[];
  setRows: Dispatch<SetStateAction<ServiceNode[]>>;
  selectedNav: string;
  setSelectedNav: Dispatch<SetStateAction<string>>;
  onEditNode: (row: ServiceNode) => void;
  onToast: (message: string) => void;
}

export interface WidgetRendererProps {
  widgetType: WidgetType;
  sharedProps: SharedWidgetProps;
}

export interface NexusSlotNodeProps {
  initialWidget?: WidgetType;
  title?: string;
  sharedProps: SharedWidgetProps;
}

/* -------------------------------------------------------------------------- */
/*  Desktop shell                                                             */
/* -------------------------------------------------------------------------- */

export interface FloatingWindowState {
  id: string;
  title: string;
  widget: WidgetType;
  nodeName?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
}

export interface SpawnWindowOptions {
  nodeName?: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
}

export interface WindowManagerContextValue {
  windows: FloatingWindowState[];
  spawnWindow: (
    widget: WidgetType,
    title: string,
    options?: SpawnWindowOptions
  ) => void;
  focusWindow: (id: string) => void;
}

export interface WorkbenchTab {
  id: string;
  label: string;
  type: WidgetType | 'nested';
  closable: boolean;
}

export type NexusMenuItem =
  | { type: 'separator' }
  | {
      type?: undefined;
      label: string;
      children?: NexusMenuItem[];
      action?: () => void;
      badge?: string;
      badgeAccent?: boolean;
      checked?: boolean;
    };

export interface NexusMenuDropdownProps {
  items: NexusMenuItem[];
  onCloseMenu?: () => void;
  depth?: number;
}
