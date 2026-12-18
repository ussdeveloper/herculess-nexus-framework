# Architecture

## 1. Goals

Hercules Hexus models the workflow of a desktop framework in the ExtJS style,
but in idiomatic React:

1. **Composition instead of configuration** — instead of a large `items[]`
   object we use components and JSX children.
2. **Adaptive slots** — every widget knows the real size of its cell and can
   change layout (e.g. hide columns) without viewport media queries.
3. **Recursive docking** — a panel can be split into HBox/VBox any number of
   times; tree leaves are the same components as the root.
4. **One theme contract** — tokens in TypeScript + CSS variables; no scattered
   colours in components.
5. **No external store** — shell state is local, and shared dependencies are
   passed through contexts and props. The framework can be used as a whole or
   as individual modules.

## 2. Layers and dependency direction

```text
┌──────────────────────────────────────────────────────────────┐
│ src/app — demo shell (Nexus Architect v4.2)                  │
│ App, five-region border layout, showcaseData,                │
│ ComponentLibrary, ShowcasePanel, TreeShowcase,               │
│ InspectorPanel, EventConsole, menus, toolbar                 │
└──────────────────────────────┬───────────────────────────────┘
                               │ uses
┌──────────────────────────────▼───────────────────────────────┐
│ src/nexus — public framework API (src/nexus/index.ts)        │
│                                                              │
│  layout/    NexusSlot · NexusSplitter · NexusPanel           │
│             NexusWindow · NexusSlotNode · WidgetRenderer     │
│  widgets/   DataGrid · Telemetry · UIControls · NavTree ·    │
│             NexusTreeView · NexusDatePicker · SystemOverride │
│  theme/     tokens · contexts · hooks · providers            │
│  types.ts   public types                                     │
└──────────────────────────────┬───────────────────────────────┘
                               │ depends only on
┌──────────────────────────────▼───────────────────────────────┐
│ React 19 · lucide-react · Tailwind CSS (classes) · CSS vars  │
└──────────────────────────────────────────────────────────────┘
```

Dependencies are one-way. `src/nexus` **never imports** anything from
`src/app`, which is why `npm run build:lib` can build the library without the
demo shell.

## 3. Data flow

### 3.1. Theme

```text
NexusThemeProvider (useState × 4)
  ├─ themeMode ──────┐
  ├─ accentColor ────┼─▶ buildTokens() ─▶ NexusTokens ─▶ useNexusTheme()
  ├─ fontScale ──────┤                                  ├─ inline component styles
  └─ showSlotBounds ─┘                                  └─ themeToCssVariables()
                                                              │
                                                              ▼
                                                    .nexus-root (CSS vars)
```

- `buildTokens()` is a pure function: the same `(mode, accent)` produces the
  same token object. That makes it testable and memoizable.
- Accent-derived values (`accentSoft`, `accentGlow`, `accentBorder`) are
  produced by `hexToRgba()`.
- `themeToCssVariables()` publishes **only** variables needed by static CSS.
  Everything else goes into component `style` props.
- The provider persists preferences in `localStorage` (optionally) and validates
  stored data on read. Invalid JSON or out-of-range values are ignored.

### 3.2. Slot size

```text
<NexusSlot ref>
  useEffect → getBoundingClientRect() + ResizeObserver.observe()
      │
      ▼
  SlotSizeContext { width, height, isNarrow < 430, isCompact < 240 }
      │
      ▼
  useSlotSize() in widgets (DataGrid, Telemetry, UIControls…)
```

Measurement is local to the slot. The same widget behaves differently in a
narrow column and in a wide window, without global breakpoints.

### 3.3. Composition and windows

```text
<NexusSlotNode initialWidget="analytics" />
  ├─ mode="single"  → NexusSlot → NexusPanel → WidgetRenderer
  ├─ mode="split-h" → HBox [ NexusSlotNode, Splitter, NexusSlotNode ]
  └─ mode="split-v" → VBox [ NexusSlotNode, Splitter, NexusSlotNode ]

NexusPanel popout → useWindowManager().spawnWindow()
  └─ App renders <NexusWindow> with the same WidgetRenderer
```

`NexusSlotNode` is recursive: a split creates two more nodes that can be split
again. A node does not store global identifiers — the tree exists only in JSX.

## 4. Ownership of state

