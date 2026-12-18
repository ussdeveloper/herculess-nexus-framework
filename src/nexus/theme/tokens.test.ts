import { describe, expect, it } from 'vitest';
import {
  buildTokens,
  clampFontScale,
  hexToRgba,
  themeToCssVariables
} from './tokens';

describe('hexToRgba', () => {
  it('expands shorthand hex colours', () => {
    expect(hexToRgba('#0F0', 0.5)).toBe('rgba(0, 255, 0, 0.5)');
  });

  it('falls back to the default accent for invalid input', () => {
    expect(hexToRgba('not-a-colour', 0.2)).toBe('rgba(59, 130, 246, 0.2)');
  });
});

describe('buildTokens', () => {
  it('derives accent alpha variants for the dark theme', () => {
    const tokens = buildTokens('dark', '#10B981');
    expect(tokens.isDark).toBe(true);
    expect(tokens.accentSoft).toBe('rgba(16, 185, 129, 0.18)');
    expect(tokens.accentGlow).toBe('rgba(16, 185, 129, 0.38)');
    expect(tokens.appBg).toBe('#0B1120');
  });

  it('uses lighter accent alphas and surfaces for the light theme', () => {
    const tokens = buildTokens('light', '#8B5CF6');
    expect(tokens.isDark).toBe(false);
    expect(tokens.accentSoft).toBe('rgba(139, 92, 246, 0.1)');
    expect(tokens.appBg).toBe('#EDF2F7');
  });
});

describe('clampFontScale', () => {
  it('keeps values inside the supported range', () => {
    expect(clampFontScale(0.5)).toBe(0.85);
    expect(clampFontScale(2)).toBe(1.3);
    expect(clampFontScale(Number.NaN)).toBe(1.05);
  });
});

describe('themeToCssVariables', () => {
  it('publishes the accent and clamped scale as CSS custom properties', () => {
    const variables = themeToCssVariables(buildTokens('dark', '#FF8A00'), 1.15);
    expect(variables['--nexus-scale']).toBe(1.15);
    expect(variables['--nexus-accent']).toBe('#FF8A00');
    expect(variables['--nexus-scroll-thumb']).toBe('#2B3E5E');
  });
});
