# API reference

Everything below is exported from the library entry point:

```ts
import {
  NexusThemeProvider,
  useNexusTheme,
  NexusSlot,
  NexusPanel
} from 'hercules-hexus-framework';
```

Source: [`src/nexus/index.ts`](../src/nexus/index.ts).

## 1. Theme

### 1.1. `NexusThemeProvider`

```tsx
<NexusThemeProvider
  defaultMode="dark"
  defaultAccent="#3B82F6"
  defaultFontScale={1.05}
  persist
  storageKey="hexus.preferences.v4"
>
  {children}
</NexusThemeProvider>
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | Subtree with access to the theme. |
| `defaultMode` | `'dark' \| 'light'` | `'dark'` | Initial mode (ignored if storage holds a valid value). |
| `defaultAccent` | `string` | `'#3B82F6'` | Initial accent; must be hex, otherwise fallback. |
| `defaultFontScale` | `number` | `1.05` | Initial scale, clamped to 0.85–1.30. |
| `persist` | `boolean` | `true` | Persist preferences in `localStorage`. |
| `storageKey` | `string` | `'hexus.preferences.v4'` | Storage key. |

The provider **renders no DOM**. The application root must have the `nexus-root`
class and receive variables from `themeToCssVariables()`.

### 1.2. `useNexusTheme()`

Returns `NexusThemeContextValue`:

| Field | Type | Description |
| --- | --- | --- |
| `tokens` | `NexusTokens` | Resolved theme colours. |
| `themeMode` | `'dark' \| 'light'` | Current mode. |
| `setThemeMode` | `Dispatch<SetStateAction<ThemeMode>>` | Change mode (value or updater). |
| `accentColor` | `string` | Accent hex. |
| `setAccentColor` | `Dispatch<SetStateAction<string>>` | Change accent. |
| `fontScale` | `number` | Scale 0.85–1.30. |
| `setFontScale` | `Dispatch<SetStateAction<number>>` | Change scale; the value is clamped. |
| `showSlotBounds` | `boolean` | Debug slot outlines. |
| `setShowSlotBounds` | `Dispatch<SetStateAction<boolean>>` | Toggle debugging. |

Outside the provider the hook throws
`Error('useNexusTheme() must be used inside a <NexusThemeProvider>.')`.

### 1.3. `useSlotSize()`

Returns `SlotSize`:

```ts
interface SlotSize {
  width: number;
  height: number;
  isNarrow: boolean;  // width < 430
  isCompact: boolean; // height < 240
}
```

Outside `NexusSlot` it returns the default
`{ width: 600, height: 400, isNarrow: false, isCompact: false }`.

### 1.4. `useWindowManager()`

Returns `WindowManagerContextValue`:

```ts
interface WindowManagerContextValue {
  windows: FloatingWindowState[];
  spawnWindow: (
    widget: WidgetType,
    title: string,
    options?: SpawnWindowOptions
  ) => void;
  focusWindow: (id: string) => void;
}
```

Outside `WindowManagerProvider` the hook throws `Error`.

### 1.5. Token functions

#### `buildTokens(mode, accent): NexusTokens`

Pure function building tokens. The accent is validated; an invalid hex falls
back to `#3B82F6`.

```ts
const tokens = buildTokens('light', '#10B981');
tokens.accentSoft; // 'rgba(16, 185, 129, 0.1)'
tokens.appBg;      // '#EDF2F7'
```

#### `themeToCssVariables(tokens, fontScale): NexusCssVariables`

Maps tokens to CSS variables. Spread the result onto the `.nexus-root` element:

```tsx
<div className="nexus-root" style={themeToCssVariables(tokens, fontScale)}>
```

Published variables: `--nexus-scale`, `--nexus-accent`, `--nexus-accent-soft`,
`--nexus-accent-border`, `--nexus-accent-glow`, `--nexus-scroll-track`,
`--nexus-scroll-thumb`, `--nexus-scroll-thumb-hover`.

#### `hexToRgba(hex, alpha): string`

