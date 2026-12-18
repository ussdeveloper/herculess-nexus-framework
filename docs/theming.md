# Themes and tokens

## 1. Model

A theme is a function of two inputs: **mode** (`dark`/`light`) and **accent**
(hex). The result is a flat `NexusTokens` object (`src/nexus/theme/tokens.ts`).
The third, independent dimension is **typography scale** (0.85–1.30).

```ts
buildTokens('dark', '#10B981');
// → { isDark: true, accent: '#10B981', accentSoft: 'rgba(16,185,129,0.18)', … }
```

Tokens are consumed in two ways:

1. **Inline** — components set `backgroundColor`, `borderColor`, `color`,
   `boxShadow` from `tokens`.
2. **CSS custom properties** — `themeToCssVariables()` publishes values for
   static rules (font scale, scrollbars, accent).

## 2. Surface tokens

| Token | Dark | Light |
| --- | --- | --- |
| `appBg` | `#0B1120` | `#EDF2F7` |
| `titleBg` | `#090E1A` | `#FFFFFF` |
| `menuBg` | `#0F172A` | `#F8FAFC` |
| `toolbarBg` | `#111B2E` | `#F1F5F9` |
| `panelBg` | `#141F33` | `#FFFFFF` |
| `panelHeaderBg` | `#18253C` | `#F8FAFC` |
| `surfaceSubtle` | `#1C2A44` | `#F1F5F9` |
| `surfaceHover` | `#223352` | `#E2E8F0` |
| `inputBg` | `#0D1526` | `#FFFFFF` |

## 3. Border and text tokens

| Token | Dark | Light |
| --- | --- | --- |
| `border` | `#253552` | `#CBD5E1` |
| `borderSubtle` | `#1E2C45` | `#E2E8F0` |
| `textPrimary` | `#F1F5F9` | `#0F172A` |
| `textSecondary` | `#94A3B8` | `#475569` |
| `textMuted` | `#64748B` | `#94A3B8` |
| `gridLine` | `rgba(148,163,184,0.10)` | `rgba(100,116,139,0.12)` |

## 4. Accent

The accent generates three variants through `hexToRgba()`:

| Token | Dark alpha | Light alpha |
| --- | --- | --- |
| `accentSoft` | 0.18 | 0.10 |
| `accentBorder` | 0.45 | 0.32 |
| `accentGlow` | 0.38 | 0.24 |

### Presets

```ts
import { ACCENT_PRESETS } from 'hercules-hexus-framework';

ACCENT_PRESETS;
// [
//   { name: 'Electric Blue', value: '#3B82F6' },
//   { name: 'Vivid Emerald', value: '#10B981' },
//   { name: 'Vibrant Violet', value: '#8B5CF6' },
//   { name: 'Sunny Orange', value: '#FF8A00' }
// ]
```

Custom accent:

```tsx
<NexusThemeProvider defaultAccent="#EC4899">
```

or at runtime:

```tsx
const { setAccentColor } = useNexusTheme();
setAccentColor('#EC4899');
```

Values that are not valid hex colours are ignored by storage validation;
`buildTokens()` falls back to `DEFAULT_ACCENT` in that case.

## 5. Typography scale

### 5.1. How it works

`.nexus-root` sets:

```css
font-size: calc(12px * var(--nexus-scale));
```

In addition, fixed-size classes (`text-[11.5px]`, `text-[10.5px]`, …) are
overridden in `hexus.css`:

```css
.nexus-root .text-\[10\.5px\] {
  font-size: calc(10.5px * var(--nexus-scale)) !important;
}
```

As a result the scale applies globally, including SVG charts (which also scale
`fontSize` from the `fontScale` context value).

### 5.2. Range

- minimum: `0.85` (85%),
- maximum: `1.30` (130%),
- default: `1.05` (105%),
- `setFontScale(9)` is clamped to `1.30`.

### 5.3. Toolbar slider

The slider keeps a draft value (`draftFontScale`) and commits it only after the
thumb is released (`pointerup`/`mouseup`/`touchend`/`keyup`). Double-click
resets to 105%. This prevents expensive re-rendering of the whole tree on every
mouse move.

### 5.4. Layout at different scales

Fixed-size elements that must follow typography use `var(--nexus-scale)` instead
of hard-coded pixels:

- **Event Console** — `Time` and `Level` columns are
  `calc(52px * var(--nexus-scale))` and `calc(60px * var(--nexus-scale))`, and
  the `Event` column uses `minmax(0, 1fr)`; at 130% time, level, source and
  message never overlap. Header and rows share the same grid definition.
- **Toolbar (North)** — uses `flex-wrap`; at larger scales buttons wrap and the
  search/profile group moves to a second row instead of being clipped.
