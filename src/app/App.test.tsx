import { StrictMode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('Nexus Architect component workbench', () => {
  it('renders the five-region shell with the component library and form details', () => {
    render(<App />);

    expect(screen.getByText(/NEXUS ARCHITECT v4\.2/)).toBeInTheDocument();
    expect(screen.getByText('COMPONENT LIBRARY')).toBeInTheDocument();
    expect(screen.getByText('FORM CONTROL DETAILS')).toBeInTheDocument();
    expect(screen.getByText('CONTROL INSPECTOR')).toBeInTheDocument();
    expect(screen.getByText('EVENT CONSOLE')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Project name' })).toHaveValue(
      'Nexus Architect'
    );
  });

  it('switches the center details when a West category is selected', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Selection/ }));

    expect(screen.getByRole('combobox', { name: 'Environment' })).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: 'Live sync' })).toBeInTheDocument();
  });

  it('keeps the inspector and event console in sync with form edits', () => {
    render(<App />);

    const input = screen.getByRole('textbox', { name: 'Project name' });
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'Hexus Forms' } });

    expect(screen.getByTestId('inspector-value')).toHaveTextContent('Hexus Forms');
    expect(screen.getByText(/Project name → Hexus Forms/)).toBeInTheDocument();
  });

  it('shows field hints and replaces them with red-border errors', () => {
    render(<App />);

    const input = screen.getByRole('textbox', { name: 'Project name' });
    const card = input.closest('[data-control-id]');
    expect(input).toHaveAttribute('aria-invalid', 'false');
    expect(card).toHaveAttribute('data-invalid', 'false');
    expect(
      screen.getByText('Shown in the workspace header · 3–40 characters.')
    ).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: '' } });

    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('data-invalid', 'true');
    expect(card).toHaveAttribute('data-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Project name is required.'
    );
    expect(screen.getByTestId('invalid-badge-project-name')).toHaveTextContent(
      'invalid'
    );
    expect(
      screen.queryByText('Shown in the workspace header · 3–40 characters.')
    ).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'He' } });
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Project name needs at least 3 characters (2 so far).'
    );

    fireEvent.change(input, { target: { value: 'Hexus' } });
    expect(input).toHaveAttribute('aria-invalid', 'false');
    expect(card).toHaveAttribute('data-invalid', 'false');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(
      screen.getByText('Shown in the workspace header · 3–40 characters.')
    ).toBeInTheDocument();
  });

  it('shares validation state with the inspector and status summary', () => {
    render(<App />);

    const email = screen.getByRole('textbox', { name: 'Owner email' });
    fireEvent.focus(email);
    fireEvent.change(email, { target: { value: 'not-an-email' } });

    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByTestId('inspector-validation')).toHaveTextContent(
      'Enter a valid email address, e.g. name@hexus.dev.'
    );
    expect(screen.getByTestId('category-validation')).toHaveTextContent(
      '1 validation error'
    );
    expect(screen.getByTestId('form-status')).toHaveTextContent(
      'Validation: 1 error'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Reset form' }));

    expect(screen.getByTestId('form-status')).toHaveTextContent('Form ready');
    expect(screen.getByTestId('category-validation')).toHaveTextContent(
      'Validation OK'
    );
    expect(screen.getByTestId('inspector-validation')).toHaveTextContent(
      'Value passes local checks.'
    );
  });

  it('validates max length and numeric bounds', () => {
    render(<App />);

    const notes = screen.getByRole('textbox', { name: 'Workspace notes' });
    fireEvent.change(notes, { target: { value: 'x'.repeat(141) } });
    expect(notes).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Workspace notes can be at most 140 characters (141 now).'
    );

    const maxNodes = screen.getByRole('spinbutton', { name: 'Maximum nodes' });
    fireEvent.change(maxNodes, { target: { value: '80' } });
    expect(maxNodes).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getAllByRole('alert').map((node) => node.textContent)).toContain(
      'Value must be at most 64.'
    );
  });

  it('renders the workspace tree and syncs selection, expand state and trailing actions', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Navigation/ }));

    expect(screen.getByRole('tree', { name: 'Workspace tree' })).toBeInTheDocument();
    expect(screen.getByRole('treeitem', { name: 'Nexus Workspace' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    expect(screen.getByText('beta')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove Billing' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('treeitem', { name: 'Billing' }));
    expect(screen.getByTestId('inspector-value')).toHaveTextContent('Billing');
    expect(screen.getByText(/Workspace tree → Billing/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Collapse all' }));
    expect(
      screen.queryByRole('treeitem', { name: 'Billing' })
    ).not.toBeInTheDocument();
    expect(screen.getByRole('treeitem', { name: 'Nexus Workspace' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Expand all' }));
    expect(screen.getByRole('treeitem', { name: 'Billing' })).toBeInTheDocument();
    expect(screen.getByRole('treeitem', { name: 'OAuth Clients' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Remove Billing' }));
    expect(screen.getByTestId('inspector-value')).toHaveTextContent('Billing');
    expect(
      screen.getAllByText(/Remove “Billing” dispatched/).length
    ).toBeGreaterThan(0);
  });

  it('opens the calendar picker, syncs the date and reports a required error when cleared', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Date & time/ }));

    const trigger = screen.getByRole('button', { name: 'Release date' });
    expect(trigger).toHaveTextContent('14 Dec 2026');

    fireEvent.click(trigger);
    expect(
      screen.getByRole('dialog', { name: 'Release date calendar' })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '20 December 2026' }));
    expect(screen.getByRole('button', { name: 'Release date' })).toHaveTextContent(
      '20 Dec 2026'
    );
    expect(screen.getByTestId('inspector-value')).toHaveTextContent('20 Dec 2026');

    fireEvent.click(screen.getByRole('button', { name: 'Release date' }));
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));

    const cleared = screen.getByRole('button', { name: 'Release date' });
    expect(cleared).toHaveTextContent('Select date');
    expect(cleared).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Release date is required.');
  });

  it('resets all fields from the toolbar', () => {
    render(<App />);

    const input = screen.getByRole('textbox', { name: 'Project name' });
    fireEvent.change(input, { target: { value: 'Temporary name' } });
    fireEvent.click(screen.getByRole('button', { name: 'Reset form' }));

    expect(screen.getByRole('textbox', { name: 'Project name' })).toHaveValue(
      'Nexus Architect'
    );
  });

  it('filters the component library from the global search box', () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText('Global component search'), {
      target: { value: 'date' }
    });

    expect(screen.getByRole('button', { name: /Date & time/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Text inputs/ })).not.toBeInTheDocument();
  });

  it('switches to the light theme and persists the choice', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Light' }));

    expect(screen.getByText('[LIGHT THEME]')).toBeInTheDocument();
    expect(window.localStorage.getItem('hexus.preferences.v4')).toContain(
      '"themeMode":"light"'
    );
  });

  it('spawns exactly one floating window per action under StrictMode', () => {
    render(
      <StrictMode>
        <App />
      </StrictMode>
    );

    expect(screen.queryAllByTitle('Close Window')).toHaveLength(0);

    fireEvent.click(screen.getByRole('button', { name: 'New Window' }));

    expect(screen.getAllByTitle('Close Window')).toHaveLength(1);
  });
});
