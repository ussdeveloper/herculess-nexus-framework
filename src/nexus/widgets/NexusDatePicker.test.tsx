import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { NexusThemeProvider } from '../theme/NexusThemeProvider';
import { NexusDatePicker } from './NexusDatePicker';
import type { NexusDatePickerProps } from '../types';

function renderPicker(props: Partial<NexusDatePickerProps> = {}) {
  const onChange = vi.fn();
  return {
    onChange,
    ...render(
      <NexusThemeProvider persist={false}>
        <NexusDatePicker
          label="Release date"
          value="2026-12-14"
          onChange={onChange}
          {...props}
        />
      </NexusThemeProvider>
    )
  };
}

describe('NexusDatePicker', () => {
  it('renders the formatted value and selects a day from the themed calendar', () => {
    const { onChange } = renderPicker();

    const trigger = screen.getByRole('button', { name: 'Release date' });
    expect(trigger).toHaveTextContent('14 Dec 2026');
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');

    fireEvent.click(trigger);

    expect(
      screen.getByRole('dialog', { name: 'Release date calendar' })
    ).toBeInTheDocument();
    expect(screen.getByText('December 2026')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '20 December 2026' }));
    expect(onChange).toHaveBeenCalledWith('2026-12-20');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('supports keyboard navigation, month paging and Escape', () => {
    renderPicker();

    const trigger = screen.getByRole('button', { name: 'Release date' });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    const day14 = screen.getByRole('button', { name: '14 December 2026' });
    expect(day14).toHaveFocus();

    fireEvent.keyDown(day14, { key: 'ArrowRight' });
    const day15 = screen.getByRole('button', { name: '15 December 2026' });
    expect(day15).toHaveFocus();

    fireEvent.keyDown(day15, { key: 'ArrowDown' });
    const day22 = screen.getByRole('button', { name: '22 December 2026' });
    expect(day22).toHaveFocus();

    fireEvent.keyDown(day22, { key: 'PageDown' });
    expect(screen.getByText('January 2027')).toBeInTheDocument();
    const jan22 = screen.getByRole('button', { name: '22 January 2027' });
    expect(jan22).toHaveFocus();

    fireEvent.keyDown(jan22, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('respects min/max bounds and clears the value', () => {
    const { onChange } = renderPicker({
      min: '2026-12-10',
      max: '2026-12-20'
    });

    fireEvent.click(screen.getByRole('button', { name: 'Release date' }));

    expect(
      screen.getByRole('button', { name: '9 December 2026' })
    ).toBeDisabled();
    expect(
      screen.getByRole('button', { name: '21 December 2026' })
    ).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onChange).toHaveBeenCalledWith('');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
