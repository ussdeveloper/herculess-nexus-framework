import { useContext } from 'react';
import {
  SlotSizeContext,
  ThemeContext,
  WindowManagerContext
} from './contexts';
import type {
  NexusThemeContextValue,
  SlotSize,
  WindowManagerContextValue
} from '../types';

export function useNexusTheme(): NexusThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error(
      'useNexusTheme() must be used inside a <NexusThemeProvider>.'
    );
  }
  return context;
}

export function useSlotSize(): SlotSize {
  return useContext(SlotSizeContext);
}

export function useWindowManager(): WindowManagerContextValue {
  const context = useContext(WindowManagerContext);
  if (!context) {
    throw new Error(
      'useWindowManager() must be used inside a <WindowManagerProvider>.'
    );
  }
  return context;
}
