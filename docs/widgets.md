# Widgets

Widgets are self-contained presentational components. They do not fetch data
from the network and do not know the shell — they receive data and callbacks
through props or context. That is why the same widgets work in a tab, a bottom
panel, a floating window and a nested slot.

## 1. Overview

| Widget | Type | Inputs | Key features |
| --- | --- | --- | --- |
| `DataGridWidget` | `'grid'` | `rows`, `setRows` | selection, filter, search, CRUD, pagination |
| `TelemetryAnalyticsWidget` | `'analytics'` | theme/slot context | spline, area, bars, donuts, crosshair |
| `UIControlsWidget` | `'controls'` | `onToast` | stepper, tooltip, color picker, upload, slider |
| `NexusTreeView` | — | `nodes`, `selectedId`, `expandedIds`, `renderTrailing` | dotted guides, chevrons, badges, trailing slot, keyboard |
| `NavigationTreeWidget` | `'tree'` | `selectedNode`, `onSelectNode` | cluster tree built on `NexusTreeView` |
| `NexusDatePicker` | — | `value`, `onChange`, `label`, `invalid` | themed calendar, popover, keyboard, min/max |
| `SystemOverrideWidget` | `'override'` | `initialNodeName`, `onApply`, `onCancel` | parameter and ACL form |

All widgets use tokens from `useNexusTheme()` and, apart from the tree and
override, `useSlotSize()`.

## 2. `DataGridWidget`

An `Ext.grid.Panel` counterpart with a lightweight controlled store.

### Props

```ts
interface DataGridWidgetProps {
  rows: ServiceNode[];
  setRows: Dispatch<SetStateAction<ServiceNode[]>>;
  onEditNode?: (row: ServiceNode) => void;
  onToast?: (message: string) => void;
}
```

### Features

- **Selection** — the header checkbox selects/deselects all visible rows; the
  row checkbox toggles a single row. Row `1001` is selected initially.
- **Status filter** — the button cycles through
  `All → Active → Warning → Error → Idle`.
- **Search** — by `id`, node name and priority (case-insensitive).
- **Row actions** — edit, delete, lock, share, popout. The last three emit a
  toast; edit and popout call `onEditNode`.
- **Pagination** — demo only: "Page 1 of 42", "Showing 1–10 of 1,048". Buttons
  change the local page number but do not slice the data. This is deliberate:
  the widget demonstrates the layout, not a backend implementation.
- **Narrow mode** — with `isNarrow`, the Throughput and Priority columns are
  hidden.

### Adding/removing rows

The widget does not create data itself; it mutates the store through `setRows`.
Example from the shell:

```tsx
const handleAddNode = () => {
  const nextId = rows.reduce((max, row) => Math.max(max, row.id), 1000) + 1;
  setRows((prev) => [
    {
      id: nextId,
      node: `Cluster Node ${String(nextId - 1000).padStart(2, '0')}`,
      status: 'Active',
      throughput: '468.2 MB/s',
      load: 27,
      priority: 'High'
    },
    ...prev
  ]);
};
```

### Statuses

The status palette is defined in `DataGridWidget` as `STATUS_STYLE` and uses
semantic colours (not the accent):

| Status | Colour |
| --- | --- |
| Active | `#10B981` |
| Warning | `#FF8A00` |
| Error | `#FF4D6D` |
| Idle | `#94A3B8` |

## 3. `TelemetryAnalyticsWidget`

A visualization widget without props. It consists of:

1. **Multi-series spline chart** (SVG) — Throughput, Network, Latency.
2. **Precision grid** — hairline lines, axis labels in `Roboto Mono`.
3. **Area under the curve** — low-alpha gradients.
4. **Crosshair** — a vertical line and a reading pill on hover.
5. **Bar chart** — three groups of three bars.
6. **Three gauge rings** — CPU, MEM, NET.

### Adaptation

- `isNarrow` switches the bottom section from horizontal to vertical.
- `fontScale` affects SVG label `fontSize` (`Math.min(10.5, 8.5 * fontScale)`).
- Series colours are fixed (green/blue/red), independent of the accent, so the
  chart stays readable in every theme.

### Custom data

The widget is a demo — series are defined inside the component. To connect real
data, lift `series`, `bars` and `gauges` into props:

```tsx
interface TelemetryAnalyticsWidgetProps {
  series: Array<{ name: string; color: string; pts: number[] }>;
  bars: Array<{ group: string; vals: number[] }>;
  gauges: Array<{ label: string; value: number; color: string }>;
}
```

Remember to keep the length of `pts` equal to the number of X labels (7).

## 4. `UIControlsWidget`

A set of controls in one panel — also a living style guide.

