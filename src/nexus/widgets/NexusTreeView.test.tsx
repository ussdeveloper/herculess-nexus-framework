import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { NexusThemeProvider } from '../theme/NexusThemeProvider';
import { NexusTreeView } from './NexusTreeView';
import type { NexusTreeNode, NexusTreeViewProps } from '../types';

const nodes: NexusTreeNode[] = [
  {
    id: 'root',
    label: 'Root',
    badge: 3,
    children: [
      {
        id: 'folder',
        label: 'Folder',
        badge: 'beta',
        badgeTone: 'warning',
        children: [
          { id: 'leaf-a', label: 'Leaf A' },
          { id: 'leaf-b', label: 'Leaf B', disabled: true }
        ]
      },
      { id: 'leaf-c', label: 'Leaf C' }
    ]
  },
  { id: 'second', label: 'Second root' }
];

function renderTree(props: Partial<NexusTreeViewProps> = {}) {
  return render(
    <NexusThemeProvider persist={false}>
      <NexusTreeView
        nodes={nodes}
        ariaLabel="Test tree"
        defaultExpandedIds={['root', 'folder']}
        {...props}
      />
    </NexusThemeProvider>
  );
}

describe('NexusTreeView', () => {
  it('renders guides, badges, trailing actions and expandable branches', () => {
    const onSelect = vi.fn();
    const onExpand = vi.fn();
    const onTrailing = vi.fn();
    const { container } = renderTree({
      onSelect,
      onExpandedChange: onExpand,
      renderTrailing: (node) =>
        node.id === 'leaf-a' ? (
          <button type="button" onClick={() => onTrailing(node.id)}>
            remove
          </button>
        ) : null
    });

    expect(screen.getByRole('tree', { name: 'Test tree' })).toBeInTheDocument();
    expect(screen.getAllByRole('treeitem')).toHaveLength(6);
    expect(screen.getByText('beta')).toBeInTheDocument();

    for (const kind of ['ancestor', 'parent', 'parent-end', 'branch', 'stub']) {
      expect(container.querySelector(`[data-guide="${kind}"]`)).not.toBeNull();
    }

    fireEvent.click(screen.getByRole('button', { name: 'remove' }));
    expect(onTrailing).toHaveBeenCalledWith('leaf-a');
    expect(onSelect).not.toHaveBeenCalled();

    const root = screen.getByRole('treeitem', { name: 'Root' });
    expect(root).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(screen.getByTitle('Collapse Root'));
    expect(root).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('treeitem', { name: 'Leaf A' })).not.toBeInTheDocument();
    expect(onExpand).toHaveBeenLastCalledWith(
      expect.not.arrayContaining(['root'])
    );
    expect(onSelect).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTitle('Expand Root'));
    expect(root).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('treeitem', { name: 'Leaf A' })).toBeInTheDocument();
  });

  it('supports keyboard navigation, selection and toggling', () => {
    const onSelect = vi.fn();
    renderTree({ onSelect });

    const root = screen.getByRole('treeitem', { name: 'Root' });
    root.focus();
    expect(root).toHaveFocus();

    fireEvent.keyDown(root, { key: 'End' });
    expect(screen.getByRole('treeitem', { name: 'Second root' })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole('treeitem', { name: 'Second root' }), {
      key: 'Home'
    });
    expect(root).toHaveFocus();

    fireEvent.keyDown(root, { key: 'ArrowDown' });
    const folder = screen.getByRole('treeitem', { name: 'Folder' });
    expect(folder).toHaveFocus();

    fireEvent.keyDown(folder, { key: 'ArrowRight' });
    const leafA = screen.getByRole('treeitem', { name: 'Leaf A' });
    expect(leafA).toHaveFocus();

    fireEvent.keyDown(leafA, { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'leaf-a' }));

    fireEvent.keyDown(leafA, { key: 'ArrowDown' });
    const leafC = screen.getByRole('treeitem', { name: 'Leaf C' });
    expect(leafC).toHaveFocus();

    fireEvent.keyDown(leafC, { key: 'ArrowLeft' });
    expect(root).toHaveFocus();

    fireEvent.keyDown(root, { key: 'ArrowDown' });
    expect(folder).toHaveFocus();
    fireEvent.keyDown(folder, { key: 'ArrowLeft' });
    expect(folder).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('treeitem', { name: 'Leaf A' })).not.toBeInTheDocument();

    fireEvent.keyDown(folder, { key: 'ArrowRight' });
    expect(folder).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('treeitem', { name: 'Leaf A' })).toBeInTheDocument();
  });
});