- **Field hint/error area** — `min-height: calc(30px * var(--nexus-scale))`, so
  validation messages do not change card height.
- **Status bar** — scrolls horizontally (`overflow-x-auto no-scrollbar`) instead
  of hiding content with `overflow: hidden`.

## 6. CSS custom properties

Contract published by `themeToCssVariables()`:

| Variable | Source | Example |
| --- | --- | --- |
| `--nexus-scale` | `fontScale` | `1.05` |
| `--nexus-accent` | `tokens.accent` | `#3B82F6` |
| `--nexus-accent-soft` | `tokens.accentSoft` | `rgba(59,130,246,0.18)` |
| `--nexus-accent-border` | `tokens.accentBorder` | `rgba(59,130,246,0.45)` |
| `--nexus-accent-glow` | `tokens.accentGlow` | `rgba(59,130,246,0.38)` |
| `--nexus-scroll-track` | `tokens.scrollTrack` | `#0D1526` |
| `--nexus-scroll-thumb` | `tokens.scrollThumb` | `#2B3E5E` |
| `--nexus-scroll-thumb-hover` | `tokens.scrollThumbHover` | `#3B5580` |
| `--nexus-radius-scale` | static in `hexus.css` | `0.55` |

Do not set these variables manually — override them only **after** importing
`hexus.css` if you need to change the look outside the token system.

## 7. Radii, fonts and scrollbars

### Radii

All `rounded`, `rounded-md`, `rounded-lg`, `rounded-t*` classes are multiplied
by `--nexus-radius-scale: 0.55` (45% sharper than Tailwind defaults). To change
it:

```css
.nexus-root {
  --nexus-radius-scale: 0.8;
}
```

### Fonts

`hexus.css` sets `Roboto` and `Roboto Mono` with system fallbacks. The demo
loads fonts from Google Fonts in `index.html`. For offline use:

```css
@font-face {
  font-family: 'Roboto';
  src: url('/fonts/Roboto-Variable.woff2') format('woff2');
  font-weight: 300 500;
  font-display: swap;
}

.nexus-root {
  font-family: 'Roboto', sans-serif;
}
```

Weights are intentionally flattened: `font-bold` → 500, `font-medium` → 400,
`font-normal` → 300. This is part of the dense enterprise character.

### Scrollbars

The `nexus-scroll` class enables a thin 6 px scrollbar with token colours. Use
it on every scrollable container inside `.nexus-root`.

## 8. Persistence

Default key: `hexus.preferences.v4`.

```json
{
  "themeMode": "light",
  "accentColor": "#10B981",
  "fontScale": 1.15,
  "showSlotBounds": false
}
```

Validation on read:

| Field | Rule |
| --- | --- |
| `themeMode` | only `'dark'` or `'light'`. |
| `accentColor` | valid `#RGB`/`#RRGGBB`. |
| `fontScale` | number, clamped to 0.85–1.30. |
| `showSlotBounds` | boolean. |

`JSON.parse` errors and storage access failures (private mode, quota) are
swallowed; theming still works, just without persistence.

### Disabling persistence

```tsx
<NexusThemeProvider persist={false}>
```

### Custom key

```tsx
<NexusThemeProvider storageKey="my-project.theme">
```

### Resetting preferences

```ts
localStorage.removeItem('hexus.preferences.v4');
location.reload();
```

> `storageKey` is read on mount. Changing the prop while the provider is alive
> does not switch the data source automatically.

## 9. Recipes

### Light theme by default

```tsx
<NexusThemeProvider defaultMode="light">
```

### Custom accent palette

```tsx
const MY_PRESETS = [
  { name: 'Cyber Lime', value: '#A3E635' },
  { name: 'Rose', value: '#F43F5E' }
];

function AccentPicker() {
  const { setAccentColor } = useNexusTheme();
  return MY_PRESETS.map((preset) => (
    <button key={preset.value} onClick={() => setAccentColor(preset.value)}>
      {preset.name}
    </button>
  ));
}
```

### System-aware theme

```tsx
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

<NexusThemeProvider defaultMode={prefersDark ? 'dark' : 'light'} persist>
```

Remember that a stored preference takes precedence over `defaultMode`.

### Custom rule using the accent

```css
.my-badge {
  color: var(--nexus-accent);
  border: 1px solid var(--nexus-accent-border);
  background: var(--nexus-accent-soft);
  box-shadow: 0 0 8px var(--nexus-accent-glow);
}
```

## 10. SSR

The provider:

- does not touch `localStorage` during render outside the `useState`
  initializer,
- checks `typeof window === 'undefined'`,
- persists preferences in `useEffect`, so it does not run on the server.

During hydration, pass the same `defaultMode`/`defaultAccent` as the server to
avoid flicker; after hydration the provider reads stored preferences.