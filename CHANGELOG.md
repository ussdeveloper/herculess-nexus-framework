# Changelog

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

> Project status: **work in progress** — the framework and demo are under active
> development and APIs may change.

### Changed

- Rebuilt the demo page as a five-region border layout: **North** (title, menu,
  toolbar), **West** (Component Library), **Center** (Form Control Details),
  **East** (Control Inspector) and **South** (Event Console).
- West contains a menu of 9 categories and 38 controls with filtering and
  collapsing.
- Center renders a real form (inputs, selects, checkboxes, radios, switches,
  sliders, dates, upload, actions, data display, feedback, navigation, layout)
  in a responsive card grid.
- East shows the selected control's value, properties, validation, usage
  snippet, form summary, state JSON and theme tokens.
- South is an event console (time, level, source, message) with clearing.
- Toolbar and menus were rebuilt around the new actions (reset, JSON export,
  state copy, panel toggles, categories, floating windows).
- North is wrapped in `NexusSlot`, so Slot Bounds shows all five regions.
- Form fields in Center have a reserved hint/error area (fixed height, no layout
  jumps), a red border, a glow and an `invalid` badge on error.
- Added `NexusTreeView` (exported from the library) — a tree with dotted
  hierarchy guides, subtle chevrons, badges, a right-aligned `renderTrailing`
  slot (e.g. trash actions), selection, expand/collapse, keyboard navigation
  and `disabled` states.
- `NavigationTreeWidget` now uses `NexusTreeView`; in the demo the Navigation
  category contains a full-width **Workspace tree** control with an
  Expand/Collapse all bar and right-slot actions.
- Added the themed `NexusDatePicker` (own calendar popover, 6×7 grid,
  `min`/`max`, keyboard support, `Today`/`Clear`, `CalendarDays` icon legible in
  both themes); the **Release date** field in the demo uses this component.
- Fixed native control visibility in the dark theme: `color-scheme` on the root
  and inputs (`NexusDatePicker`, `input[type=time]`), a `Clock3` icon in the
  time field and picker indicator styling in `hexus.css`.
- Fixed alignment at increased font scale (85–130%): Event Console columns
  scale with `--nexus-scale`, the toolbar wraps buttons, the hint/error area
  scales its height and the status bar scrolls horizontally instead of clipping.
- Added shared `validateControl()` validation in `showcaseData.ts` (required,
  email, `minLength`/`maxLength`, numeric range, file format) used by fields,
  the Inspector, the category error counter and the status bar.
- Updated demo screenshots (valid state and validation error) and the
  architecture, layout and extension documentation.

### Documentation

- Rewrote all documentation in English and updated it to cover the current
  state: validation, `NexusTreeView`, `NexusDatePicker`, scale-aware layout and
  the test suite.
- Added the MIT license text and repository metadata.

## [4.2.0] - 2026-12-14

### Added

- Complete Vite + React 19 + TypeScript project for the Hercules Hexus
  framework.
- Theme layer: dark/light tokens, dynamic accent, typography scale, preference
  persistence in `localStorage`.
- Layout primitives: `NexusSlot`, `NexusSplitter`, `NexusPanel`, `NexusWindow`.
- Recursive composition engine `NexusSlotNode` (HBox/VBox, popout, widget
  switching).
- `WindowManagerProvider` for floating window management.
- Widgets: `DataGridWidget`, `TelemetryAnalyticsWidget`, `UIControlsWidget`,
  `NavigationTreeWidget`, `SystemOverrideWidget`.
- Nexus Architect v4.2 desktop shell (cascading menu, toolbar, status bar,
  tabs, floating windows, toasts).
- Application build (`npm run build`) and library build (`npm run build:lib`)
  with TypeScript declarations and `hexus.css`.
- Vitest + Testing Library tests (tokens, theme provider, application shell).
- ESLint 10 (flat config) setup and CI workflow.
- Documentation: architecture, API, theming, layout engine, widgets,
  extending, deployment and installation.

### Changes relative to the source file

- The `nexus_architect_v4_2_extjs_style_react_framework (3).tsx` monolith was
  split into `src/nexus` and `src/app` modules without visual changes.
- Global styles moved from an injected `<style>` element to
  `src/nexus/hexus.css` and `src/styles/nexus.css`; dynamic colours are
  published as CSS variables.
- Added full typing for props, contexts, tokens and application state.
- `SystemOverrideWidget` now passes `aclMode` in the `onApply` event.
- Fixed duplicate floating windows in React StrictMode (pure state updates
  instead of nested `setState`).