| State | Location | Persistence |
| --- | --- | --- |
| Theme, accent, scale, slot bounds | `NexusThemeProvider` | `localStorage` (optional) |
| Floating windows | `NexusWorkbench` + `WindowManagerProvider` | none (session) |
| Active category and control | `NexusWorkbench` | none (session) |
| Form values (`FormState`) | `NexusWorkbench` | none (session) |
| Event log (max 100) | `NexusWorkbench` | none (session) |
| West/East/South visibility and size | `NexusWorkbench` | none (session) |
| Grid rows (floating windows) | `NexusWorkbench` (`rows`, `setRows`) | none (demo) |
| Grid selection, filter, search | `DataGridWidget` | none (local) |
| Stepper, framework choice, slider | `UIControlsWidget` | none (local) |
| Tree selection and expansion (demo) | `NexusWorkbench` / `TreeShowcase` | none (session) |
| Date picker open state and view month | `NexusDatePicker` | none (local) |
| Toast | `useToast` | 2.6 s |

This split is deliberate: the framework does not enforce a particular state
manager. In production you can connect Zustand/Redux by passing `rows` and
`setRows` to widgets.

### 4.1. Data flow in the Component Workbench demo

```text
src/app/showcaseData.ts (9 categories, 38 controls, types, defaults, validation)
        │
        ▼
NexusWorkbench (activeCategoryId, activeControlId, formState, events)
        │
        ├─▶ ComponentLibrary (West)  ── category / control selection
        ├─▶ ShowcasePanel (Center)   ── render controls + hint/error + formState edits
        ├─▶ InspectorPanel (East)    ── value, validation, snippet, tokens
        └─▶ EventConsole (South)     ── log of actions, changes and switches
```

`ShowcasePanel` holds no form state of its own — it receives `formState` and the
`onInspect`, `onValueChange`, `onAction` callbacks. As a result the inspector
and console are always synchronized with the same source of truth.

Validation is not separate state: `validateControl()` derives it live from
`formState`. The same function powers fields in `ShowcasePanel` (red border,
hint/error, `aria-invalid`), the Validation section in `InspectorPanel`, and
`countValidationErrors()` for the hero counter and status bar. An error clears
immediately after fixing the value or resetting the form.

### 4.2. Tree data flow

`src/app/treeDemoData.ts` defines the 18-node, 4-level `WORKSPACE_TREE`
(applications, services, OAuth clients, infrastructure, archive) and helpers
(`collectTreeOptions`, `collectTreeBranchIds`, `countTreeNodes`,
`getTreeDepth`). `TreeShowcase` owns the expanded-id list and renders
`NexusTreeView` with `selectedId` from `formState['workspace-tree']`.
Selecting a node calls `update(control, node.id)`; trailing trash buttons call
`onAction`, which logs an event and shows a toast without mutating the tree
(the demo is non-destructive).

### 4.3. Calendar data flow

`NexusDatePicker` is controlled: `value` is an ISO `YYYY-MM-DD` string in
`formState`, `onChange` writes the new ISO value. The trigger displays a
human-readable date (`14 Dec 2026`); `formatFieldValue()` produces the same
format for the inspector and event console. Local state inside the picker holds
only UI concerns: open/closed, visible month, focused day and fixed popover
coordinates.

## 5. Design decisions

### 5.1. Why contexts instead of global props?

- The theme is needed by almost every component (tokens in `style`).
- `SlotSizeContext` changes on every resize — passing it through five prop
  levels would be noisy.
- `WindowManagerContext` is injected only where needed (`NexusSlotNode`), which
  simplifies tests.

### 5.2. Why inline styles from tokens?

Tailwind classes handle layout, spacing and typography. Colours depend on the
theme and accent, so they are set inline from tokens. This avoids generating
dynamic classes (which Tailwind cannot see) and lets the accent change without
recompiling CSS.

### 5.3. Why CSS custom properties?

Static rules (`font-size`, radii, scrollbars) must follow user preferences. CSS
variables make it possible to change them without injecting a new `<style>`
element on every render. They are also a stable contract for consumers that
want to override the look.

### 5.4. Why a separate library build?

- `npm run build` optimizes the application (code-splitting, hashed assets).
- `npm run build:lib` produces ESM + declarations + `hexus.css`, with React and
  `lucide-react` as peers.
- The same code serves as both demo and library.

### 5.5. Why a custom date picker?

