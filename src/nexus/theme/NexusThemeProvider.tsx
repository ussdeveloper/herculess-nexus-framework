import { useEffect, useMemo, useState } from 'react';
import { ThemeContext } from './contexts';
import {
  buildTokens,
  clampFontScale,
  DEFAULT_ACCENT,
  DEFAULT_FONT_SCALE,
  isHexColor
} from './tokens';
import type {
  NexusThemeContextValue,
  NexusThemeProviderProps,
  ThemeMode
} from '../types';

export const DEFAULT_STORAGE_KEY = 'hexus.preferences.v4';

interface StoredPreferences {
  themeMode?: ThemeMode;
  accentColor?: string;
  fontScale?: number;
  showSlotBounds?: boolean;
}

function readPreferences(storageKey: string): StoredPreferences {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};

    const value = parsed as Record<string, unknown>;
    const preferences: StoredPreferences = {};

    if (value.themeMode === 'dark' || value.themeMode === 'light') {
      preferences.themeMode = value.themeMode;
    }
    if (isHexColor(value.accentColor)) {
      preferences.accentColor = value.accentColor;
    }
    if (typeof value.fontScale === 'number') {
      preferences.fontScale = clampFontScale(value.fontScale);
    }
    if (typeof value.showSlotBounds === 'boolean') {
      preferences.showSlotBounds = value.showSlotBounds;
    }
    return preferences;
  } catch {
    return {};
  }
}

/**
 * Resolves design tokens for the active theme and exposes the preferences
 * that drive them. Renders no DOM of its own: the workbench root applies
 * `themeToCssVariables()` to publish them as CSS custom properties.
 */
export function NexusThemeProvider({
  children,
  defaultMode = 'dark',
  defaultAccent = DEFAULT_ACCENT,
  defaultFontScale = DEFAULT_FONT_SCALE,
  persist = true,
  storageKey = DEFAULT_STORAGE_KEY
}: NexusThemeProviderProps) {
  const [stored] = useState<StoredPreferences>(() =>
    persist ? readPreferences(storageKey) : {}
  );

  const [themeMode, setThemeMode] = useState<ThemeMode>(
    stored.themeMode ?? defaultMode
  );
  const [accentColor, setAccentColor] = useState(
    stored.accentColor ??
      (isHexColor(defaultAccent) ? defaultAccent : DEFAULT_ACCENT)
  );
  const [fontScale, setFontScaleState] = useState(
    stored.fontScale ?? clampFontScale(defaultFontScale)
  );
  const [showSlotBounds, setShowSlotBounds] = useState(
    stored.showSlotBounds ?? false
  );

  const tokens = useMemo(
    () => buildTokens(themeMode, accentColor),
    [themeMode, accentColor]
  );

  useEffect(() => {
    if (!persist) return;
    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({ themeMode, accentColor, fontScale, showSlotBounds })
      );
    } catch {
      // Storage can be unavailable (private mode, quota); theming still works.
    }
  }, [persist, storageKey, themeMode, accentColor, fontScale, showSlotBounds]);

  const value: NexusThemeContextValue = {
    tokens,
    themeMode,
    setThemeMode,
    accentColor,
    setAccentColor,
    fontScale,
    setFontScale: (next) => {
      setFontScaleState((current) =>
        clampFontScale(typeof next === 'function' ? next(current) : next)
      );
    },    showSlotBounds,
    setShowSlotBounds
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
