import type { NexusCssVariables, NexusTokens, ThemeMode } from '../types';

export interface AccentPreset {
  name: string;
  value: string;
}

export const ACCENT_PRESETS: readonly AccentPreset[] = [
  { name: 'Electric Blue', value: '#3B82F6' },
  { name: 'Vivid Emerald', value: '#10B981' },
  { name: 'Vibrant Violet', value: '#8B5CF6' },
  { name: 'Sunny Orange', value: '#FF8A00' }
];

export const DEFAULT_ACCENT = ACCENT_PRESETS[0]?.value ?? '#3B82F6';
export const DEFAULT_FONT_SCALE = 1.05;
export const MIN_FONT_SCALE = 0.85;
export const MAX_FONT_SCALE = 1.3;

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

export function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && HEX_COLOR.test(value.trim());
}

export function clampFontScale(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_FONT_SCALE;
  return Math.min(MAX_FONT_SCALE, Math.max(MIN_FONT_SCALE, Number(value.toFixed(2))));
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = (isHexColor(hex) ? hex : DEFAULT_ACCENT)
    .trim()
    .replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function buildTokens(mode: ThemeMode, accent: string): NexusTokens {
  const isDark = mode === 'dark';
  const accentColor = isHexColor(accent) ? accent : DEFAULT_ACCENT;
  return {
    isDark,
    accent: accentColor,
    accentSoft: hexToRgba(accentColor, isDark ? 0.18 : 0.1),
    accentGlow: hexToRgba(accentColor, isDark ? 0.38 : 0.24),
    accentBorder: hexToRgba(accentColor, isDark ? 0.45 : 0.32),
    appBg: isDark ? '#0B1120' : '#EDF2F7',
    titleBg: isDark ? '#090E1A' : '#FFFFFF',
    menuBg: isDark ? '#0F172A' : '#F8FAFC',
    toolbarBg: isDark ? '#111B2E' : '#F1F5F9',
    panelBg: isDark ? '#141F33' : '#FFFFFF',
    panelHeaderBg: isDark ? '#18253C' : '#F8FAFC',
    surfaceSubtle: isDark ? '#1C2A44' : '#F1F5F9',
    surfaceHover: isDark ? '#223352' : '#E2E8F0',
    inputBg: isDark ? '#0D1526' : '#FFFFFF',
    border: isDark ? '#253552' : '#CBD5E1',
    borderSubtle: isDark ? '#1E2C45' : '#E2E8F0',
    textPrimary: isDark ? '#F1F5F9' : '#0F172A',
    textSecondary: isDark ? '#94A3B8' : '#475569',
    textMuted: isDark ? '#64748B' : '#94A3B8',
    gridLine: isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(100, 116, 139, 0.12)',
    windowShadow: isDark
      ? `0 16px 40px rgba(0, 0, 0, 0.62), 0 0 0 1px ${hexToRgba(accentColor, 0.32)}, 0 0 18px ${hexToRgba(accentColor, 0.14)}`
      : `0 16px 36px rgba(15, 23, 42, 0.16), 0 0 0 1px ${hexToRgba(accentColor, 0.24)}, 0 0 14px ${hexToRgba(accentColor, 0.09)}`,
    panelShadow: isDark
      ? '0 3px 12px rgba(0, 0, 0, 0.28)'
      : '0 2px 8px rgba(15, 23, 42, 0.04)',
    scrollTrack: isDark ? '#0D1526' : '#F1F5F9',
    scrollThumb: isDark ? '#2B3E5E' : '#CBD5E1',
    scrollThumbHover: isDark ? '#3B5580' : '#94A3B8'
  };
}

/**
 * Maps the resolved token set onto CSS custom properties consumed by
 * `hexus.css`. Apply the result to the element that carries `.nexus-root`.
 */
export function themeToCssVariables(
  tokens: NexusTokens,
  fontScale: number
): NexusCssVariables {
  return {
    '--nexus-scale': clampFontScale(fontScale),
    '--nexus-accent': tokens.accent,
    '--nexus-accent-soft': tokens.accentSoft,
    '--nexus-accent-border': tokens.accentBorder,
    '--nexus-accent-glow': tokens.accentGlow,
    '--nexus-scroll-track': tokens.scrollTrack,
    '--nexus-scroll-thumb': tokens.scrollThumb,
    '--nexus-scroll-thumb-hover': tokens.scrollThumbHover
  };
}
