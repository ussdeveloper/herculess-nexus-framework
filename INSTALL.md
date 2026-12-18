# Installation and setup

## 1. Requirements

| Tool | Minimum version | Notes |
| --- | --- | --- |
| Node.js | **20.19** | Vite 7 requires Node 20.19+ or 22.12+. Node 22 LTS is recommended. |
| npm | 10 | The project uses `package-lock.json`. |
| Browser | evergreen | Chrome/Edge/Firefox/Safari with `ResizeObserver`. |

Check versions:

```bash
node --version
npm --version
```

## 2. Installing the demo project

```bash
npm install
```

This installs React 19, Vite 7, Tailwind CSS 4, `lucide-react`, Vitest, Testing
Library and the linting tools.

### Dev server

```bash
npm run dev
```

By default the application is available at `http://localhost:5173/`.

To change the port:

```bash
npm run dev -- --port 4173
```

### Production build

```bash
npm run build
npm run preview
```

The output goes to `dist/`. It contains `index.html`, hashed JS/CSS assets and
source maps (`sourcemap: true`). `npm run preview` serves the build at
`http://localhost:4173/` by default.

### Full verification

```bash
npm run check
```

Order: `typecheck` → `lint` → `test` → `build` → `build:lib`. This is the same
gate used by CI (`.github/workflows/ci.yml`).

## 3. Library build

```bash
npm run build:lib
```

Output in `dist-lib/`:

| File | Purpose |
| --- | --- |
| `hexus.js` | ESM bundle of the framework (React and `lucide-react` are external). |
| `hexus.css` | Typography, radius and scrollbar overrides. |
| `index.d.ts` + subdirectories | TypeScript declarations. |
| `*.map` | Source maps. |

The library build **does not** include the demo application or Tailwind.
Tailwind remains the consumer's responsibility (see below).

## 4. Using the framework in another project

### 4.1. Installing the package

In the framework directory:

```bash
npm run build:lib
npm pack
```

This produces e.g. `hercules-hexus-framework-4.2.0.tgz`. In the consumer project:

```bash
npm install ../path/to/hercules-hexus-framework-4.2.0.tgz
npm install react react-dom lucide-react
npm install -D tailwindcss @tailwindcss/vite
```

Peer dependency ranges:

- `react` ^19
- `react-dom` ^19
- `lucide-react` ^1

### 4.2. Tailwind CSS 4

Add the plugin to the consumer's `vite.config.ts`:

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()]
});
```

In the main CSS file, point Tailwind at the built library as a class source:

```css
@import 'tailwindcss';

/* Classes used inside dist-lib/hexus.js must be discovered by Tailwind. */
@source '../node_modules/hercules-hexus-framework/dist-lib';
```

> Tailwind 4 ignores `node_modules` by default. Without `@source` the framework
> renders without styles. Adjust the path to your layout (monorepo, pnpm,
> Yarn PnP).

Import the framework stylesheet **once**, in the application entry:

```ts
import 'hercules-hexus-framework/hexus.css';
import './index.css';
```

You can also use `@import 'hercules-hexus-framework/hexus.css';` at the top of
your own stylesheet (imports must precede other rules).

### 4.3. Provider and theme root

```tsx
import {
  NexusThemeProvider,
  useNexusTheme,
  themeToCssVariables
} from 'hercules-hexus-framework';

function Shell() {
  const { tokens, fontScale } = useNexusTheme();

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
      {/* Your shell: NexusSlot, NexusPanel, NexusWindow, widgets… */}
    </div>
  );
}

