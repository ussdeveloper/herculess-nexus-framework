# Extending the framework

This guide walks step by step through common tasks. All examples match the
current API and types.

## 1. Adding a new widget

### Step 1: extend the type union

`src/nexus/types.ts`:

```ts
export type WidgetType =
  | 'grid'
  | 'analytics'
  | 'controls'
  | 'tree'
  | 'override'
  | 'heatmap'; // new
```

### Step 2: add the component

`src/nexus/widgets/HeatmapWidget.tsx`:

```tsx
import { useNexusTheme, useSlotSize } from '../theme/hooks';

export interface HeatmapWidgetProps {
  cells?: number[][];
  onSelect?: (row: number, col: number) => void;
}

export function HeatmapWidget({ cells = [], onSelect }: HeatmapWidgetProps) {
  const { tokens } = useNexusTheme();
  const { isNarrow } = useSlotSize();

  return (
    <div className="flex flex-col flex-1 min-h-0 gap-2 overflow-auto nexus-scroll">
      <span className="text-[11px]" style={{ color: tokens.textSecondary }}>
        {isNarrow ? 'Compact heatmap' : 'Full heatmap'}
      </span>
      <div
        className="grid gap-1"
        style={{ gridTemplateColumns: `repeat(${isNarrow ? 4 : 8}, minmax(0, 1fr))` }}
      >
        {cells.flatMap((row, rowIndex) =>
          row.map((value, colIndex) => (
            <button
              key={`${rowIndex}-${colIndex}`}
              onClick={() => onSelect?.(rowIndex, colIndex)}
              title={`${rowIndex}:${colIndex} = ${value}`}
              style={{
                backgroundColor: tokens.accentSoft,
                border: `1px solid ${tokens.accentBorder}`,
                opacity: Math.max(0.15, value)
              }}
              className="aspect-square rounded"
            />
          ))
        )}
      </div>
    </div>
  );
}
```

Rules:

- use tokens (`tokens`) and `isNarrow`/`isCompact`,
- do not add a private theme context,
- if the widget needs data, accept it through props; never import `src/app`,
- if the widget needs `onToast`, add the prop like `UIControlsWidget`.

### Step 3: register it in `WidgetRenderer`

`src/nexus/layout/WidgetRenderer.tsx`:

```tsx
case 'heatmap':
  return <HeatmapWidget />;
```

### Step 4: add it to the widget selector

`src/nexus/layout/NexusSlotNode.tsx`:

```tsx
<option value="heatmap">Heatmap</option>
```

### Step 5: public export

`src/nexus/widgets/index.ts` does not exist — exports live in
`src/nexus/index.ts`:

```ts
export { HeatmapWidget } from './widgets/HeatmapWidget';
export type { HeatmapWidgetProps } from './widgets/HeatmapWidget';
```

### Step 6: menu / window (optional)

If the widget should be available from the shell, add an action in
`src/app/menus.ts`:

```tsx
{
  label: 'Heatmap',
  action: () => ctx.spawnWindow('heatmap', 'HEATMAP')
}
```

`ctx.spawnWindow` accepts `WidgetType`, so the new type is already supported.

### Step 7: test

```tsx
import { render, screen } from '@testing-library/react';
import { NexusThemeProvider } from '../../theme/NexusThemeProvider';
import { HeatmapWidget } from './HeatmapWidget';

it('renders one cell per data point', () => {
  render(
    <NexusThemeProvider persist={false}>
      <HeatmapWidget cells={[[0.2, 0.9], [0.4, 0.7]]} />
    </NexusThemeProvider>
  );

  expect(screen.getAllByRole('button')).toHaveLength(4);
});
```

## 2. New accent / palette

### Quick (runtime)

```tsx
const { setAccentColor } = useNexusTheme();
setAccentColor('#EC4899');
```

### Permanent (presets)

1. `src/nexus/theme/tokens.ts` — add to `ACCENT_PRESETS`.
2. `src/app/menus.ts` — add an item under `Tools → Accent Swatches`.
3. `src/app/App.tsx` — nothing to change if you use `setAccentColor`.

```ts
export const ACCENT_PRESETS: readonly AccentPreset[] = [
  // …
  { name: 'Cyber Pink', value: '#EC4899' }
];
```

## 3. New theme (beyond dark/light)

The framework supports two modes because tokens are built from `isDark`. To add
e.g. a "midnight contrast" mode:

1. Extend `ThemeMode`:

```ts
export type ThemeMode = 'dark' | 'light' | 'contrast';
```

2. Handle the third variant in `buildTokens`:

```ts
const isDark = mode !== 'light';
const highContrast = mode === 'contrast';
// …
appBg: highContrast ? '#000000' : isDark ? '#0B1120' : '#EDF2F7',
```

3. Update validation in `NexusThemeProvider` (`themeMode === 'contrast'`).
4. Add an item to the View menu.
5. Add token tests for the new mode.

> Note that `ThemeMode` is used in `MenuActions` and provider props — TypeScript
> will point to every place that needs updating.

## 4. New menu item

`src/app/menus.ts`:

```tsx
File: [
  // …
  {
    label: 'Export heatmap',
    badge: 'Ctrl+H',
    action: () => ctx.toast('Heatmap exported')
  }
]
```

