# Hercules Hexus Framework

[![Status: in progress](https://img.shields.io/badge/status-in%20progress-orange.svg)](https://github.com/ussdeveloper/herculess-nexus-framework)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

> **Project status: work in progress.** The framework and the demo workbench are
> under active development. APIs, layout details and documentation may change
> between releases.

**Hercules Hexus** is an ExtJS-style UI framework for React: adaptive slots,
recursive panel docking, floating windows, a polished theme engine and a set of
enterprise widgets. This repository contains both the framework library and a
fully working demo application, **Nexus Architect v4.2**.

Repository: [github.com/ussdeveloper/herculess-nexus-framework](https://github.com/ussdeveloper/herculess-nexus-framework)

![Nexus Architect — dark theme](docs/assets/workbench-dark.png)

*A form field with a validation error: red border, error message replacing the hint and an `invalid` badge.*

![Nexus Architect — field validation](docs/assets/workbench-validation.png)

## Key features

- **Any-in-any composition** — any widget can be nested inside any slot, split
  horizontally or vertically and composed recursively.
- **Adaptive slots** — `NexusSlot` measures its own size with `ResizeObserver`
  and exposes it to children (`isNarrow`, `isCompact`), so widgets adapt their
  layout to the available space on their own.
- **Desktop workbench** — five-region border layout (North, South, West, East
  and Center) with a title bar, cascading menu, toolbar, draggable splitters,
  collapsible panels, status bar and toast notifications.
- **Component showcase** — 38 controls across 9 categories: text inputs,
  selection, date & time, file upload, actions, data display, feedback,
  navigation and layout. West is the component library, Center shows form
  control details, East is a live inspector (value, validation, usage snippet,
  design tokens) and South is the event console.
- **TreeView with all the trimmings** — `NexusTreeView` with dotted hierarchy
  guides, subtle chevrons, badges and a right-aligned `renderTrailing` slot
  (e.g. trash actions), keyboard navigation, selection, expand/collapse,
  disabled nodes and controlled state. Demo: the full-width **Workspace tree**
  card in the Navigation category ([screenshot](docs/assets/workbench-treeview.png)).
- **Form field validation** — every field has a reserved area for its hint and
  error message (no layout jumps), a red border and an `invalid` badge on
  error. Required, email, length, numeric range and file format rules are
  shared by fields, the inspector, the category counter and the status bar.
- **Themed calendar** — `NexusDatePicker` with its own popover, calendar grid,
  `min`/`max` range, keyboard support and a `CalendarDays` icon that stays
  legible in both themes. Time inputs and native controls receive a matching
  `color-scheme`, so picker indicators are never black on a dark background
  ([screenshot](docs/assets/workbench-calendar.png)).
- **Scale-aware layout** — font scale (85–130%) keeps alignment: Event Console
  columns scale with `--nexus-scale`, the toolbar wraps instead of clipping and
  the status bar scrolls horizontally.
- **Floating windows** — drag, resize, maximize, focus and close windows while
  preserving the `z-index` stack.
- **Theme engine** — dark/light mode, dynamic accent, typography scale
  85–130%, preference persistence in `localStorage` and a CSS custom property
  contract.
- **Widgets** — an `Ext.grid.Panel`-style data grid, SVG telemetry, UI controls,
  a navigation tree, a date picker and a system override form.
- **TypeScript end-to-end** — typed props, contexts, tokens and events.
- **Vite 7** — fast dev server, application build and a separate library build
  (`ESM` + `.d.ts` declarations + `hexus.css`).
- **Quality** — ESLint (flat config), Vitest + Testing Library (5 suites,
  28 tests) and a GitHub Actions CI workflow.

## Quick start

Requirements: **Node.js >= 20.19** and npm >= 10.

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server (http://localhost:5173)
npm run dev

# 3. Build the production application into dist/
npm run build

# 4. Preview the production build (http://localhost:4173)
npm run preview
```

Full instructions, including using the framework in another project: **[INSTALL.md](INSTALL.md)**.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Starts Vite with HMR on `http://localhost:5173`. |
| `npm run build` | Typecheck + production build of the demo application into `dist/`. |
| `npm run preview` | Serves the production build locally. |
| `npm run build:lib` | Builds the library into `dist-lib/` (JS + CSS + `index.d.ts`). |
| `npm run typecheck` | Type-checks without emitting files. |
| `npm run lint` | Runs ESLint across the repository. |
| `npm test` | Runs the Vitest suite once. |
| `npm run test:watch` | Runs Vitest in watch mode. |
| `npm run check` | Full gate: typecheck → lint → test → build → build:lib. |

## Project structure

```text
hercules-hexus-framework/
├─ .github/workflows/ci.yml     # CI: typecheck, lint, test, app build, library build
├─ docs/                        # detailed documentation and screenshots
├─ public/                      # favicon and static assets
├─ src/
│  ├─ nexus/                    # FRAMEWORK CORE (library)
│  │  ├─ layout/
│  │  │  ├─ NexusSlot.tsx       # adaptive container with ResizeObserver
│  │  │  ├─ NexusSplitter.tsx   # H/V delta-based splitter
│  │  │  ├─ NexusPanel.tsx      # panel with header, tools and split/popout
│  │  │  ├─ NexusWindow.tsx     # floating window (drag/resize/maximize)
│  │  │  ├─ NexusSlotNode.tsx   # recursive HBox/VBox composition engine
│  │  │  └─ WidgetRenderer.tsx  # maps widget type to component
│  │  ├─ theme/
│  │  │  ├─ tokens.ts           # tokens, accents, CSS variables, validation
│  │  │  ├─ contexts.ts         # theme, slot and window manager contexts
│  │  │  ├─ hooks.ts            # useNexusTheme / useSlotSize / useWindowManager
│  │  │  ├─ NexusThemeProvider.tsx
│  │  │  └─ WindowManagerProvider.tsx
│  │  ├─ widgets/               # enterprise widgets + NexusTreeView + NexusDatePicker
│  │  ├─ hexus.css              # typography, radii and scrollbar overrides
│  │  ├─ types.ts               # public framework types
│  │  └─ index.ts               # public library API
│  ├─ app/                      # DEMO APPLICATION
│  │  ├─ App.tsx                # five-region Nexus Architect shell
│  │  ├─ showcaseData.ts        # catalog of 9 categories / 38 controls + validation
│  │  ├─ treeDemoData.ts        # Workspace tree data + helpers
│  │  ├─ components/
│  │  │  ├─ ComponentLibrary.tsx # West: category and control menu
│  │  │  ├─ ShowcasePanel.tsx   # Center: form with hint/error and control details
│  │  │  ├─ TreeShowcase.tsx    # TreeView with Expand/Collapse all and actions
│  │  │  ├─ InspectorPanel.tsx  # East: value, validation, snippet, tokens
│  │  │  ├─ EventConsole.tsx    # South: event stream
│  │  │  └─ MenuDropdown.tsx    # cascading menu
│  │  ├─ hooks/useToast.ts
│  │  ├─ demoData.ts            # initial grid rows (floating windows)
│  │  └─ menus.ts               # menu configuration factory
│  ├─ styles/nexus.css          # Tailwind 4 + scan sources + hexus.css
│  ├─ lib.ts                    # library entry (exports + CSS)
│  └─ main.tsx                  # application bootstrap
├─ INSTALL.md                   # installation and consumer guide
├─ CHANGELOG.md                 # change history
├─ LICENSE                      # MIT license
├─ vite.config.ts               # application build
├─ vite.config.lib.ts           # library build
├─ vitest.config.ts
└─ eslint.config.js
```

## Architecture at a glance

```text
                 ┌────────────────────────────┐
Preferences ───▶ │ NexusThemeProvider         │
(theme/accent/   │  buildTokens()             │
 fontScale)      └─────────────┬──────────────┘
                               │ tokens + fontScale
              ┌────────────────┴─────────────────┐
              ▼                                  ▼
   inline component styles           themeToCssVariables() → .nexus-root
   (backgrounds, borders, text)      (--nexus-scale, --nexus-accent, …)

  NexusSlot ──ResizeObserver──▶ SlotSizeContext ──▶ widgets (isNarrow/isCompact)

  Workbench ── five-region border layout
    ├─ North  : title bar + menu + toolbar
    ├─ West   : Component Library (categories → controls)
    ├─ Center : Form Control Details (form cards)
    ├─ East   : Control Inspector (value, validation, snippet, tokens)
    └─ South  : Event Console (event log)

  WindowManagerProvider ──▶ NexusWindow ──▶ NexusSlotNode
                                      └─▶ NexusPanel + NexusSplitter
```

The framework does not require an external store. The shell keeps state locally
(`useState`) and passes shared dependencies through contexts and props.
Details: **[docs/architecture.md](docs/architecture.md)**.

## Usage in another project (short version)

```tsx
import {
  NexusPanel,
  NexusSlot,
  NexusThemeProvider,
  themeToCssVariables,
  useNexusTheme
} from 'hercules-hexus-framework';

function Shell() {
  const { tokens, fontScale } = useNexusTheme();
  return (
    <div
      className="nexus-root w-screen h-screen"
      style={{
        ...themeToCssVariables(tokens, fontScale),
        backgroundColor: tokens.appBg,
        color: tokens.textPrimary,
        colorScheme: tokens.isDark ? 'dark' : 'light'
      }}
    >
      <NexusSlot label="Hello">
        <NexusPanel title="HERO PANEL">Hello Hexus</NexusPanel>
      </NexusSlot>
    </div>
  );
}

export function App() {
  return (
    <NexusThemeProvider>
      <Shell />
    </NexusThemeProvider>
  );
}
```

Consumers need Tailwind CSS 4 and must point `@source` at `dist-lib`.
Complete guide: **[INSTALL.md](INSTALL.md#4-using-the-framework-in-another-project)**.

## Testing

```bash
npm test        # single run
npm run test:watch
```

| Suite | Covers |
| --- | --- |
| `src/nexus/theme/tokens.test.ts` | token generation, accent validation, font scale clamping, CSS variables |
| `src/nexus/theme/NexusThemeProvider.test.tsx` | provider defaults, persistence and validation |
| `src/nexus/widgets/NexusTreeView.test.tsx` | guides, badges, trailing slot, expand/collapse, keyboard navigation |
| `src/nexus/widgets/NexusDatePicker.test.tsx` | formatted trigger, calendar selection, keyboard paging, min/max, clear |
| `src/app/App.test.tsx` | five-region shell, category switching, inspector/console sync, validation, tree, calendar, theme, StrictMode windows |

Tests run in jsdom with `@testing-library/react` and `@testing-library/jest-dom`.

## Documentation

| Document | Contents |
| --- | --- |
| [INSTALL.md](INSTALL.md) | Requirements, scripts, library usage, troubleshooting. |
| [docs/architecture.md](docs/architecture.md) | Layers, data flow, design decisions, testing. |
| [docs/api-reference.md](docs/api-reference.md) | Full API: providers, hooks, primitives, widgets, types. |
| [docs/theming.md](docs/theming.md) | Tokens, accents, font scale, CSS variables, persistence. |
| [docs/layout-engine.md](docs/layout-engine.md) | Slots, splitters, recursive HBox/VBox, windows, five-region shell. |
| [docs/widgets.md](docs/widgets.md) | Widget reference: props, data, TreeView, DatePicker, styling rules. |
| [docs/extending.md](docs/extending.md) | Step by step: new widget, theme, menu, demo control, publishing. |
| [docs/deployment.md](docs/deployment.md) | Static hosting, Docker, GitHub Pages, npm, CSP. |
| [CHANGELOG.md](CHANGELOG.md) | Release history. |
| [LICENSE](LICENSE) | MIT license. |

## Tech stack

| Layer | Technology |
| --- | --- |
| UI | React 19, TypeScript 5.9 |
| Build | Vite 7, `@vitejs/plugin-react` |
| Styling | Tailwind CSS 4, CSS custom properties, Roboto / Roboto Mono |
| Icons | `lucide-react` |
| Testing | Vitest 5, Testing Library, jsdom |
| Quality | ESLint 10 (flat config), TypeScript strict |

## Project origin

The framework was created by splitting and typing the monolithic file
`nexus_architect_v4_2_extjs_style_react_framework (3).tsx` into `src/nexus` and
`src/app` modules. The original file remains in the repository root as a
reference source and is not part of the build.

## Contributing

See [docs/extending.md](docs/extending.md) for extension recipes and
[contribution guidelines](docs/extending.md#10-contribution-guidelines). Run
`npm run check` before opening a pull request.

## License

[MIT](LICENSE) © 2026 Hercules Hexus Framework contributors.