Accepts `#RGB` and `#RRGGBB`; replaces invalid input with the default accent.
Returns `rgba(r, g, b, alpha)`.

#### `clampFontScale(value): number`

Rounds to 2 decimals and clamps to `[MIN_FONT_SCALE, MAX_FONT_SCALE]`.
`NaN`/`Infinity` → `DEFAULT_FONT_SCALE`.

#### `isHexColor(value): value is string`

Type guard for `#RGB`/`#RRGGBB`.

#### Constants

| Constant | Value |
| --- | --- |
| `ACCENT_PRESETS` | Blue `#3B82F6`, Emerald `#10B981`, Violet `#8B5CF6`, Orange `#FF8A00`. |
| `DEFAULT_ACCENT` | `#3B82F6` |
| `DEFAULT_FONT_SCALE` | `1.05` |
| `MIN_FONT_SCALE` | `0.85` |
| `MAX_FONT_SCALE` | `1.3` |
| `DEFAULT_STORAGE_KEY` | `'hexus.preferences.v4'` |

### 1.6. `NexusTokens`

```ts
interface NexusTokens {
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
```

## 2. Layout

### 2.1. `NexusSlot`

```tsx
<NexusSlot label="Center: Form details" className="flex-1" style={{ padding: 0 }}>
  {children}
</NexusSlot>
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` | — | Slot content. |
| `className` | `string` | `''` | Extra classes. Base: `relative min-w-0 min-h-0 flex flex-col overflow-hidden`. |
| `style` | `CSSProperties` | `{}` | Inline styles. |
| `label` | `string` | — | Label shown in the debug overlay (`showSlotBounds`). |

Behaviour:

- measures its size after mount and on changes (`ResizeObserver`),
- provides `SlotSizeContext`,
- draws a dashed outline and a size badge when `showSlotBounds === true`.

### 2.2. `NexusSplitter`

```tsx
<NexusSplitter
  orientation="vertical"
  onDrag={(dx) => setNavWidth((w) => clamp(w + dx))}
/>
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | `vertical` = vertical line, drag in X; `horizontal` = horizontal line, drag in Y. |
| `onDrag` | `(delta: number) => void` | — | Called on every mouse move; `delta` is `dx` or `dy` since the last event. |

The splitter does not know the layout model — it only reports deltas. Clamping
(min/max) is the parent's responsibility.

### 2.3. `NexusPanel`

```tsx
<NexusPanel
  title="TELEMETRY"
  icon={Activity}
  tools={<button>…</button>}
  onSplitH={…}
  onSplitV={…}
  onPopout={…}
  noPadding
>
  {children}
</NexusPanel>
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `ReactNode` | — | When `undefined`, the header is not rendered. |
| `icon` | `LucideIcon` | — | Icon next to the title. |
| `tools` | `ReactNode` | — | Extra header tools (before split/popout). |
| `children` | `ReactNode` | — | Panel body. |
| `className` | `string` | `''` | Outer container classes. |
| `bodyClassName` | `string` | `''` | Body classes. |
| `noPadding` | `boolean` | `false` | Disables `p-2.5` in the body. |
| `onSplitH` | `() => void` | — | Shows the "Nest Horizontal Split" icon. |
| `onSplitV` | `() => void` | — | Shows the "Nest Vertical Split" icon. |
| `onPopout` | `() => void` | — | Shows the popout icon. |

### 2.4. `NexusWindow`

