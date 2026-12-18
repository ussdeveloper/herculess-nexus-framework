import { fireEvent, render, renderHook, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NexusThemeProvider } from './NexusThemeProvider';
import { useNexusTheme } from './hooks';

function ThemeProbe() {
  const { themeMode, fontScale, tokens, setThemeMode, setFontScale } =
    useNexusTheme();
  return (
    <div>
      <span data-testid="mode">{themeMode}</span>
      <span data-testid="scale">{fontScale}</span>
      <span data-testid="accent">{tokens.accent}</span>
      <button onClick={() => setThemeMode('light')}>switch-to-light</button>
      <button onClick={() => setFontScale(9)}>oversized-scale</button>
    </div>
  );
}

function renderProvider(storageKey = 'test.preferences') {
  return render(
    <NexusThemeProvider storageKey={storageKey}>
      <ThemeProbe />
    </NexusThemeProvider>
  );
}

describe('NexusThemeProvider', () => {
  it('restores valid persisted preferences', () => {
    window.localStorage.setItem(
      'test.preferences',
      JSON.stringify({
        themeMode: 'light',
        accentColor: '#10B981',
        fontScale: 1.15
      })
    );

    renderProvider();

    expect(screen.getByTestId('mode')).toHaveTextContent('light');
    expect(screen.getByTestId('accent')).toHaveTextContent('#10B981');
    expect(screen.getByTestId('scale')).toHaveTextContent('1.15');
  });

  it('ignores malformed storage payloads', () => {
    window.localStorage.setItem('test.preferences', '{oops');

    renderProvider();

    expect(screen.getByTestId('mode')).toHaveTextContent('dark');
    expect(screen.getByTestId('scale')).toHaveTextContent('1.05');
  });

  it('clamps font scale updates and persists them', () => {
    renderProvider();

    fireEvent.click(screen.getByText('oversized-scale'));

    expect(screen.getByTestId('scale')).toHaveTextContent('1.3');
    const stored = JSON.parse(
      window.localStorage.getItem('test.preferences') ?? '{}'
    ) as { fontScale?: number; themeMode?: string };
    expect(stored).toMatchObject({ fontScale: 1.3, themeMode: 'dark' });
  });

  it('persists theme changes', () => {
    renderProvider();

    fireEvent.click(screen.getByText('switch-to-light'));

    expect(screen.getByTestId('mode')).toHaveTextContent('light');
    expect(window.localStorage.getItem('test.preferences')).toContain(
      '"themeMode":"light"'
    );
  });

  it('fails loudly when the hook is used outside a provider', () => {
    expect(() => renderHook(() => useNexusTheme())).toThrow(
      /NexusThemeProvider/
    );
  });
});