export default function App() {
  return (
    <NexusThemeProvider
      defaultMode="dark"
      defaultAccent="#3B82F6"
      defaultFontScale={1.05}
    >
      <Shell />
    </NexusThemeProvider>
  );
}
```

Root requirements:

1. The `nexus-root` class is mandatory — it drives typography scale, radii,
   fonts and scrollbars.
2. `themeToCssVariables(tokens, fontScale)` publishes CSS variables
   (`--nexus-scale`, `--nexus-accent`, scrollbar colours).
3. Set backgrounds and text colours from `tokens`; framework components do this
   themselves inside their panels. Setting `colorScheme` keeps native inputs
   and pickers consistent with the active theme.

### 4.4. Floating windows and `NexusSlotNode`

`NexusSlotNode` and the popout button in `NexusPanel` use
`useWindowManager()`. Wrap the shell in `WindowManagerProvider`:

```tsx
import { useState } from 'react';
import {
  NexusSlotNode,
  NexusThemeProvider,
  WindowManagerProvider
} from 'hercules-hexus-framework';
import type {
  FloatingWindowState,
  SpawnWindowOptions,
  WidgetType
} from 'hercules-hexus-framework';

function Shell() {
  const [windows, setWindows] = useState<FloatingWindowState[]>([]);

  const spawnWindow = (
    widget: WidgetType,
    title: string,
    options: SpawnWindowOptions = {}
  ) => {
    setWindows((prev) => [
      ...prev,
      {
        id: `win-${prev.length + 1}`,
        title,
        widget,
        x: options.x ?? 160,
        y: options.y ?? 96,
        w: options.w ?? 480,
        h: options.h ?? 320,
        z: 40 + prev.length
      }
    ]);
  };

  return (
    <WindowManagerProvider
      windows={windows}
      spawnWindow={spawnWindow}
      focusWindow={(id) =>
        setWindows((prev) => prev.map((w) => ({ ...w, z: w.id === id ? 99 : w.z })))
      }
    >
      <NexusSlotNode
        initialWidget="analytics"
        title="TELEMETRY"
        sharedProps={sharedProps}
      />
    </WindowManagerProvider>
  );
}
```

`sharedProps` must match `SharedWidgetProps` (the grid needs `rows`/`setRows`,
the tree needs `selectedNav`/`setSelectedNav`, and so on).
Full contract: [api-reference.md](docs/api-reference.md#sharedwidgetprops).

### 4.5. Fonts

The demo uses **Roboto** and **Roboto Mono** from Google Fonts. The framework
has system fallbacks, but for full visual parity add this to `index.html`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@300;400;500&family=Roboto:wght@300;400;500&display=swap"
  rel="stylesheet"
/>
```

In offline environments you can host the fonts locally or remove the links —
the fallback is `-apple-system, BlinkMacSystemFont, sans-serif`.

## 5. Troubleshooting

### Missing styles / the panel looks like plain HTML

- Add `import 'hercules-hexus-framework/hexus.css'`.
- Add `@source` pointing at `dist-lib` and restart Vite.
- Make sure the root element has the `nexus-root` class.
- Verify Tailwind 4 is wired through `@tailwindcss/vite`.

### `useNexusTheme() must be used inside a <NexusThemeProvider>`

The component calling the hook must be a **child** of the provider:

```tsx
<NexusThemeProvider>
  <Shell /> {/* the hook works here */}
</NexusThemeProvider>
```

### `useWindowManager() must be used inside a <WindowManagerProvider>`

This applies to `NexusSlotNode` and popouts. Wrap the section that uses them.

### Font scale has no effect

`--nexus-scale` must be set on `.nexus-root` through `themeToCssVariables()`.
Check the computed style in DevTools.

### `EADDRINUSE` on port 5173

```bash
npm run dev -- --port 4174
```

### PowerShell blocks `npm.ps1`

For the current session:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
```

### TypeScript does not see package types

Make sure the consumer's `tsconfig` uses `"moduleResolution": "bundler"` or
`"node16"`/`"nodenext"`. The package exports types through the `exports` field.

### The library build does not refresh types

`npm run build:lib` runs Vite **and** `tsc -p tsconfig.lib.json`. If you removed
files, delete `dist-lib/` manually and rebuild.

## 6. Versions and updates

Main dependencies are pinned with `^` ranges in `package.json`.
After updating, run:

```bash
npm run check
```

If you hit Tailwind 4 issues, verify that the `tailwindcss` and
`@tailwindcss/vite` versions match.