The native `<input type="date">` indicator is rendered by the browser and can
be black on a dark background regardless of CSS colour tokens. `NexusDatePicker`
renders its own trigger (with a themed `CalendarDays` icon) and a `role="dialog"`
popover grid, giving full control over theming, keyboard behaviour, `min`/`max`
and the validation error state. `color-scheme` is still applied to `.nexus-root`
and native inputs (such as `input[type=time]`) so any remaining browser chrome
matches the active theme.

### 5.6. Why scale-aware layout?

`fontScale` changes the computed font size via CSS variables but does not
change pixel-based widths. Fixed layout dimensions that must follow text (Event
Console columns, the hint/error area) use `calc(Npx * var(--nexus-scale))`, and
flex containers wrap instead of clipping.

## 6. Performance

- `buildTokens()` is memoized in the provider.
- `NexusSlot` uses `ResizeObserver` instead of listening to `window.resize`.
- `DataGridWidget` filters rows in `useMemo`.
- `WidgetRenderer` is a cheap switch; components mount only for the active
  category and visible panels.
- Floating windows render conditionally (from the `windows` list), and `z-index`
  updates only on focus.
- Form cards in `ShowcasePanel` are lightweight; scrolling happens inside the
  panel body (`nexus-scroll`), and `scrollIntoView` follows the selected
  control. Changing category resets the Center scroll position to the top.
- `NexusTreeView` flattens visible nodes in `useMemo` and computes guides purely
  from depth geometry.
- `NexusDatePicker` builds 42 calendar cells per visible month and positions its
  popover with `position: fixed` so scrolling containers do not clip it.

## 7. Extension points

| Need | Location |
| --- | --- |
| New widget | `WidgetType` + `WidgetRenderer` + `NexusSlotNode` (see [extending.md](extending.md)). |
| New theme/accent | `buildTokens`, `ACCENT_PRESETS`, Tools menu. |
| New menu item | `src/app/menus.ts` (`buildMenuConfig`). |
| New demo category/control | `src/app/showcaseData.ts` + renderer in `ShowcasePanel`. |
| New validation rule | `validateControl()` in `src/app/showcaseData.ts`. |
| New window type | `FloatingWindowState` + render branch in `App.tsx`. |
| Custom shell | Use `src/nexus` without `src/app`. |
| Style overrides | `hexus.css` or your own stylesheet after it. |

## 8. Compatibility with the source file

The `nexus_architect_v4_2_extjs_style_react_framework (3).tsx` monolith was
split mechanically (preserving JSX and Tailwind classes) and then extended with
types and providers. Functional changes relative to the source:

- theme and scale are managed by `NexusThemeProvider` (previously state in `App`),
- global styles moved from `<style>` to CSS files,
- `SystemOverrideWidget` passes `aclMode` in `onApply`,
- floating window identifiers come from module counters instead of `Date.now()`
  (stable and pure rendering),
- window list updates are pure updaters (no nested `setState`), so StrictMode
  does not duplicate windows,
- `aria-label` added to search inputs,
- the demo shell was rebuilt into a five-region workbench with a component
  library, form showcase, inspector, event console, validation and custom
  TreeView/DatePicker controls.

Visually and behaviourally the core shell matches the source, with the demo
additions listed above.

## 9. Testing

The test suite uses Vitest 5 with jsdom and Testing Library.

| Suite | Scope |
| --- | --- |
| `src/nexus/theme/tokens.test.ts` | Pure token generation, accent fallback, font-scale clamping, CSS variables. |
| `src/nexus/theme/NexusThemeProvider.test.tsx` | Defaults, persistence, invalid storage handling. |
| `src/nexus/widgets/NexusTreeView.test.tsx` | Guides, badges, trailing actions, expand/collapse, keyboard and ARIA. |
| `src/nexus/widgets/NexusDatePicker.test.tsx` | Trigger formatting, calendar selection, keyboard paging, min/max, clear. |
| `src/app/App.test.tsx` | Five-region shell, category switching, inspector/console sync, validation flow, tree interactions, calendar integration, theme persistence, StrictMode window creation. |

`vitest.setup.ts` loads `@testing-library/jest-dom`, runs `cleanup()` after each
test and clears `localStorage`. `tsconfig.lib.json` excludes test files from the
library build.

Commands: `npm test` (single run), `npm run test:watch`, or the full gate
`npm run check`.