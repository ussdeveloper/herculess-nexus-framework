import { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  ChevronsLeft,
  ChevronsRight,
  ChevronsUpDown,
  Columns,
  Cpu,
  Download,
  Eye,
  HardDrive,
  HelpCircle,
  Layers,
  Minus,
  Moon,
  PlusCircle,
  RefreshCw,
  Search,
  Sliders,
  Sparkles,
  Square,
  Sun,
  Type,
  Upload,
  User,
  Wifi,
  X
} from 'lucide-react';
import type {
  FloatingWindowState,
  NexusThemeProviderProps,
  ServiceNode,
  SharedWidgetProps,
  SpawnWindowOptions,
  WidgetType
} from '../nexus/types';
import { NexusThemeProvider } from '../nexus/theme/NexusThemeProvider';
import { WindowManagerProvider } from '../nexus/theme/WindowManagerProvider';
import { useNexusTheme } from '../nexus/theme/hooks';
import { themeToCssVariables } from '../nexus/theme/tokens';
import { NexusSlot } from '../nexus/layout/NexusSlot';
import { NexusSplitter } from '../nexus/layout/NexusSplitter';
import { NexusWindow } from '../nexus/layout/NexusWindow';
import { NexusSlotNode } from '../nexus/layout/NexusSlotNode';
import { SystemOverrideWidget } from '../nexus/widgets/SystemOverrideWidget';
import { INITIAL_GRID_ROWS } from './demoData';
import { buildMenuConfig } from './menus';
import { NexusMenuDropdown } from './components/MenuDropdown';
import { ComponentLibrary } from './components/ComponentLibrary';
import { ShowcasePanel } from './components/ShowcasePanel';
import { InspectorPanel } from './components/InspectorPanel';
import {
  EventConsole,
  type EventLevel,
  type EventLogEntry
} from './components/EventConsole';
import { useToast } from './hooks/useToast';
import {
  countValidationErrors,
  createInitialFormState,
  DEFAULT_CATEGORY_ID,
  findCategory,
  findControl,
  formatFieldValue,
  SHOWCASE_CATEGORIES,
  type FormState,
  type FormValue,
  type ShowcaseCategoryId,
  type ShowcaseControl
} from './showcaseData';

let windowIdSeed = 0;
let eventIdSeed = 0;

const createWindowId = () => `win-${++windowIdSeed}`;

function formatEventTime(date: Date): string {
  return date.toLocaleTimeString('en-GB', { hour12: false });
}

function makeEvent(
  level: EventLevel,
  source: string,
  message: string
): EventLogEntry {
  return {
    id: ++eventIdSeed,
    at: formatEventTime(new Date()),
    level,
    source,
    message
  };
}

function createInitialEvents(): EventLogEntry[] {
  return [
    makeEvent(
      'info',
      'help',
      'Select a category in the West panel to swap the center form'
    ),
    makeEvent(
      'info',
      'layout',
      'North, West, Center, East and South regions mounted'
    ),
    makeEvent(
      'info',
      'catalog',
      `${SHOWCASE_CATEGORIES.reduce(
        (sum, category) => sum + category.controls.length,
        0
      )} controls loaded across ${SHOWCASE_CATEGORIES.length} categories`
    ),
    makeEvent('success', 'system', 'Demo workspace initialized')
  ];
}

export interface AppProps {
  theme?: Pick<
    NexusThemeProviderProps,
    'defaultMode' | 'defaultAccent' | 'defaultFontScale' | 'persist' | 'storageKey'
  >;
}

export default function App({ theme }: AppProps) {
  return (
    <NexusThemeProvider {...theme}>
      <NexusWorkbench />
    </NexusThemeProvider>
  );
}