| Section | Behaviour |
| --- | --- |
| Breadcrumb | Static path `Home / UI Design / Framework Elements`. |
| Stepper | Four steps; clicking sets the active step. |
| Framework tags | React/Vue/Angular/Svelte/Next.js selection; hover shows a tooltip with state and version. |
| Color picker | `<input type="color">` wired to `setAccentColor()` — changes the theme globally. |
| File upload | Click opens the native dialog; the chosen name is shown and a toast is emitted. |
| Avatar group | Four avatars + a `+3` counter. |
| Buttons | Primary/Success/Warning/Danger — emit a toast. |
| Range slider | Two thumbs (min/max), mouse and arrow-key support, minimum 5% gap. |

### Color picker and theme

This is the only UI place that directly mutates the accent. The change is
immediately visible across the workbench and persisted by the provider.

### Dual range slider

- `pointerdown` on the track picks the nearest thumb,
- `pointermove` on `window` updates the value,
- values are clamped to `[0, 100]` with a minimum 5 gap,
- thumbs have `role="slider"`, `aria-valuemin/max/now` and arrow-key support.

## 5. `NexusTreeView` and `NavigationTreeWidget`

### `NexusTreeView`

A universal tree control exported from the library:

![NexusTreeView — Workspace tree in the demo](assets/workbench-treeview.png)

```tsx
<NexusTreeView
  nodes={WORKSPACE_TREE}
  selectedId={selectedId}
  onSelect={(node) => setSelectedId(node.id)}
  expandedIds={expandedIds}
  onExpandedChange={setExpandedIds}
  renderTrailing={(node) => <RowActions node={node} />}
  showGuides
  maxHeight={308}
  ariaLabel="Workspace tree"
/>
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `nodes` | `readonly NexusTreeNode[]` | — | Node hierarchy (recursive `children`). |
| `selectedId` / `defaultSelectedId` | `string \| null` | `null` | Controlled / initial selection. |
| `onSelect` | `(node) => void` | — | Node selection (click or Enter/Space). |
| `expandedIds` / `defaultExpandedIds` | `readonly string[]` | `[]` | Controlled / initial expansion. |
| `onExpandedChange` | `(ids: string[]) => void` | — | Expansion change (chevron, arrows, double-click). |
| `renderTrailing` | `(node) => ReactNode` | — | Right-aligned slot for actions (e.g. badge, trash). |
| `showGuides` | `boolean` | `true` | Dotted hierarchy guides. |
| `maxHeight` | `number \| string` | — | Height of the scrollable container. |
| `ariaLabel` / `ariaDescribedBy` | `string` | `'Tree view'` | Accessible name and description. |
| `className` | `string` | — | Extra container classes. |

Features:

- **Dotted guides** — vertical and horizontal connectors
  (`data-guide="ancestor | parent | parent-end | branch | stub"`) drawn from
  theme tokens; ancestor lines run through entire subtrees and last children
  end with a half-line.
- **Subtle chevrons** — 11 px `ChevronRight` rotated 90° on expand, a small dot
  for leaves; the chevron is a button with `tabIndex={-1}` (the keyboard uses
  ArrowRight/ArrowLeft).
- **Right slot** — `badge` / `badgeTone` and `renderTrailing` (`ml-auto`) stop
  click propagation, so actions do not change the selection.
- **Keyboard** — `ArrowUp/Down`, `Home/End`, `ArrowRight` (expand / first
  child), `ArrowLeft` (collapse / parent), `Enter`/`Space` (select); roving
  `tabIndex`, `aria-level`, `aria-posinset`, `aria-setsize`, `aria-expanded`,
  `aria-selected`, `aria-disabled`.
- **States** — hover, `accentSoft` selection, `disabled` (skipped in keyboard
  navigation), empty tree.
- **Structure** — visible nodes are flattened in `useMemo`, and guides are
  computed purely from `depth` and `guides` geometry.

Badge tones: `neutral`, `accent`, `success`, `warning`, `danger`.

### `NavigationTreeWidget`

The `'tree'` widget in `WidgetRenderer` is a thin wrapper around
`NexusTreeView`:

```ts
const tree = [
  { id: 'cluster', label: 'Cluster Topology', badge: 12, children: [...] },
  { id: 'telemetry', label: 'Data Telemetry', badge: 4, children: [...] },
  { id: 'policies', label: 'System Policies', children: [...] },
  { id: 'tasks', label: 'Tasks & Jobs' }
];
```

- Groups with children expand/collapse via the chevron; clicking a row selects a
  group or a leaf.
- The active node gets an `accentSoft` background, accent text and icon.
- `cluster`, `telemetry` and `policies` are expanded initially.

## 6. `NexusDatePicker`

A themed date picker with its own popover — no native calendar indicator that
turns black on a dark background:

![NexusDatePicker — open calendar in the dark theme](assets/workbench-calendar.png)

```tsx
<NexusDatePicker
  id="field-release-date"
  label="Release date"
  value={releaseDate}
  onChange={setReleaseDate}
  invalid={hasError}
  required
  describedBy="feedback-release-date"
  min="2026-01-01"
  max="2027-12-31"
