import { useMemo } from 'react';
import type { ReactNode } from 'react';
import { WindowManagerContext } from './contexts';
import type { WindowManagerContextValue } from '../types';

export interface WindowManagerProviderProps extends WindowManagerContextValue {
  children?: ReactNode;
}

export function WindowManagerProvider({
  children,
  windows,
  spawnWindow,
  focusWindow
}: WindowManagerProviderProps) {
  const value = useMemo(
    () => ({ windows, spawnWindow, focusWindow }),
    [windows, spawnWindow, focusWindow]
  );

  return (
    <WindowManagerContext.Provider value={value}>
      {children}
    </WindowManagerContext.Provider>
  );
}
