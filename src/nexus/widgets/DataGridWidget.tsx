import { useMemo, useState } from 'react';
import {
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Edit3,
  ExternalLink,
  Filter,
  Lock,
  RefreshCw,
  Search,
  Share2,
  Sliders,
  Trash2
} from 'lucide-react';
import { useNexusTheme, useSlotSize } from '../theme/hooks';
import { hexToRgba } from '../theme/tokens';
import type { DataGridWidgetProps, NodeStatus } from '../types';

const STATUS_STYLE: Record<
  NodeStatus,
  { color: string; bgDark: string; bgLight: string }
> = {
  Active: {
    color: '#10B981',
    bgDark: 'rgba(16, 185, 129, 0.16)',
    bgLight: 'rgba(16, 185, 129, 0.12)'
  },
  Warning: {
    color: '#FF8A00',
    bgDark: 'rgba(255, 138, 0, 0.16)',
    bgLight: 'rgba(255, 138, 0, 0.12)'
  },
  Error: {
    color: '#FF4D6D',
    bgDark: 'rgba(255, 77, 109, 0.16)',
    bgLight: 'rgba(255, 77, 109, 0.12)'
  },
  Idle: {
    color: '#94A3B8',
    bgDark: 'rgba(148, 163, 184, 0.16)',
    bgLight: 'rgba(148, 163, 184, 0.15)'
  }
};