```tsx
<NexusWindow
  id="win-1"
  title="SYSTEM OVERRIDE CONFIGURATION"
  initialX={245}
  initialY={192}
  initialWidth={365}
  initialHeight={232}
  zIndex={35}
  onFocus={focusWindow}
  onClose={closeWindow}
>
  {children}
</NexusWindow>
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | — | Identifier passed to focus/close. |
| `title` | `ReactNode` | — | Title bar text. |
| `initialX` / `initialY` | `number` | `160` / `96` | Initial position (`fixed`). |
| `initialWidth` / `initialHeight` | `number` | `370` / `250` | Initial size. |
| `zIndex` | `number` | `30` | Layer. |
| `onFocus` | `(id: string) => void` | — | Called on `mousedown` and drag. |
| `onClose` | `(id: string) => void` | — | Called by the X button. |
| `children` | `ReactNode` | — | Content inside an adaptive `NexusSlot`. |

Behaviour:

- drag by the title bar (min. 8 px from screen edges),
- resize in the bottom-right corner (min. 290×190),
- maximize to `top: 68`, `bottom: 34`, `left/right: 16`,
- `initial*` values are only used on mount.

### 2.5. `NexusSlotNode`

```tsx
<NexusSlotNode
  initialWidget="analytics"
  title="TELEMETRY & RESOURCE ANALYTICS"
  sharedProps={sharedProps}
/>
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `initialWidget` | `WidgetType` | `'analytics'` | Initial widget. |
| `title` | `string` | — | Panel title; when omitted, the widget name is used. |
| `sharedProps` | `SharedWidgetProps` | — | Data and callbacks passed to widgets. |

The node:

- renders `NexusPanel` inside `NexusSlot`,
- allows switching the widget via `<select>`,
- splits into HBox/VBox (header icons),
- pops out into `NexusWindow` via `useWindowManager()`.

### 2.6. `WidgetRenderer`

```tsx
<WidgetRenderer widgetType="grid" sharedProps={sharedProps} />
```

Mapping:

| `widgetType` | Component |
| --- | --- |
| `'grid'` | `DataGridWidget` |
| `'analytics'` | `TelemetryAnalyticsWidget` |
| `'controls'` | `UIControlsWidget` |
| `'tree'` | `NavigationTreeWidget` |
| `'override'` | `SystemOverrideWidget` |

Unknown types fall into the `default` branch (telemetry).

### 2.7. `WindowManagerProvider`

```tsx
<WindowManagerProvider
  windows={windows}
  spawnWindow={spawnWindow}
  focusWindow={focusWindow}
>
  {children}
</WindowManagerProvider>
```

| Prop | Type |
| --- | --- |
| `windows` | `FloatingWindowState[]` |
| `spawnWindow` | `(widget, title, options?) => void` |
| `focusWindow` | `(id: string) => void` |
| `children` | `ReactNode` |

## 3. Widgets

### 3.1. `DataGridWidget`

| Prop | Type | Description |
| --- | --- | --- |
| `rows` | `ServiceNode[]` | Row store. |
| `setRows` | `Dispatch<SetStateAction<ServiceNode[]>>` | Store mutations (delete, add). |
| `onEditNode` | `(row: ServiceNode) => void` | Edit / popout icon. |
| `onToast` | `(message: string) => void` | Notifications (lock, share, refresh…). |

Features: selection (checkbox), status filter (cyclic), search,
edit/delete/lock/share/popout, demo pagination, narrow mode.

### 3.2. `TelemetryAnalyticsWidget`

No props. Uses `useNexusTheme()` (tokens + `fontScale`) and `useSlotSize()`
(`isNarrow`). Renders three spline series, a bar chart and three gauge rings.

### 3.3. `UIControlsWidget`

| Prop | Type | Description |
| --- | --- | --- |
| `onToast` | `(message: string) => void` | Action messages. |

Contains a breadcrumb, stepper, framework tags with tooltip, color picker
(connected to the theme), upload, avatar group and a dual-thumb range slider.

### 3.4. `NavigationTreeWidget`

A thin wrapper around `NexusTreeView` (dotted guides, chevrons, badges).

| Prop | Type | Description |
| --- | --- | --- |
| `selectedNode` | `string` | Active node. |
| `onSelectNode` | `(id: string) => void` | Leaf/group selection. |

### 3.5. `NexusTreeView`