/>
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | — | ISO date `YYYY-MM-DD` (or `''`). |
| `onChange` | `(value: string) => void` | — | Date selection or clearing (`''`). |
| `label` | `string` | — | Accessible name of the trigger and calendar dialog. |
| `invalid` / `active` | `boolean` | `false` | Red error border / active field accent. |
| `required` | `boolean` | `false` | Sets `aria-required` on the trigger. |
| `describedBy` | `string` | — | `aria-describedby` (e.g. the hint/error area). |
| `min` / `max` | `string` | — | ISO range; out-of-range days are disabled. |
| `placeholder` | `string` | `'Select date'` | Text when the value is empty. |
| `id` / `className` | `string` | — | Trigger identifier and extra classes. |

Features:

- **Form-field trigger** — `CalendarDays` icon in accent/theme colour, formatted
  date (`14 Dec 2026`), chevron and `aria-invalid`.
- **`role="dialog"` popover** — positioned with `position: fixed`, so it is
  never clipped by scrollable panels; it flips above the field when there is
  not enough space below.
- **Calendar grid** — 6×7 (weeks start on Monday), adjacent-month days, today
  outlined, selected day filled with the accent, previous/next month buttons,
  `Today` and `Clear`.
- **Keyboard** — arrows (day/week), `Home`/`End`, `PageUp`/`PageDown` (month),
  `Shift+PageUp/Down` (year), `Enter`/`Space` selects, `Escape` or outside click
  closes; focus returns to the trigger.
- **Theme consistency** — `ShowcasePanel` uses `NexusDatePicker` for
  `kind: 'date'`, and the `time` field gets a `Clock3` icon and theme-matched
  `color-scheme`, so native indicators are not black on dark backgrounds.

## 7. `SystemOverrideWidget`

A form in the "SYSTEM OVERRIDE CONFIGURATION" style.

### Tabs

| Tab | Fields |
| --- | --- |
| Parameters | Node Name (input with clear), Enable Routing (toggle), Threshold (0–100 + value). |
| Access | Select ACL: Zero-Trust RBAC / Cluster Admin Only / Federated mTLS; token rotation note. |

### Events

```ts
interface SystemOverrideConfig {
  nodeName: string;
  routingEnabled: boolean;
  threshold: number;
  aclMode: string;
}
```

`Apply Changes` calls `onApply(config)`, `Cancel` calls `onCancel()`. In the
shell, `onApply` shows a toast and closes the window.

### State

The form is fully controlled locally; `initialNodeName` is only used on mount.
To synchronize with an external store, add `value`/`onChange` props or a `key`
that forces a remount.

## 8. `WidgetRenderer`

```tsx
export function WidgetRenderer({ widgetType, sharedProps }: WidgetRendererProps) {
  switch (widgetType) {
    case 'grid': return <DataGridWidget {...sharedProps} />;
    case 'analytics': return <TelemetryAnalyticsWidget />;
    case 'controls': return <UIControlsWidget onToast={sharedProps.onToast} />;
    case 'tree': return <NavigationTreeWidget … />;
    case 'override': return <SystemOverrideWidget … />;
    default: return <TelemetryAnalyticsWidget />;
  }
}
```

This is the only place mapping a type to a component. Add new widgets here and
to the `WidgetType` union — details in
[extending.md](extending.md#1-adding-a-new-widget).

## 9. Shared styling rules

1. **Tokens instead of hex values** — every colour comes from `tokens` or is a
   semantic colour (status, chart series).
2. **`nexus-scroll`** on scrollable containers.
3. **`isNarrow` / `isCompact`** instead of media queries.
4. **`min-w-0` / `min-h-0`** on flex elements that must shrink.
5. **No `alert`/`confirm`** — communicate through `onToast`.
6. **`aria-label`** for icon buttons and search fields.
7. **Scale-aware dimensions** — fixed sizes that must follow the font scale use
   `calc(Npx * var(--nexus-scale))`.

## 10. Testing widgets

Widgets can be tested in isolation by wrapping them in a provider:

```tsx
render(
  <NexusThemeProvider persist={false}>
    <NexusSlot label="test">
      <DataGridWidget rows={rows} setRows={setRows} />
    </NexusSlot>
  </NexusThemeProvider>
);
```

`NexusSlot` returns `0×0` in jsdom, so the widget receives `isNarrow = true`. If
you test a wide layout, mock `getBoundingClientRect` or provide a custom
`SlotSizeContext.Provider` (the context is not exported publicly — in internal
tests import it from `src/nexus/theme/contexts`).

See `src/nexus/widgets/NexusTreeView.test.tsx` and
`src/nexus/widgets/NexusDatePicker.test.tsx` for complete examples.