/** Ext.grid.Panel-style data store with selection, filtering and row actions. */
export function DataGridWidget({ rows, setRows, onEditNode, onToast }: DataGridWidgetProps) {
  const { tokens } = useNexusTheme();
  const { isNarrow } = useSlotSize();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<NodeStatus | 'All'>('All');
  const [selectedIds, setSelectedIds] = useState([1001]);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        String(r.id).includes(q) ||
        r.node.toLowerCase().includes(q) ||
        r.priority.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [rows, search, statusFilter]);

  const toggleAll = () => {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((r) => r.id));
    }
  };

  const toggleRow = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const cycleFilter = () => {
    const order: Array<NodeStatus | 'All'> = ['All', 'Active', 'Warning', 'Error', 'Idle'];
    setStatusFilter(order[(order.indexOf(statusFilter) + 1) % order.length] ?? 'All');
  };

  return (
    <div className="flex flex-col flex-1 min-w-0 min-h-0">
      {/* Grid Header Bar */}
      <div
        className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 border-b"
        style={{
          backgroundColor: tokens.panelHeaderBg,
          borderColor: tokens.borderSubtle
        }}
      >
        <span className="text-[11.5px] font-bold font-mono" style={{ color: tokens.textPrimary }}>
          Ext.grid.Panel
        </span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={cycleFilter}
            className="flex items-center gap-1 px-2 py-0.5 rounded border text-[10.5px] transition-colors"
            style={{
              backgroundColor: statusFilter === 'All' ? tokens.inputBg : tokens.accentSoft,
              borderColor: statusFilter === 'All' ? tokens.border : tokens.accentBorder,
              color: statusFilter === 'All' ? tokens.textSecondary : tokens.accent
            }}
          >
            <Filter size={11} strokeWidth={1.5} />
            <span>{statusFilter === 'All' ? 'Filter' : statusFilter}</span>
          </button>
          <div
            className="flex items-center gap-1 px-2 py-0.5 rounded border"
            style={{
              backgroundColor: tokens.inputBg,
              borderColor: tokens.border
            }}
          >
            <Search size={11} strokeWidth={1.5} style={{ color: tokens.textMuted }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              aria-label="Filter service nodes"
              className="bg-transparent outline-none text-[10.5px] w-24 sm:w-32"
              style={{ color: tokens.textPrimary }}
            />
          </div>
          <button
            onClick={() => onToast?.('Grid column layout synced')}
            className="p-1 rounded border opacity-75 hover:opacity-100"
            style={{
              backgroundColor: tokens.inputBg,
              borderColor: tokens.border,
              color: tokens.textSecondary
            }}
          >
            <Sliders size={11} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Scrollable Data Table */}
      <div className="flex-1 min-h-0 overflow-auto nexus-scroll">
        <table className="w-full border-collapse text-left">
          <thead
            className="sticky top-0 z-10 text-[10.5px] font-medium"
            style={{
              backgroundColor: tokens.surfaceSubtle,
              color: tokens.textSecondary
            }}
          >
            <tr className="border-b" style={{ borderColor: tokens.borderSubtle }}>
              <th className="py-1.5 pl-3 pr-1.5 w-7">
                <input
                  type="checkbox"
                  checked={filtered.length > 0 && selectedIds.length === filtered.length}
                  onChange={toggleAll}
                  className="rounded cursor-pointer"
                  style={{ accentColor: tokens.accent }}
                />
              </th>
              <th className="py-1.5 px-2">ID</th>
              <th className="py-1.5 px-2">Service Node</th>
              <th className="py-1.5 px-2">Status</th>
              {!isNarrow && <th className="py-1.5 px-2">Throughput</th>}
              <th className="py-1.5 px-2">Load</th>
              {!isNarrow && <th className="py-1.5 px-2">Priority</th>}
              <th className="py-1.5 px-2 text-right pr-3">Actions</th>
            </tr>
          </thead>
          <tbody className="text-[11px]">
            {filtered.map((row) => {
              const checked = selectedIds.includes(row.id);
              const st = STATUS_STYLE[row.status] || STATUS_STYLE.Idle;
              return (
                <tr
                  key={row.id}
                  className="border-b transition-colors"
                  style={{
                    borderColor: tokens.borderSubtle,
                    backgroundColor: checked ? tokens.accentSoft : 'transparent'
                  }}
                >
                  <td className="py-1.5 pl-3 pr-1.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleRow(row.id)}
                      className="rounded cursor-pointer"
                      style={{ accentColor: tokens.accent }}
                    />
                  </td>
                  <td className="py-1.5 px-2 font-mono tabular-nums" style={{ color: tokens.textSecondary }}>
                    {row.id}
                  </td>
                  <td className="py-1.5 px-2 font-medium whitespace-nowrap" style={{ color: tokens.textPrimary }}>
                    {row.node}
                  </td>
                  <td className="py-1.5 px-2">
                    <span
                      className="inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-medium border"
                      style={{
                        backgroundColor: tokens.isDark ? st.bgDark : st.bgLight,
                        borderColor: hexToRgba(st.color, 0.36),
                        color: st.color,
                        boxShadow: `0 0 5px ${hexToRgba(st.color, 0.16)}`
                      }}
                    >
                      <span
                        className="w-1 h-1 rounded-full"
                        style={{
                          backgroundColor: st.color,
                          boxShadow: `0 0 4px ${st.color}`
                        }}
                      />
                      {row.status}
                    </span>
                  </td>
                  {!isNarrow && (
                    <td className="py-1.5 px-2 font-mono tabular-nums" style={{ color: tokens.textPrimary }}>
                      {row.throughput}
                    </td>
                  )}
                  <td className="py-1.5 px-2 font-mono tabular-nums" style={{ color: tokens.textPrimary }}>
                    {row.load}%
                  </td>
                  {!isNarrow && (
                    <td className="py-1.5 px-2" style={{ color: tokens.textSecondary }}>
                      {row.priority}
                    </td>
                  )}
                  <td className="py-1.5 px-2 pr-3">
                    <div className="flex items-center justify-end gap-1.5" style={{ color: tokens.textSecondary }}>
                      <button
                        onClick={() => onEditNode?.(row)}
                        title="Configure Node Override"
                        className="hover:opacity-100 opacity-75 transition-opacity"
                      >
                        <Edit3 size={11} strokeWidth={1.5} />
                      </button>
                      <button
                        onClick={() => {
                          setRows((prev) => prev.filter((r) => r.id !== row.id));
                          onToast?.(`Removed ${row.node}`);
                        }}
                        title="Delete Node"
                        className="hover:opacity-100 opacity-75 transition-opacity"
                      >
                        <Trash2 size={11} strokeWidth={1.5} />
                      </button>
                      <button
                        onClick={() => onToast?.(`Locked policy on ${row.node}`)}
                        title="Lock Node"
                        className="hover:opacity-100 opacity-75 transition-opacity"
                      >
                        <Lock size={11} strokeWidth={1.5} />
                      </button>
                      <button
                        onClick={() => onToast?.(`Shared telemetry link for ${row.node}`)}
                        title="Share Telemetry"
                        className="hover:opacity-100 opacity-75 transition-opacity"
                      >
                        <Share2 size={11} strokeWidth={1.5} />
                      </button>
                      <button
                        onClick={() => onEditNode?.(row)}
                        title="Popout Override Window"
                        className="hover:opacity-100 opacity-75 transition-opacity"
                      >
                        <ExternalLink size={11} strokeWidth={1.5} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div
        className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 border-t text-[10.5px]"
        style={{
          backgroundColor: tokens.panelHeaderBg,
          borderColor: tokens.borderSubtle,
          color: tokens.textSecondary
        }}
      >
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setPage(1)}
            className="p-0.5 rounded hover:opacity-100 opacity-70"
            title="First Page"
          >
            <ChevronsLeft size={12} strokeWidth={1.5} />
          </button>
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="p-0.5 rounded hover:opacity-100 opacity-70"
            title="Previous Page"
          >
            <ChevronRight size={12} strokeWidth={1.5} className="rotate-180" />
          </button>
          <span className="font-mono tabular-nums" style={{ color: tokens.textPrimary }}>
            Page {page} of 42
          </span>
          <button
            onClick={() => setPage((p) => Math.min(42, p + 1))}
            className="p-0.5 rounded hover:opacity-100 opacity-70"
            title="Next Page"
          >
            <ChevronRight size={12} strokeWidth={1.5} />
          </button>
          <button
            onClick={() => setPage(42)}
            className="p-0.5 rounded hover:opacity-100 opacity-70"
            title="Last Page"
          >
            <ChevronsRight size={12} strokeWidth={1.5} />
          </button>
          <span className="mx-1 opacity-40">|</span>
          <span>Items per page:</span>
          <select
            value={perPage}
            onChange={(e) => setPerPage(Number(e.target.value))}
            className="bg-transparent font-mono outline-none cursor-pointer"
            style={{ color: tokens.textPrimary }}
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </div>
        <div className="flex items-center gap-2 font-mono tabular-nums">
          <span>Showing 1-{filtered.length} of 1,048</span>
          <button
            onClick={() => onToast?.('Grid store refreshed')}
            className="p-0.5 rounded hover:opacity-100 opacity-75"
            title="Refresh Store"
          >
            <RefreshCw size={11} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
