# Layout engine

The engine consists of four layers: **measurement** (`NexusSlot`), **splitting**
(`NexusSplitter`), **presentation** (`NexusPanel`, `NexusWindow`) and
**composition** (`NexusSlotNode`). None of them knows the global layout — each
one operates on its own fragment.

## 1. `NexusSlot` — measurement and context

```tsx
<NexusSlot label="Center: Form details" className="flex-1">
  {children}
</NexusSlot>
```

### Measurement lifecycle

1. After mount, `getBoundingClientRect()` is called.
2. If `ResizeObserver` exists, it observes the element and updates state on
   every size change.
3. In environments without `ResizeObserver` (older browsers, some tests), a
   fallback listens to `window.resize`.
4. Values are rounded to whole pixels to avoid sub-pixel re-renders.

### Adaptive thresholds

| Field | Condition | Meaning |
| --- | --- | --- |
| `isNarrow` | `width < 430` | Hide secondary columns, switch to a vertical layout. |
| `isCompact` | `height < 240` | Limit the number of vertical elements. |

The thresholds are deliberately small: a slot can be narrow even in a wide
window (e.g. a 30% right column). That is why viewport breakpoints are not used.

### Debugging

The `showSlotBounds` flag (toggled in the toolbar and the View menu) draws:

- a dashed outline in the accent colour,
- a `label · 420×312` badge in the top-right corner.

This is the fastest way to diagnose "why doesn't the widget fit".

## 2. `NexusSplitter` — delta model

```tsx
<NexusSplitter
  orientation="vertical"
  onDrag={(dx) => setNavWidth((w) => clamp(w + dx, 150, 360))}
/>
```

The splitter **does not compute layout**. It reports the delta since the last
mouse event:

- `orientation="vertical"` → vertical line, `delta = dx`, `col-resize` cursor,
- `orientation="horizontal"` → horizontal line, `delta = dy`, `row-resize`
  cursor.

The parent decides what to do with the delta and what the limits are. That is
why the same splitter supports pixels (`westWidth`, `eastWidth`, `southHeight`),
percentages (custom splits) and other units.

### Pattern: pixel limits

```tsx
const [westWidth, setWestWidth] = useState(258);

<NexusSplitter
  orientation="vertical"
  onDrag={(dx) => setWestWidth((w) => Math.min(390, Math.max(215, w + dx)))}
/>
```

For a panel on the right side the delta sign is inverted:

```tsx
<NexusSplitter
  orientation="vertical"
  onDrag={(dx) => setEastWidth((w) => Math.min(460, Math.max(270, w - dx)))}
/>
```

### Pattern: percentage limits

```tsx
const containerRef = useRef<HTMLDivElement>(null);
const [splitPct, setSplitPct] = useState(48);

<NexusSplitter
  orientation="vertical"
  onDrag={(dx) => {
    const width = containerRef.current?.getBoundingClientRect().width ?? 0;
    if (width <= 0) return;
    setSplitPct((p) => Math.min(75, Math.max(25, p + (dx / width) * 100)));
  }}
/>
```

### Limitations

- It listens to `mousemove`/`mouseup` on `window`, so dragging continues outside
  the element.
- No touch or keyboard support. For mobile devices add `pointerdown` or a
  slider/arrow keys — the `onDrag` API stays unchanged.
- Listeners are cleaned up on `mouseup`; unmounting during a drag does not
  remove them (a deliberate simplification from the original).

## 3. `NexusPanel` — presentation shell

The panel is responsible for:

- the header (icon, title, tools),
- optional HBox/VBox/popout buttons,
- the body with or without padding (`noPadding`),
- `overflow-auto` + `nexus-scroll`.

The panel **does not** decide its width or height — it receives them from the
parent (`NexusSlot`, flex, percentages). That is why the same panel works in a
tab, a bottom region and a floating window.

## 4. `NexusSlotNode` — recursive composition

### Modes

```ts
type NexusNodeMode = 'single' | 'split-h' | 'split-v';
```

| Mode | Layout | Splitter |
| --- | --- | --- |
| `single` | `NexusSlot → NexusPanel → WidgetRenderer` | — |
| `split-h` | HBox: two `NexusSlotNode`s + vertical splitter | `vertical` |
| `split-v` | VBox: two `NexusSlotNode`s + horizontal splitter | `horizontal` |

### Recursion

After a split, the node renders **two more nodes**:

```tsx
<NexusSlotNode initialWidget={widgetType} sharedProps={sharedProps} />
<NexusSplitter orientation="vertical" onDrag={handleSplitDrag} />
<NexusSlotNode
  initialWidget={widgetType === 'analytics' ? 'controls' : 'analytics'}
  sharedProps={sharedProps}
/>
```