function NexusWorkbench() {
  const {
    tokens,
    themeMode,
    setThemeMode,
    accentColor,
    setAccentColor,
    fontScale,
    setFontScale,
    showSlotBounds,
    setShowSlotBounds
  } = useNexusTheme();

  const [draftFontScale, setDraftFontScale] = useState(fontScale);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [globalSearch, setGlobalSearch] = useState('');
  const [westVisible, setWestVisible] = useState(true);
  const [eastVisible, setEastVisible] = useState(true);
  const [southVisible, setSouthVisible] = useState(true);
  const [westWidth, setWestWidth] = useState(258);
  const [eastWidth, setEastWidth] = useState(318);
  const [southHeight, setSouthHeight] = useState(190);

  const [activeCategoryId, setActiveCategoryId] =
    useState<ShowcaseCategoryId>(DEFAULT_CATEGORY_ID);
  const [activeControlId, setActiveControlId] = useState<string | null>(
    () => findCategory(DEFAULT_CATEGORY_ID).controls[0]?.id ?? null
  );
  const [formState, setFormState] = useState<FormState>(() =>
    createInitialFormState()
  );
  const [events, setEvents] = useState<EventLogEntry[]>(() =>
    createInitialEvents()
  );

  const [rows, setRows] = useState<ServiceNode[]>(INITIAL_GRID_ROWS);
  const [selectedNav, setSelectedNav] = useState('master-01');
  const [windows, setWindows] = useState<FloatingWindowState[]>([]);

  const { message: toast, showToast: triggerToast } = useToast();

  const activeCategory = findCategory(activeCategoryId);
  const activeControl = findControl(activeCategoryId, activeControlId);
  const totalControls = SHOWCASE_CATEGORIES.reduce(
    (sum, category) => sum + category.controls.length,
    0
  );
  const filledControls = Object.values(formState).filter(
    (value) => value !== '' && value !== false
  ).length;
  const validationErrors = countValidationErrors(
    SHOWCASE_CATEGORIES.flatMap((category) => category.controls),
    formState
  );
  const hasValidationErrors = validationErrors > 0;

  const logEvent = (level: EventLevel, source: string, message: string) => {
    setEvents((prev) => [makeEvent(level, source, message), ...prev].slice(0, 100));
  };

  const announce = (message: string, level: EventLevel, source = 'ui') => {
    triggerToast(message);
    logEvent(level, source, message);
  };

  const applyFontScale = (value: number) => {
    setFontScale(value);
    setDraftFontScale(value);
    logEvent('info', 'theme', `Font scale set to ${Math.round(value * 100)}%`);
  };

  const commitDraftFontScale = () => {
    setFontScale(draftFontScale);
    logEvent(
      'info',
      'theme',
      `Font scale set to ${Math.round(draftFontScale * 100)}%`
    );
  };

  const toggleTheme = () => {
    const next = themeMode === 'dark' ? 'light' : 'dark';
    setThemeMode(next);
    logEvent('info', 'theme', `Switched to ${next} theme`);
  };

  const nextWindowZ = (entries: FloatingWindowState[]) =>
    entries.reduce((max, win) => Math.max(max, win.z), 40) + 1;

  const focusWindow = (id: string) => {
    setWindows((prev) =>
      prev.map((win) =>
        win.id === id ? { ...win, z: nextWindowZ(prev) } : win
      )
    );
  };

  const closeWindow = (id: string) => {
    setWindows((prev) => prev.filter((win) => win.id !== id));
    logEvent('info', 'window', `Closed ${id}`);
  };

  const spawnWindow = (
    widget: WidgetType,
    title: string,
    options: SpawnWindowOptions = {}
  ) => {
    const id = createWindowId();
    setWindows((prev) => [
      ...prev,
      {
        id,
        title,
        widget,
        nodeName: options.nodeName,
        x: options.x ?? 180 + (prev.length % 5) * 32,
        y: options.y ?? 120 + (prev.length % 5) * 26,
        w: options.w ?? (widget === 'override' ? 370 : 540),
        h: options.h ?? (widget === 'override' ? 240 : 340),
        z: nextWindowZ(prev)
      }
    ]);
    logEvent('info', 'window', `Opened ${title}`);
  };

  const handleEditNode = (row: ServiceNode) => {
    const slug = row.node.toLowerCase().replace(/\s+/g, '-');
    spawnWindow('override', 'SYSTEM OVERRIDE CONFIGURATION', { nodeName: slug });
  };

  const addSampleNode = () => {
    const nextId = rows.reduce((max, row) => Math.max(max, row.id), 1000) + 1;
    setRows((prev) => [
      {
        id: nextId,
        node: `Sample Node ${String(nextId - 1000).padStart(2, '0')}`,
        status: 'Active',
        throughput: '468.2 MB/s',
        load: 27,
        priority: 'High'
      },
      ...prev
    ]);
    announce(`Added sample grid node #${nextId}`, 'success', 'store');
  };

  const selectCategory = (id: ShowcaseCategoryId) => {
    const category = findCategory(id);
    setActiveCategoryId(id);
    setActiveControlId(category.controls[0]?.id ?? null);
    setGlobalSearch('');
    logEvent(
      'info',
      'catalog',
      `Opened ${category.label} · ${category.controls.length} controls`
    );
  };

  const selectControl = (categoryId: ShowcaseCategoryId, controlId: string) => {
    const control = findControl(categoryId, controlId);
    setActiveCategoryId(categoryId);
    setActiveControlId(controlId);
    setGlobalSearch('');
    if (control) {
      logEvent('info', 'inspector', `Inspecting ${control.label}`);
    }
  };

  const inspectControl = (control: ShowcaseControl) => {
    setActiveControlId(control.id);
  };

  const updateField = (control: ShowcaseControl, value: FormValue) => {
    setFormState((prev) => ({ ...prev, [control.id]: value }));
    setActiveControlId(control.id);
    logEvent(
      'info',
      control.id,
      `${control.label} → ${formatFieldValue(control, value)}`
    );
  };

  const resetForm = () => {
    setFormState(createInitialFormState());
    setActiveCategoryId(DEFAULT_CATEGORY_ID);
    setActiveControlId(findCategory(DEFAULT_CATEGORY_ID).controls[0]?.id ?? null);
    setGlobalSearch('');
    announce('Form state reset to defaults', 'warning', 'form');
  };

  const resetDemo = () => {
    setFormState(createInitialFormState());
    setActiveCategoryId(DEFAULT_CATEGORY_ID);
    setActiveControlId(findCategory(DEFAULT_CATEGORY_ID).controls[0]?.id ?? null);
    setGlobalSearch('');
    setWindows([]);
    setRows(INITIAL_GRID_ROWS);
    setSelectedNav('master-01');
    setEvents(createInitialEvents());
    triggerToast('New demo session started');
  };

  const exportForm = () => {
    const payload = JSON.stringify(
      { category: activeCategoryId, values: formState },
      null,
      2
    );
    if (typeof URL.createObjectURL !== 'function') {
      announce('Export is not available in this environment', 'warning', 'files');
      return;
    }
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'nexus-form-state.json';
    anchor.click();
    URL.revokeObjectURL(url);
    announce('Exported form state as JSON', 'success', 'files');
  };

  const copyFormState = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(formState, null, 2));
      announce('Form state copied to clipboard', 'success', 'clipboard');
    } catch {
      announce('Clipboard is unavailable in this browser context', 'warning', 'clipboard');
    }
  };

  const clearEventLog = () => {
    setEvents([]);
    triggerToast('Event console cleared');
  };

  const runAction = (control: ShowcaseControl, action: string) => {
    setActiveControlId(control.id);
    if (control.id === 'reset-action') {
      resetForm();
      return;
    }
    if (control.id === 'copy-config') {
      void copyFormState();
      return;
    }
    if (control.id === 'save-draft') {
      announce('Draft saved to local demo state', 'success', control.id);
      return;
    }
    if (control.id === 'toast-trigger') {
      announce('Toast notification dispatched', 'success', control.id);
      return;
    }
    announce(`${action} dispatched`, 'success', control.id);
  };

  const closeAllWindows = () => {
    setWindows([]);
    announce('Closed all floating windows', 'info', 'window');
  };

  const sharedProps: SharedWidgetProps = {
    rows,
    setRows,
    selectedNav,
    setSelectedNav,
    onEditNode: handleEditNode,
    onToast: (message) => announce(message, 'info', 'widget')
  };

  const menuConfig = buildMenuConfig({
    resetDemo,
    resetForm,
    exportForm,
    copyFormState,
    clearEventLog,
    addSampleNode,
    selectCategory,
    activeCategoryId,
    spawnWindow,
    toast: (message) => announce(message, 'info', 'ui'),
    themeMode,
    setThemeMode,
    fontScale,
    applyFontScale,
    showSlotBounds,
    setShowSlotBounds,
    westVisible,
    setWestVisible,
    eastVisible,
    setEastVisible,
    southVisible,
    setSouthVisible,
    accentColor,
    setAccentColor,
    closeAllWindows
  });

  const menus = Object.keys(menuConfig);

  return (
    <WindowManagerProvider
      windows={windows}
      spawnWindow={spawnWindow}
      focusWindow={focusWindow}
    >
      <div
        onClick={() => openMenu && setOpenMenu(null)}
        className="nexus-root w-screen h-screen flex flex-col overflow-hidden select-none"
        style={{
          ...themeToCssVariables(tokens, fontScale),
          backgroundColor: tokens.appBg,
          color: tokens.textPrimary,
          colorScheme: tokens.isDark ? 'dark' : 'light'
        }}
      >
        <NexusSlot
          label="North: Title, menu & toolbar"
          className="shrink-0"
          style={{ overflow: 'visible' }}
        >
        <header
          className="shrink-0 px-2.5 py-1 flex items-center justify-between border-b"
          style={{
            minHeight: 'calc(32px * var(--nexus-scale, 1.05))',
            backgroundColor: tokens.titleBg,
            borderColor: tokens.borderSubtle
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <div
              className="w-5 h-5 rounded flex items-center justify-center shrink-0"
              style={{
                backgroundColor: tokens.accentSoft,
                border: `1px solid ${tokens.accentBorder}`,
                boxShadow: `0 0 10px ${tokens.accentGlow}`
              }}
            >
              <Sparkles size={11} strokeWidth={1.5} style={{ color: tokens.accent }} />
            </div>
            <span className="text-[11.5px] font-bold tracking-wide truncate">
              NEXUS ARCHITECT v4.2{' '}
              <span style={{ color: tokens.accent }}>
                [{themeMode === 'dark' ? 'DARK THEME' : 'LIGHT THEME'}]
              </span>
            </span>
            <span
              className="hidden md:inline text-[9px] font-mono px-1.5 py-px rounded border"
              style={{
                borderColor: tokens.borderSubtle,
                color: tokens.textMuted
              }}
            >
              COMPONENT WORKBENCH
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={toggleTheme}
              className="flex items-center gap-1.5 px-2 py-0.5 rounded border text-[10.5px] transition-all"
              style={{
                backgroundColor: tokens.surfaceSubtle,
                borderColor: tokens.border,
                color: tokens.textPrimary
              }}
              title="Switch Light / Dark Theme"
            >
              {themeMode === 'dark' ? (
                <>
                  <Sun size={11} strokeWidth={1.5} style={{ color: '#FACC15' }} />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon size={11} strokeWidth={1.5} style={{ color: tokens.accent }} />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>
            <div
              className="flex items-center gap-1 pl-1"
              style={{ color: tokens.textSecondary }}
            >
              <button className="p-1 rounded hover:opacity-100 opacity-70" title="Minimize">
                <Minus size={11} strokeWidth={1.5} />
              </button>
              <button className="p-1 rounded hover:opacity-100 opacity-70" title="Maximize">
                <Square size={10} strokeWidth={1.5} />
              </button>
              <button className="p-1 rounded hover:opacity-100 opacity-70" title="Close">
                <X size={11} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </header>

        <nav
          className="shrink-0 px-2 py-0.5 flex items-center gap-0.5 border-b text-[11px] relative z-50"
          style={{
            minHeight: 'calc(24px * var(--nexus-scale, 1.05))',
            backgroundColor: tokens.menuBg,
            borderColor: tokens.borderSubtle
          }}
        >
          {menus.map((menu) => {
            const isOpen = openMenu === menu;
            return (
              <div key={menu} className="relative">
                <button
                  onClick={(event) => {
                    event.stopPropagation();
                    setOpenMenu(isOpen ? null : menu);
                  }}
                  onMouseEnter={() => {
                    if (openMenu && openMenu !== menu) setOpenMenu(menu);
                  }}
                  className="px-2 py-0.5 rounded transition-colors"
                  style={{
                    backgroundColor: isOpen ? tokens.accentSoft : 'transparent',
                    color: isOpen ? tokens.accent : tokens.textSecondary
                  }}
                >
                  {menu}
                </button>
                {isOpen && (
                  <NexusMenuDropdown
                    items={menuConfig[menu]}
                    onCloseMenu={() => setOpenMenu(null)}
                  />
                )}
              </div>
            );
          })}
        </nav>

        <div
          className="shrink-0 px-2.5 py-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-b text-[11px]"
          style={{
            minHeight: 'calc(36px * var(--nexus-scale, 1.05))',
            backgroundColor: tokens.toolbarBg,
            borderColor: tokens.borderSubtle
          }}
        >
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            {[
              { label: 'Reset form', icon: RefreshCw, action: resetForm },
              { label: 'Export JSON', icon: Download, action: exportForm },
              {
                label: 'Import',
                icon: Upload,
                action: () =>
                  announce('Import is a demo placeholder in this build', 'warning', 'files')
              },
              { label: 'Add sample', icon: PlusCircle, action: addSampleNode }
            ].map((button) => {
              const Icon = button.icon;
              return (
                <button
                  key={button.label}
                  onClick={button.action}
                  className="flex items-center gap-1 px-2 py-0.5 rounded whitespace-nowrap transition-colors hover:opacity-100 opacity-90"
                  style={{ color: tokens.textPrimary }}
                >
                  <Icon
                    size={12}
                    strokeWidth={1.5}
                    style={{ color: tokens.textSecondary }}
                  />
                  <span>{button.label}</span>
                </button>
              );
            })}

            <span
              className="h-4 w-px mx-0.5"
              style={{ backgroundColor: tokens.border }}
            />

            {[
              {
                label: 'Components',
                icon: Columns,
                active: westVisible,
                action: () => setWestVisible((value) => !value)
              },
              {
                label: 'Inspector',
                icon: Sliders,
                active: eastVisible,
                action: () => setEastVisible((value) => !value)
              },
              {
                label: 'Console',
                icon: Activity,
                active: southVisible,
                action: () => setSouthVisible((value) => !value)
              }
            ].map((button) => {
              const Icon = button.icon;
              return (
                <button
                  key={button.label}
                  onClick={button.action}
                  className="flex items-center gap-1 px-2 py-0.5 rounded border font-medium whitespace-nowrap transition-all"
                  style={{
                    backgroundColor: button.active
                      ? tokens.accentSoft
                      : tokens.surfaceSubtle,
                    borderColor: button.active
                      ? tokens.accentBorder
                      : tokens.border,
                    color: button.active ? tokens.accent : tokens.textPrimary
                  }}
                >
                  <Icon size={12} strokeWidth={1.5} />
                  <span className="hidden md:inline">{button.label}</span>
                </button>
              );
            })}

            <button
              onClick={() => setShowSlotBounds((value) => !value)}
              className="flex items-center gap-1 px-2 py-0.5 rounded border font-medium whitespace-nowrap transition-all"
              style={{
                backgroundColor: showSlotBounds
                  ? tokens.accentSoft
                  : tokens.surfaceSubtle,
                borderColor: showSlotBounds ? tokens.accentBorder : tokens.border,
                color: showSlotBounds ? tokens.accent : tokens.textPrimary
              }}
            >
              <Eye size={12} strokeWidth={1.5} />
              <span className="hidden md:inline">Slot Bounds</span>
            </button>

            <button
              onClick={() => spawnWindow('controls', 'FLOATING UI CONTROLS')}
              className="flex items-center gap-1 px-2 py-0.5 rounded border font-medium whitespace-nowrap transition-all"
              style={{
                backgroundColor: tokens.surfaceSubtle,
                borderColor: tokens.border,
                color: tokens.textPrimary
              }}
            >
              <Layers size={12} strokeWidth={1.5} style={{ color: tokens.accent }} />
              <span className="hidden md:inline">New Window</span>
            </button>

            <button
              onClick={() =>
                announce(
                  'Drag the splitters or use the Components, Inspector and Console toggles',
                  'info',
                  'help'
                )
              }
              className="flex items-center gap-1 px-2 py-0.5 rounded whitespace-nowrap transition-colors hover:opacity-100 opacity-90"
              style={{ color: tokens.textPrimary }}
              title="Workspace help"
            >
              <HelpCircle size={12} strokeWidth={1.5} style={{ color: tokens.textSecondary }} />
              <span className="hidden lg:inline">Help</span>
            </button>

            <div
              onDoubleClick={() => {
                applyFontScale(1.05);
                triggerToast('Font scale reset to 105%');
              }}
              title="Global font scale — release to apply (double-click to reset)"
              className="flex items-center gap-1.5 px-2 py-0.5 rounded border whitespace-nowrap"
              style={{
                backgroundColor: tokens.inputBg,
                borderColor:
                  draftFontScale !== fontScale
                    ? tokens.accentBorder
                    : tokens.border,
                color: tokens.textSecondary
              }}
            >
              <Type size={11} strokeWidth={1.5} style={{ color: tokens.accent }} />
              <input
                type="range"
                min="0.85"
                max="1.30"
                step="0.01"
                value={draftFontScale}
                onChange={(event) => setDraftFontScale(parseFloat(event.target.value))}
                onPointerUp={commitDraftFontScale}
                onMouseUp={commitDraftFontScale}
                onTouchEnd={commitDraftFontScale}
                onKeyUp={commitDraftFontScale}
                aria-label="Global Font Scale"
                className="w-16 h-1 rounded-lg cursor-pointer"
                style={{ accentColor: tokens.accent }}
              />
              <span
                className="font-mono text-[10px] tabular-nums w-8 text-right"
                style={{
                  color:
                    draftFontScale !== fontScale
                      ? tokens.accent
                      : tokens.textPrimary
                }}
              >
                {Math.round(draftFontScale * 100)}%
              </span>
            </div>
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            <div
              className="flex items-center gap-1.5 px-2 py-0.5 rounded border"
              style={{
                backgroundColor: tokens.inputBg,
                borderColor: tokens.border
              }}
            >
              <Search size={11} strokeWidth={1.5} style={{ color: tokens.textMuted }} />
              <input
                type="text"
                value={globalSearch}
                onChange={(event) => setGlobalSearch(event.target.value)}
                placeholder="Search components"
                aria-label="Global component search"
                className="bg-transparent outline-none text-[10.5px] w-28 sm:w-40"
                style={{ color: tokens.textPrimary }}
              />
              <span
                className="px-1 py-px rounded text-[9px] font-mono"
                style={{
                  backgroundColor: tokens.surfaceSubtle,
                  color: tokens.textMuted
                }}
              >
                XX
              </span>
            </div>
            <div className="flex items-center gap-1.5 pl-1">
              <div
                className="w-5 h-5 rounded-full flex items-center justify-center"
                style={{
                  backgroundColor: 'rgba(16, 185, 129, 0.16)',
                  border: '1px solid rgba(16, 185, 129, 0.45)'
                }}
              >
                <User size={11} strokeWidth={1.5} style={{ color: '#10B981' }} />
              </div>
              <span className="hidden sm:inline font-medium">Admin</span>
            </div>
          </div>
        </div>
        </NexusSlot>

        <main className="flex-1 min-h-0 flex flex-col p-2 gap-0 overflow-hidden">
          <div className="flex-1 min-h-0 flex flex-row overflow-hidden">
            {westVisible ? (
              <>
                <div
                  className="shrink-0 flex min-h-0"
                  style={{ width: westWidth }}
                >
                  <NexusSlot label="West: Component library" className="flex-1">
                    <ComponentLibrary
                      categories={SHOWCASE_CATEGORIES}
                      activeCategoryId={activeCategoryId}
                      activeControlId={activeControlId}
                      onSelectCategory={selectCategory}
                      onSelectControl={selectControl}
                      query={globalSearch}
                      onQueryChange={setGlobalSearch}
                      onCollapse={() => setWestVisible(false)}
                    />
                  </NexusSlot>
                </div>
                <NexusSplitter
                  orientation="vertical"
                  onDrag={(dx) =>
                    setWestWidth((width) =>
                      Math.min(390, Math.max(215, width + dx))
                    )
                  }
                />
              </>
            ) : (
              <button
                onClick={() => setWestVisible(true)}
                title="Show component library"
                className="shrink-0 w-7 mr-1.5 rounded-lg border flex flex-col items-center justify-center gap-2 transition-colors"
                style={{
                  backgroundColor: tokens.panelBg,
                  borderColor: tokens.border,
                  color: tokens.textSecondary
                }}
              >
                <ChevronsRight size={12} strokeWidth={1.5} />
                <span
                  className="text-[8px] uppercase tracking-wider"
                  style={{ writingMode: 'vertical-rl' }}
                >
                  Components
                </span>
              </button>
            )}

            <NexusSlot label="Center: Form details" className="flex-1">
              <ShowcasePanel
                category={activeCategory}
                formState={formState}
                activeControlId={activeControlId}
                onInspect={inspectControl}
                onValueChange={updateField}
                onAction={runAction}
                onReset={resetForm}
              />
            </NexusSlot>

            {eastVisible ? (
              <>
                <NexusSplitter
                  orientation="vertical"
                  onDrag={(dx) =>
                    setEastWidth((width) =>
                      Math.min(460, Math.max(270, width - dx))
                    )
                  }
                />
                <div
                  className="shrink-0 flex min-h-0"
                  style={{ width: eastWidth }}
                >
                  <NexusSlot label="East: Inspector" className="flex-1">
                    <InspectorPanel
                      category={activeCategory}
                      control={activeControl}
                      formState={formState}
                      onClear={() => setActiveControlId(null)}
                      onToast={(message) =>
                        announce(message, 'success', 'inspector')
                      }
                    />
                  </NexusSlot>
                </div>
              </>
            ) : (
              <button
                onClick={() => setEastVisible(true)}
                title="Show inspector"
                className="shrink-0 w-7 ml-1.5 rounded-lg border flex flex-col items-center justify-center gap-2 transition-colors"
                style={{
                  backgroundColor: tokens.panelBg,
                  borderColor: tokens.border,
                  color: tokens.textSecondary
                }}
              >
                <ChevronsLeft size={12} strokeWidth={1.5} />
                <span
                  className="text-[8px] uppercase tracking-wider"
                  style={{ writingMode: 'vertical-rl' }}
                >
                  Inspector
                </span>
              </button>
            )}
          </div>

          {southVisible && (
            <>
              <NexusSplitter
                orientation="horizontal"
                onDrag={(dy) =>
                  setSouthHeight((height) =>
                    Math.min(400, Math.max(150, height - dy))
                  )
                }
              />
              <div
                className="shrink-0 flex min-h-0"
                style={{ height: southHeight }}
              >
                <NexusSlot label="South: Event console" className="flex-1">
                  <EventConsole events={events} onClear={clearEventLog} />
                </NexusSlot>
              </div>
            </>
          )}
        </main>

        <footer
          className="shrink-0 px-2.5 py-0.5 flex items-center justify-between gap-2 border-t text-[10.5px] overflow-x-auto no-scrollbar"
          style={{
            minHeight: 'calc(24px * var(--nexus-scale, 1.05))',
            backgroundColor: tokens.titleBg,
            borderColor: tokens.borderSubtle,
            color: tokens.textSecondary
          }}
        >
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar whitespace-nowrap">
            <span
              data-testid="form-status"
              className="flex items-center gap-1.5"
              style={{
                color: hasValidationErrors ? '#FF4D6D' : tokens.textSecondary
              }}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor: hasValidationErrors ? '#FF4D6D' : '#10B981',
                  boxShadow: `0 0 6px ${hasValidationErrors ? '#FF4D6D' : '#10B981'}`
                }}
              />
              <span>
                {hasValidationErrors
                  ? `Validation: ${validationErrors} ${validationErrors === 1 ? 'error' : 'errors'}`
                  : 'Form ready'}
              </span>
            </span>
            <span className="flex items-center gap-1">
              <Activity size={11} strokeWidth={1.5} style={{ color: tokens.accent }} />
              <span className="font-mono tabular-nums">Events: {events.length}</span>
            </span>
            <span className="flex items-center gap-1">
              <Sliders size={11} strokeWidth={1.5} style={{ color: tokens.accent }} />
              <span>
                {activeCategory.label}
                {activeControl ? ` · ${activeControl.label}` : ''}
              </span>
            </span>
            <span className="hidden md:flex items-center gap-1">
              <CheckCircle2 size={11} strokeWidth={1.5} style={{ color: '#10B981' }} />
              <span className="font-mono tabular-nums">
                Fields: {filledControls}/{totalControls}
              </span>
            </span>
            <span className="hidden lg:flex items-center gap-1">
              <Cpu size={11} strokeWidth={1.5} style={{ color: '#FF8A00' }} />
              <span>Theme: {themeMode}</span>
            </span>
            <span className="hidden lg:flex items-center gap-1">
              <HardDrive size={11} strokeWidth={1.5} style={{ color: '#10B981' }} />
              <span>Store: local</span>
            </span>
          </div>

          <div className="flex items-center gap-2 font-mono tabular-nums shrink-0 pl-2">
            <Wifi size={11} strokeWidth={1.5} style={{ color: '#10B981' }} />
            <span>5-region border layout</span>
          </div>
        </footer>

        {windows.map((win) => (
          <NexusWindow
            key={win.id}
            id={win.id}
            title={win.title}
            initialX={win.x}
            initialY={win.y}
            initialWidth={win.w}
            initialHeight={win.h}
            zIndex={win.z}
            onFocus={focusWindow}
            onClose={closeWindow}
          >
            {win.widget === 'override' ? (
              <SystemOverrideWidget
                initialNodeName={win.nodeName || 'sample-node'}
                onApply={(config) => {
                  announce(
                    `Override applied: ${config.nodeName} (${config.threshold}% · routing ${
                      config.routingEnabled ? 'ON' : 'OFF'
                    })`,
                    'success',
                    'window'
                  );
                  closeWindow(win.id);
                }}
                onCancel={() => closeWindow(win.id)}
              />
            ) : (
              <div className="flex-1 min-h-0 p-2 flex">
                <NexusSlotNode
                  initialWidget={win.widget}
                  title={win.title}
                  sharedProps={sharedProps}
                />
              </div>
            )}
          </NexusWindow>
        ))}

        {toast && (
          <div
            className="fixed bottom-8 right-4 z-[120] px-3 py-1.5 rounded-md border text-[11px] flex items-center gap-2"
            style={{
              backgroundColor: tokens.panelBg,
              borderColor: tokens.accentBorder,
              color: tokens.textPrimary,
              boxShadow: tokens.windowShadow
            }}
          >
            <ChevronsUpDown size={11} strokeWidth={1.5} style={{ color: tokens.accent }} />
            <span>{toast}</span>
          </div>
        )}
      </div>
    </WindowManagerProvider>
  );
}
