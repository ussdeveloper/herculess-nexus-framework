import type { Dispatch, SetStateAction } from 'react';
import type { NexusMenuItem, ThemeMode, WidgetType } from '../nexus/types';
import {
  SHOWCASE_CATEGORIES,
  type ShowcaseCategoryId
} from './showcaseData';

export interface MenuActions {
  resetDemo: () => void;
  resetForm: () => void;
  exportForm: () => void;
  copyFormState: () => void;
  clearEventLog: () => void;
  addSampleNode: () => void;
  selectCategory: (id: ShowcaseCategoryId) => void;
  activeCategoryId: ShowcaseCategoryId;
  spawnWindow: (widget: WidgetType, title: string) => void;
  toast: (message: string) => void;
  themeMode: ThemeMode;
  setThemeMode: Dispatch<SetStateAction<ThemeMode>>;
  fontScale: number;
  applyFontScale: (value: number) => void;
  showSlotBounds: boolean;
  setShowSlotBounds: Dispatch<SetStateAction<boolean>>;
  westVisible: boolean;
  setWestVisible: Dispatch<SetStateAction<boolean>>;
  eastVisible: boolean;
  setEastVisible: Dispatch<SetStateAction<boolean>>;
  southVisible: boolean;
  setSouthVisible: Dispatch<SetStateAction<boolean>>;
  accentColor: string;
  setAccentColor: Dispatch<SetStateAction<string>>;
  closeAllWindows: () => void;
}