Each of them can be split again — the tree grows in JSX, without a global
registry of identifiers.

### Ratio

`ratio` starts at 50%. `handleSplitDrag(delta)` converts the delta to a
percentage based on the real container size:

```ts
const total = mode === 'split-h' ? rect.width : rect.height;
setRatio((prev) => Math.min(80, Math.max(20, prev + (delta / total) * 100)));
```

The 20–80% range prevents one side from collapsing.

### Widget switching

The `<select>` in the header sets `widgetType`. Types: `analytics`, `controls`,
`grid`, `override`, `tree`. The new widget receives the same `sharedProps`.

### Popout

`onPopout` calls `spawnWindow(widgetType, title)` from `WindowManagerProvider`.
The shell creates a `NexusWindow` with a **new** `NexusSlotNode` inside — the
window can be split independently of the original.

### Demo limitations

- There is no "unsplit" button after a split; the node stays in split mode until
  unmounted. In production add a `setMode('single')` action in `tools`.
- Mode is not persisted in storage.
- There is no depth limit — a very deep tree increases the number of observers
  and splitters. In practice 3–4 levels are safe.

## 5. `NexusWindow` — floating window

### Positioning

The window is `position: fixed`; position and size are local state:

```tsx
const [pos, setPos] = useState({ x: initialX, y: initialY });
const [dim, setDim] = useState({ w: initialWidth, h: initialHeight });
```

- Drag: via the title bar, except buttons.
- Minimum position: `8px` from the left/top edge.
- No right/bottom clamp (the window can leave the screen).
- Resize: bottom-right corner, minimum size `290×190`.
- Maximize: `top: 68`, `bottom: 34`, `left/right: 16` (accounts for shell bars).

### Z-order

`App` keeps a `zCounter`. Every focus:

1. increments the counter,
2. sets the new `z` for the focused window.

Closing removes the window from the list. Array order does not matter — `z`
does.

### Content

`NexusWindow` always wraps children in `NexusSlot`, so a widget in a window also
gets an adaptive size. This is essential for the grid and telemetry.

## 6. Shell layout (border layout)

`NexusWorkbench` reproduces the ExtJS Border layout in five regions:

```text
┌─────────────────────────────────────────────────────────────┐
│ North: Title bar + Menu bar + Toolbar                       │
├───────────────┬──────────────────────────┬──────────────────┤
│ West          │ Center                   │ East             │
│ COMPONENT     │ FORM CONTROL DETAILS     │ CONTROL          │
│ LIBRARY       │ (form cards)             │ INSPECTOR        │
│ (258 px)      │ (flex)                   │ (318 px)         │
├───────────────┴──────────────────────────┴──────────────────┤
│ South: EVENT CONSOLE (event log)                    ← 190 px │
├─────────────────────────────────────────────────────────────┤
│ Status bar                                                  │
└─────────────────────────────────────────────────────────────┘
```

Dimensions:

| Dimension | Initial | Range | Control |
| --- | --- | --- | --- |
| West width | 258 px | 215–390 px | vertical splitter (`w + dx`) |
| East width | 318 px | 270–460 px | vertical splitter (`w - dx`) |
| South height | 190 px | 150–400 px | horizontal splitter (inverted delta) |

The horizontal splitter between the top area and South uses `h - dy`: dragging
up increases the height of the bottom panel.

Each region is wrapped in a `NexusSlot` with a label (`North: Title, menu &
toolbar`, `West: Component library`, `Center: Form details`, `East: Inspector`,
`South: Event console`). With **Slot Bounds** enabled, all five outlines and
their dimensions are visible — the fastest layout sanity check.

North's `NexusSlot` uses `overflow: visible` so cascading menu dropdowns are not
clipped.

### Five regions

| Region | Component | Role |
| --- | --- | --- |
| North | chrome in `App.tsx` | title bar, cascading menu, toolbar, panel toggles, font scale, search. |
| West | `ComponentLibrary` | menu of 9 categories and 38 controls; search filters categories and controls; the active category expands its list. |
| Center | `ShowcasePanel` | category hero + responsive card grid (2 columns from `xl`); fields have a reserved hint/error area and live validation; every control edits `formState`. |
| East | `InspectorPanel` | selected control: value, properties, validation, usage snippet, form summary, state JSON and tokens. |
| South | `EventConsole` | event stream (time, level, source, message); max 100 entries, newest first. |

#### Form fields, hints and validation

Every field (`isFieldControl`) has a reserved message area below the control
(min height scaled with `--nexus-scale`, 30 px at 100%). When the value is
valid, the area shows the field's `hint`; on error the hint is replaced by an
error message with an icon, and the control receives a red border (`#FF4D6D`), a
red glow and `aria-invalid="true"`. The card receives an `invalid` badge and a
red outline, while the hero counter and status bar show the number of errors.

