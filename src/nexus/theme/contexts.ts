import { createContext } from 'react';
import type {
  NexusThemeContextValue,
  SlotSize,
  WindowManagerContextValue
} from '../types';

export const ThemeContext = createContext<NexusThemeContextValue | null>(null);

export const DEFAULT_SLOT_SIZE: SlotSize = {
  width: 600,
  height: 400,
  isNarrow: false,
  isCompact: false
};

export const SlotSizeContext = createContext<SlotSize>(DEFAULT_SLOT_SIZE);

export const WindowManagerContext = createContext<WindowManagerContextValue | null>(
  null
);