If the action needs a new shell function:

1. Add a field to `MenuActions`:

```ts
export interface MenuActions {
  // …
  exportHeatmap: () => void;
}
```

2. Implement it in `App.tsx` and pass it in `buildMenuConfig({ … })`.
3. Use `ctx.exportHeatmap` in the configuration.

## 5. New demo category / control

The Component Workbench demo is driven by the catalog in
`src/app/showcaseData.ts`.

### New category using existing control kinds

1. Add an identifier to the `ShowcaseCategoryId` union:

```ts
export type ShowcaseCategoryId =
  | 'inputs'
  // …
  | 'charts';
```

2. Add the category to `SHOWCASE_CATEGORIES`:

```ts
{
  id: 'charts',
  label: 'Charts',
  shortLabel: 'Charts',
  description: 'Sparklines and compact data summaries.',
  icon: Activity,
  controls: [
    {
      id: 'sparkline',
      kind: 'card',
      label: 'Sparkline card',
      description: 'Compact card with a trend.',
      defaultValue: 'Latency'
    }
  ]
}
```

3. Done: West (`ComponentLibrary`) and the **Components** menu are built from
   `SHOWCASE_CATEGORIES`, and `ShowcasePanel` renders controls based on `kind`.
   Initial state is created automatically in `createInitialFormState()`. For
   form fields add `hint` (help text below the control) and optional
   `minLength`/`maxLength`; required, email, numeric range and file format
   errors derive from the control kind and `min`/`max` properties.

### New control kind (`ControlKind`)

1. Add a variant to `ControlKind` in `showcaseData.ts`.
2. Add a component name in `componentNameForKind` (used by the usage snippet).
3. Add a `case` branch in `renderControl()` in `ShowcasePanel.tsx`. For complex
   controls extract a demo component (following `TreeShowcase.tsx`, which wraps
   `NexusTreeView` with data from `treeDemoData.ts`).
4. If the control is a form field, add its `kind` to `FIELD_KINDS`. Fields
   automatically get a reserved hint/error area, `aria-invalid`,
   `aria-describedby` and the red error style. Set `hint`, `minLength`,
   `maxLength`, `required` or `min`/`max` in the catalog.
5. Add custom validation rules to `validateControl()` in `showcaseData.ts` —
   both `ShowcasePanel` and `InspectorPanel` use it, so field and inspector
   validation always stay consistent.
6. Add a test rendering a category with the new control.

## 6. New floating window

```tsx
const openHeatmapWindow = () => {
  setWindows((prev) => [
    ...prev,
    {
      id: `win-heatmap-${prev.length + 1}`,
      title: 'HEATMAP',
      widget: 'heatmap',
      x: 320,
      y: 180,
      w: 520,
      h: 340,
      z: 60 + prev.length
    }
  ]);
};
```

`App` renders windows based on `win.widget`; the new type reaches
`WidgetRenderer` through `NexusSlotNode` as long as you completed step 3.

## 7. Custom provider / store integration

The framework does not impose state management. The simplest integration:

```tsx
const rows = useStore((state) => state.rows);
const setRows = useStore((state) => state.setRows);
const sharedProps: SharedWidgetProps = { rows, setRows, … };
```

If you need a global `onToast`, provide it through your own context and
implement it in `sharedProps.onToast`.

## 8. Custom shell layout

You can use `src/nexus` without `src/app`:

```tsx
import {
  NexusPanel,
  NexusSlot,
  NexusSplitter,
  NexusThemeProvider,
  themeToCssVariables,
  useNexusTheme
} from 'hercules-hexus-framework';
```

Minimal shell:

```tsx
function Shell() {
  const { tokens, fontScale } = useNexusTheme();
  return (
    <div
      className="nexus-root w-screen h-screen flex"
      style={{
        ...themeToCssVariables(tokens, fontScale),
        backgroundColor: tokens.appBg,
        color: tokens.textPrimary,
        colorScheme: tokens.isDark ? 'dark' : 'light'
      }}
    >
      <NexusSlot className="flex-1">
        <NexusPanel title="MY APPLICATION">Content</NexusPanel>
      </NexusSlot>
    </div>
  );
}

export default function App() {
  return (
    <NexusThemeProvider>
      <Shell />
    </NexusThemeProvider>
  );
}
```

## 9. Publishing the library

```bash
npm run build:lib
npm pack --dry-run   # inspect the package contents
npm version patch    # 4.2.0 → 4.2.1
npm publish --access public
```

Before publishing:

- confirm that `package.json` has a unique name (or use a scope, e.g.
  `@your-company/hexus`),
- run `npm run check`,
- test `npm pack` in a separate project (Tailwind `@source`, CSS, types),
- update `CHANGELOG.md`.

## 10. Contribution guidelines

1. Do not add runtime dependencies without justification; React, `lucide-react`
   and Tailwind are the entire stack.
2. Every new framework component must be usable in isolation (without `src/app`).
3. Tokens instead of hard-coded colours.
4. New behaviour → a Vitest test.
5. Public API → export in `src/nexus/index.ts` + documentation in
   `docs/api-reference.md`.
6. Keep documentation and screenshots up to date.
7. `npm run check` must pass.

The project is released under the [MIT license](../LICENSE).