Validation is shared across the whole demo: `validateControl()` in
`showcaseData.ts` checks required values, email format, `minLength`/`maxLength`,
numeric range and file format. It is used by `ShowcasePanel` (fields),
`InspectorPanel` (Validation section) and `countValidationErrors()` (hero and
status bar).

![Form field with a validation error](assets/workbench-validation.png)

#### Collapsing panels

West and East can collapse into narrow rails (buttons in the toolbar or panel
headers), and South can be hidden with the **Console** button. All toggles are
also available in the **View** menu. When a panel collapses, Center takes its
space and the splitter disappears — the layout leaves no empty areas.

#### Search

The **Search components** field in the toolbar and the filter in West are bound
to the same `globalSearch` state. Typing a query expands categories with
matching controls and hides the rest. Selecting a category or control clears the
filter.

#### Cascading menu

`buildMenuConfig(ctx)` in `src/app/menus.ts` returns a `Record<string,
NexusMenuItem[]>`. Menus receive actions through `ctx`, so they do not know the
shell state (including `selectCategory`, `resetForm`, `resetDemo`, `exportForm`,
`copyFormState`, `clearEventLog`). `NexusMenuDropdown` renders submenus
recursively. North is wrapped in a `NexusSlot` with `overflow: visible`, so
dropdowns are not clipped.

#### Scale-aware shell

At larger font scales the toolbar wraps into multiple rows, Event Console
columns grow with `--nexus-scale`, the hint/error area grows in height and the
status bar scrolls horizontally. See
[theming.md](theming.md#54-layout-at-different-scales).

## 7. Adaptive patterns in widgets

| Widget | Response to size |
| --- | --- |
| `DataGridWidget` | `isNarrow` hides the Throughput and Priority columns. |
| `TelemetryAnalyticsWidget` | `isNarrow` switches the bottom section from horizontal to vertical; SVG fonts scale with `fontScale`. |
| `UIControlsWidget` | `isNarrow` stacks sections vertically. |
| `NexusSlotNode` | HBox/VBox instead of a fixed layout. |
| `NexusWindow` | content is always inside a `NexusSlot`, so it receives the current size. |
| `ComponentLibrary` | the category and control list scrolls inside its own panel body. |
| `ShowcasePanel` | grid `1` column → `2` columns (`xl`), cards span via `span`; the reserved hint/error area keeps card heights even. |
| `InspectorPanel` | sections stacked vertically and scrollable; long JSON and snippet blocks have their own max heights. |
| `NexusTreeView` | rows have `flex-shrink: 0` and fixed-height guides; the list scrolls within `maxHeight`. |
| `NexusDatePicker` | trigger fills its field; the fixed-position popover flips above when there is not enough space below. |

## 8. Recipes

### Three columns with independent splitters

```tsx
function ThreeColumns() {
  const [left, setLeft] = useState(220);
  const [right, setRight] = useState(280);

  return (
    <div className="flex flex-1 min-h-0">
      <div style={{ width: left }} className="flex min-w-0">
        <NexusSlot label="Left"><NexusPanel title="LEFT" /></NexusSlot>
      </div>
      <NexusSplitter orientation="vertical" onDrag={(dx) => setLeft((w) => clamp(w + dx, 160, 420))} />
      <div className="flex flex-1 min-w-0">
        <NexusSlot label="Center"><NexusPanel title="CENTER" /></NexusSlot>
      </div>
      <NexusSplitter orientation="vertical" onDrag={(dx) => setRight((w) => clamp(w - dx, 180, 420))} />
      <div style={{ width: right }} className="flex min-w-0">
        <NexusSlot label="Right"><NexusPanel title="RIGHT" /></NexusSlot>
      </div>
    </div>
  );
}
```

Note the delta sign for the right column (`w - dx`).

### Minimum width that does not "run away"

Keep the limit in state, not CSS. If the splitter computes percentages, convert
them to pixels and compare with the minimum content width.

### Adding an unsplit button

In `NexusSlotNode`:

```tsx
tools={
  <>
    {mode !== 'single' && (
      <button onClick={() => setMode('single')}>Unsplit</button>
    )}
    {/* widget select */}
  </>
}
```

### Initial window

```tsx
const [windows, setWindows] = useState<FloatingWindowState[]>([
  {
    id: 'win-override',
    title: 'SYSTEM OVERRIDE CONFIGURATION',
    widget: 'override',
    nodeName: 'cluster-node-01',
    x: 245, y: 192, w: 365, h: 232, z: 35
  }
]);
```