export function buildMenuConfig(ctx: MenuActions): Record<string, NexusMenuItem[]> {
  return {
    File: [
      { label: 'New Demo Session', badge: 'Ctrl+N', action: ctx.resetDemo },
      { label: 'Export Form State…', badge: 'Ctrl+E', action: ctx.exportForm },
      {
        label: 'Import Form State…',
        badge: 'Ctrl+O',
        action: () => ctx.toast('Import is a demo placeholder in this build')
      },
      { type: 'separator' },
      { label: 'Copy Form State as JSON', action: ctx.copyFormState },
      { label: 'Clear Event Console', action: ctx.clearEventLog }
    ],
    Edit: [
      { label: 'Reset All Fields', action: ctx.resetForm },
      { label: 'Copy Form State', action: ctx.copyFormState },
      { type: 'separator' },
      {
        label: 'Show Slot Bounds',
        badge: ctx.showSlotBounds ? 'ON' : 'OFF',
        badgeAccent: ctx.showSlotBounds,
        action: () => ctx.setShowSlotBounds((value) => !value)
      }
    ],
    View: [
      {
        label: 'Theme Mode',
        children: [
          {
            label: 'Dark Theme',
            checked: ctx.themeMode === 'dark',
            action: () => ctx.setThemeMode('dark')
          },
          {
            label: 'Light Theme',
            checked: ctx.themeMode === 'light',
            action: () => ctx.setThemeMode('light')
          }
        ]
      },
      {
        label: 'Font Scale Preset',
        badge: `${Math.round(ctx.fontScale * 100)}%`,
        children: [
          { label: '90% · Ultra Compact', checked: ctx.fontScale === 0.9, action: () => ctx.applyFontScale(0.9) },
          { label: '100% · Standard', checked: ctx.fontScale === 1.0, action: () => ctx.applyFontScale(1.0) },
          { label: '105% · Default (+5%)', checked: ctx.fontScale === 1.05, action: () => ctx.applyFontScale(1.05) },
          { label: '115% · Comfortable', checked: ctx.fontScale === 1.15, action: () => ctx.applyFontScale(1.15) },
          { label: '125% · Presentation', checked: ctx.fontScale === 1.25, action: () => ctx.applyFontScale(1.25) }
        ]
      },
      { type: 'separator' },
      {
        label: 'Components Panel (West)',
        checked: ctx.westVisible,
        action: () => ctx.setWestVisible((value) => !value)
      },
      {
        label: 'Inspector Panel (East)',
        checked: ctx.eastVisible,
        action: () => ctx.setEastVisible((value) => !value)
      },
      {
        label: 'Event Console (South)',
        checked: ctx.southVisible,
        action: () => ctx.setSouthVisible((value) => !value)
      },
      {
        label: 'Show Slot Bounds',
        badge: ctx.showSlotBounds ? 'ON' : 'OFF',
        badgeAccent: ctx.showSlotBounds,
        action: () => ctx.setShowSlotBounds((value) => !value)
      }
    ],
    Panels: [
      {
        label: 'Spawn Floating Widget',
        children: [
          {
            label: 'Telemetry Analytics',
            action: () => ctx.spawnWindow('analytics', 'FLOATING TELEMETRY')
          },
          {
            label: 'UI Design Controls',
            action: () => ctx.spawnWindow('controls', 'UI DESIGN SYSTEM CONTROLS')
          },
          {
            label: 'Ext.grid.Panel',
            action: () => ctx.spawnWindow('grid', 'FLOATING DATA GRID')
          },
          {
            label: 'Navigation Tree',
            action: () => ctx.spawnWindow('tree', 'CLUSTER TOPOLOGY TREE')
          },
          {
            label: 'System Override',
            action: () => ctx.spawnWindow('override', 'SYSTEM OVERRIDE CONFIGURATION')
          }
        ]
      },
      { type: 'separator' },
      { label: 'Add Sample Grid Node', action: ctx.addSampleNode },
      { label: 'Close All Floating Windows', action: ctx.closeAllWindows }
    ],
    Components: SHOWCASE_CATEGORIES.map((category) => ({
      label: category.label,
      badge: String(category.controls.length),
      checked: ctx.activeCategoryId === category.id,
      action: () => ctx.selectCategory(category.id)
    })),
    Analytics: [
      {
        label: 'Metric Streams',
        children: [
          { label: 'Throughput (MB/s)', checked: true, action: () => ctx.toast('Throughput stream active') },
          { label: 'Network I/O', checked: true, action: () => ctx.toast('Network stream active') },
          { label: 'Latency (ms)', checked: true, action: () => ctx.toast('Latency stream active') }
        ]
      },
      { label: 'Open Live Diagnostics', action: () => ctx.spawnWindow('analytics', 'LIVE DIAGNOSTICS') }
    ],
    Tools: [
      {
        label: 'Accent Swatches',
        children: [
          { label: 'Electric Blue (#3B82F6)', checked: ctx.accentColor === '#3B82F6', action: () => ctx.setAccentColor('#3B82F6') },
          { label: 'Vivid Emerald (#10B981)', checked: ctx.accentColor === '#10B981', action: () => ctx.setAccentColor('#10B981') },
          { label: 'Vibrant Violet (#8B5CF6)', checked: ctx.accentColor === '#8B5CF6', action: () => ctx.setAccentColor('#8B5CF6') },
          { label: 'Sunny Orange (#FF8A00)', checked: ctx.accentColor === '#FF8A00', action: () => ctx.setAccentColor('#FF8A00') }
        ]
      },
      { label: 'Add Sample Grid Node', action: ctx.addSampleNode },
      {
        label: 'System Override Config',
        action: () => ctx.spawnWindow('override', 'SYSTEM OVERRIDE CONFIGURATION')
      }
    ],
    Window: [
      {
        label: 'New Override Window',
        action: () => ctx.spawnWindow('override', 'SYSTEM OVERRIDE CONFIGURATION')
      },
      { label: 'Close All Floating Windows', action: ctx.closeAllWindows }
    ],
    Help: [
      {
        label: 'Framework Docs',
        children: [
          { label: 'NexusSlot ResizeObserver API', action: () => ctx.toast('Opened NexusSlot API reference') },
          { label: 'Any-in-Any Nesting Guide', action: () => ctx.toast('Click HBox/VBox icons on any panel') },
          { label: 'Form Showcase Guide', action: () => ctx.toast('Select a category in the West panel to inspect its controls') }
        ]
      },
      { type: 'separator' },
      { label: 'About Nexus Architect v4.2', action: () => ctx.toast('NEXUS ARCHITECT v4.2 · ExtJS-Style React Engine') }
    ]
  };
}