| Prop | Type | Description |
| --- | --- | --- |
| `nodes` | `readonly NexusTreeNode[]` | Hierarchy with recursive `children`. |
| `selectedId` / `defaultSelectedId` | `string \| null` | Controlled / initial selection. |
| `onSelect` | `(node: NexusTreeNode) => void` | Node selection (click, Enter, Space). |
| `expandedIds` / `defaultExpandedIds` | `readonly string[]` | Controlled / initial expansion. |
| `onExpandedChange` | `(expandedIds: string[]) => void` | Expansion change (chevron, arrows, double-click). |
| `renderTrailing` | `(node: NexusTreeNode) => ReactNode` | Right slot: badge, trash, actions. |
| `showGuides` | `boolean` | Dotted hierarchy guides (default `true`). |
| `maxHeight` | `number \| string` | Height of the scrollable container. |
| `ariaLabel` / `ariaDescribedBy` | `string` | Accessible tree name and description. |
| `className` | `string` | Extra container classes. |

Renders `role="tree"` and flat `role="treeitem"` elements with `aria-level`,
`aria-posinset`, `aria-setsize`, `aria-expanded`, `aria-selected` and
`aria-disabled`; supports `ArrowUp/Down`, `Home/End`, `ArrowRight/Left`,
`Enter/Space` and roving `tabIndex`. Details and screenshot:
[widgets.md](widgets.md#5-nexustreeview-and-navigationtreewidget).

### 3.6. `NexusDatePicker`

A themed calendar with a `role="dialog"` popover, a 6×7 grid and keyboard
support (`Arrow*`, `Home/End`, `PageUp/Down`, `Escape`).

| Prop | Type | Description |
| --- | --- | --- |
| `value` | `string` | ISO date `YYYY-MM-DD` or `''`. |
| `onChange` | `(value: string) => void` | Date selection or clearing. |
| `label` | `string` | Accessible name of the trigger and dialog. |
| `invalid` / `active` | `boolean` | Red error border / active accent. |
| `required` | `boolean` | `aria-required` on the trigger. |
| `describedBy` | `string` | `aria-describedby` for hint/errors. |
| `min` / `max` | `string` | ISO range (out-of-range days disabled). |
| `placeholder` | `string` | Text when empty (default `Select date`). |
| `id` / `className` | `string` | Trigger identifier and classes. |

Details and screenshot: [widgets.md](widgets.md#6-nexusdatepicker).

### 3.7. `SystemOverrideWidget`

| Prop | Type | Description |
| --- | --- | --- |
| `initialNodeName` | `string` | Defaults to `'cluster-node-01'`. |
| `onApply` | `(config: SystemOverrideConfig) => void` | Form confirmation. |
| `onCancel` | `() => void` | Cancellation. |

```ts
interface SystemOverrideConfig {
  nodeName: string;
  routingEnabled: boolean;
  threshold: number;
  aclMode: string;
}
```

## 4. Shared types

### `NexusSlotProps`, `NexusSplitterProps`, `NexusPanelProps`, `NexusWindowProps`

```ts
interface NexusSlotProps {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  label?: string;
}

interface NexusSplitterProps {
  orientation?: 'vertical' | 'horizontal';
  onDrag: (delta: number) => void;
}

interface NexusPanelProps {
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

interface NexusWindowProps {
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
```

### `ServiceNode`

```ts
type NodeStatus = 'Active' | 'Warning' | 'Error' | 'Idle';
type NodePriority = 'High' | 'Normal' | 'Low';

interface ServiceNode {
  id: number;
  node: string;
  status: NodeStatus;
  throughput: string;
  load: number;
  priority: NodePriority;
}
```

### `NexusTreeNode`

```ts
type NexusTreeBadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

interface NexusTreeNode {
  id: string;
  label: string;
  icon?: LucideIcon;
  badge?: string | number;
  badgeTone?: NexusTreeBadgeTone;
  disabled?: boolean;
  children?: NexusTreeNode[];
}
```

### `NexusTreeViewProps`

```ts
interface NexusTreeViewProps {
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
```

### `NexusDatePickerProps`

```ts
interface NexusDatePickerProps {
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
```

### `WidgetType`

```ts
type WidgetType = 'grid' | 'analytics' | 'controls' | 'tree' | 'override';
```

### `SharedWidgetProps`

```ts
interface SharedWidgetProps {
  rows: ServiceNode[];
  setRows: Dispatch<SetStateAction<ServiceNode[]>>;
  selectedNav: string;
  setSelectedNav: Dispatch<SetStateAction<string>>;
  onEditNode: (row: ServiceNode) => void;
  onToast: (message: string) => void;
}
```

### `WidgetRendererProps` / `NexusSlotNodeProps`

```ts
interface WidgetRendererProps {
  widgetType: WidgetType;
  sharedProps: SharedWidgetProps;
}

interface NexusSlotNodeProps {
  initialWidget?: WidgetType;
  title?: string;
  sharedProps: SharedWidgetProps;
}
```

### `DataGridWidgetProps`, `UIControlsWidgetProps`, `NavigationTreeWidgetProps`, `SystemOverrideWidgetProps`

```ts
interface DataGridWidgetProps {
  rows: ServiceNode[];
  setRows: Dispatch<SetStateAction<ServiceNode[]>>;
  onEditNode?: (row: ServiceNode) => void;
  onToast?: (message: string) => void;
}

interface UIControlsWidgetProps {
  onToast?: (message: string) => void;
}

interface NavigationTreeWidgetProps {
  selectedNode?: string;
  onSelectNode?: (id: string) => void;
}

interface SystemOverrideWidgetProps {
  initialNodeName?: string;
  onApply?: (config: SystemOverrideConfig) => void;
  onCancel?: () => void;
}
```

### `FloatingWindowState`

```ts
interface FloatingWindowState {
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
```

### `SpawnWindowOptions`

```ts
interface SpawnWindowOptions {
  nodeName?: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
}
```

### `WindowManagerContextValue`

```ts
interface WindowManagerContextValue {
  windows: FloatingWindowState[];
  spawnWindow: (
    widget: WidgetType,
    title: string,
    options?: SpawnWindowOptions
  ) => void;
  focusWindow: (id: string) => void;
}
```

### `WorkbenchTab`

```ts
interface WorkbenchTab {
  id: string;
  label: string;
  type: WidgetType | 'nested';
  closable: boolean;
}
```

### `NexusMenuItem`

```ts
type NexusMenuItem =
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
```

## 5. Composition example

```tsx
import { useState } from 'react';
import {
  NexusPanel,
  NexusSlot,
  NexusSplitter,
  NexusThemeProvider,
  NexusWindow,
  themeToCssVariables,
  useNexusTheme
} from 'hercules-hexus-framework';

function Workbench() {
  const { tokens, fontScale } = useNexusTheme();
  const [ratio, setRatio] = useState(50);

  return (
    <div
      className="nexus-root w-screen h-screen flex flex-col"
      style={{
        ...themeToCssVariables(tokens, fontScale),
        backgroundColor: tokens.appBg,
        color: tokens.textPrimary,
        colorScheme: tokens.isDark ? 'dark' : 'light'
      }}
    >
      <div className="flex flex-1 min-h-0">
        <div style={{ width: `${ratio}%` }} className="flex min-w-0">
          <NexusSlot label="Left">
            <NexusPanel title="LEFT">A</NexusPanel>
          </NexusSlot>
        </div>
        <NexusSplitter
          orientation="vertical"
          onDrag={(dx) => setRatio((r) => Math.min(80, Math.max(20, r + dx / 10)))}
        />
        <div className="flex flex-1 min-w-0">
          <NexusSlot label="Right">
            <NexusPanel title="RIGHT">B</NexusPanel>
          </NexusSlot>
        </div>
      </div>

      <NexusWindow id="demo" title="FLOATING" initialX={240} initialY={140}>
        <NexusPanel title="IN A WINDOW">C</NexusPanel>
      </NexusWindow>
    </div>
  );
}

export default function App() {
  return (
    <NexusThemeProvider>
      <Workbench />
    </NexusThemeProvider>
  );
}
```

`NexusWindow` works without `WindowManagerProvider` (it manages its own
position). The provider is required only for `NexusSlotNode` and the popout
mechanism.