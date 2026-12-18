import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  createContext,
  useContext
} from 'react';
import {
  PlusCircle,
  Download,
  Upload,
  RefreshCw,
  Settings,
  HelpCircle,
  Search,
  User,
  Minus,
  Square,
  X,
  ChevronRight,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  Folder,
  Server,
  Database,
  Shield,
  Clock,
  Filter,
  Edit3,
  Trash2,
  Lock,
  Share2,
  ExternalLink,
  Columns,
  Rows,
  Plus,
  Check,
  Sun,
  Moon,
  Layers,
  Activity,
  Cpu,
  HardDrive,
  Wifi,
  CheckCircle2,
  UploadCloud,
  Sparkles,
  Sliders,
  Eye,
  ChevronsUpDown,
  Type
} from 'lucide-react';

/* ============================================================================
 * 1. DESIGN TOKENS & THEME ENGINE (LIGHT / DARK + DYNAMIC ACCENT + FONT SCALE)
 * ============================================================================ */

function hexToRgba(hex, alpha) {
  const clean = (hex || '#3B82F6').replace('#', '');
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

function buildTokens(mode, accent) {
  const isDark = mode === 'dark';
  return {
    isDark,
    accent,
    accentSoft: hexToRgba(accent, isDark ? 0.18 : 0.1),
    accentGlow: hexToRgba(accent, isDark ? 0.38 : 0.24),
    accentBorder: hexToRgba(accent, isDark ? 0.45 : 0.32),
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
      ? `0 16px 40px rgba(0, 0, 0, 0.62), 0 0 0 1px ${hexToRgba(accent, 0.32)}, 0 0 18px ${hexToRgba(accent, 0.14)}`
      : `0 16px 36px rgba(15, 23, 42, 0.16), 0 0 0 1px ${hexToRgba(accent, 0.24)}, 0 0 14px ${hexToRgba(accent, 0.09)}`,
    panelShadow: isDark
      ? '0 3px 12px rgba(0, 0, 0, 0.28)'
      : '0 2px 8px rgba(15, 23, 42, 0.04)',
    scrollTrack: isDark ? '#0D1526' : '#F1F5F9',
    scrollThumb: isDark ? '#2B3E5E' : '#CBD5E1',
    scrollThumbHover: isDark ? '#3B5580' : '#94A3B8'
  };
}

const ThemeContext = createContext(null);
const SlotSizeContext = createContext({ width: 600, height: 400, isNarrow: false, isCompact: false });
const WindowManagerContext = createContext(null);

function useNexusTheme() {
  return useContext(ThemeContext);
}

function useSlotSize() {
  return useContext(SlotSizeContext);
}

function useWindowManager() {
  return useContext(WindowManagerContext);
}

/* ============================================================================
 * 2. CORE EXTJS-STYLE FRAMEWORK PRIMITIVES
 *    - NexusSlot (ResizeObserver parent-aware adaptive container)
 *    - NexusSplitter (draggable H/V region resizer)
 *    - NexusPanel (docked header, tools, collapsible, popout/split)
 *    - NexusWindow (floating draggable + resizable window)
 * ============================================================================ */

export function NexusSlot({ children, className = '', style = {}, label }) {
  const ref = useRef(null);
  const { tokens, showSlotBounds } = useNexusTheme();
  const [size, setSize] = useState({ width: 600, height: 400 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      setSize({
        width: Math.round(rect.width),
        height: Math.round(rect.height)
      });
    };
    update();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const ctxValue = useMemo(
    () => ({
      width: size.width,
      height: size.height,
      isNarrow: size.width < 430,
      isCompact: size.height < 240
    }),
    [size.width, size.height]
  );

  return (
    <SlotSizeContext.Provider value={ctxValue}>
      <div
        ref={ref}
        className={`relative min-w-0 min-h-0 flex flex-col overflow-hidden ${className}`}
        style={{
          ...style,
          outline: showSlotBounds ? `1px dashed ${tokens.accent}` : undefined,
          outlineOffset: showSlotBounds ? '-1px' : undefined
        }}
      >
        {showSlotBounds && (
          <div
            className="pointer-events-none absolute top-1 right-1 z-40 px-1.5 py-0.5 rounded font-mono text-[9px] tabular-nums"
            style={{
              backgroundColor: tokens.accent,
              color: '#FFFFFF',
              boxShadow: `0 0 10px ${tokens.accentGlow}`
            }}
          >
            {label ? `${label} · ` : ''}
            {size.width}×{size.height}
          </div>
        )}
        {children}
      </div>
    </SlotSizeContext.Provider>
  );
}

export function NexusSplitter({ orientation = 'vertical', onDrag }) {
  const { tokens } = useNexusTheme();
  const [dragging, setDragging] = useState(false);

  const handleMouseDown = (e) => {
    e.preventDefault();
    setDragging(true);
    let lastX = e.clientX;
    let lastY = e.clientY;

    const handleMove = (ev) => {
      const dx = ev.clientX - lastX;
      const dy = ev.clientY - lastY;
      lastX = ev.clientX;
      lastY = ev.clientY;
      onDrag(orientation === 'vertical' ? dx : dy);
    };

    const handleUp = () => {
      setDragging(false);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
  };

  const isVert = orientation === 'vertical';
  return (
    <div
      onMouseDown={handleMouseDown}
      title={isVert ? 'Drag to resize horizontally' : 'Drag to resize vertically'}
      className={`shrink-0 flex items-center justify-center transition-colors select-none ${
        isVert ? 'w-1.5 cursor-col-resize' : 'h-1.5 cursor-row-resize'
      }`}
      style={{
        backgroundColor: dragging ? tokens.accentSoft : 'transparent'
      }}
    >
      <div
        className={`rounded-full transition-all ${isVert ? 'w-[1.5px] h-6' : 'h-[1.5px] w-6'}`}
        style={{
          backgroundColor: dragging ? tokens.accent : tokens.border,
          boxShadow: dragging ? `0 0 6px ${tokens.accentGlow}` : 'none'
        }}
      />
    </div>
  );
}

export function NexusPanel({
  title,
  icon: Icon,
  tools,
  children,
  className = '',
  bodyClassName = '',
  noPadding = false,
  onPopout,
  onSplitH,
  onSplitV
}) {
  const { tokens } = useNexusTheme();
  return (
    <div
      className={`flex flex-col flex-1 min-w-0 min-h-0 rounded-lg border overflow-hidden ${className}`}
      style={{
        backgroundColor: tokens.panelBg,
        borderColor: tokens.border,
        boxShadow: tokens.panelShadow
      }}
    >
      {title !== undefined && (
        <div
          className="shrink-0 flex items-center justify-between px-2.5 py-1 border-b select-none"
          style={{
            minHeight: 'calc(28px * var(--nexus-scale, 1.05))',
            backgroundColor: tokens.panelHeaderBg,
            borderColor: tokens.borderSubtle
          }}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            {Icon && <Icon size={12} strokeWidth={1.5} style={{ color: tokens.accent }} />}
            <span
              className="text-[10.5px] font-bold tracking-wider uppercase truncate"
              style={{ color: tokens.textPrimary }}
            >
              {title}
            </span>
          </div>
          <div className="flex items-center gap-0.5 shrink-0">
            {tools}
            {onSplitH && (
              <button
                onClick={onSplitH}
                title="Nest Horizontal Split (HBox)"
                className="p-1 rounded transition-colors hover:opacity-100 opacity-70"
                style={{ color: tokens.textSecondary }}
              >
                <Columns size={11} strokeWidth={1.5} />
              </button>
            )}
            {onSplitV && (
              <button
                onClick={onSplitV}
                title="Nest Vertical Split (VBox)"
                className="p-1 rounded transition-colors hover:opacity-100 opacity-70"
                style={{ color: tokens.textSecondary }}
              >
                <Rows size={11} strokeWidth={1.5} />
              </button>
            )}
            {onPopout && (
              <button
                onClick={onPopout}
                title="Popout to Floating NexusWindow"
                className="p-1 rounded transition-colors hover:opacity-100 opacity-70"
                style={{ color: tokens.textSecondary }}
              >
                <ExternalLink size={11} strokeWidth={1.5} />
              </button>
            )}
          </div>
        </div>
      )}
      <div
        className={`flex-1 min-w-0 min-h-0 flex flex-col overflow-auto nexus-scroll ${
          noPadding ? '' : 'p-2.5'
        } ${bodyClassName}`}
      >
        {children}
      </div>
    </div>
  );
}

export function NexusWindow({
  id,
  title,
  initialX = 160,
  initialY = 96,
  initialWidth = 370,
  initialHeight = 250,
  zIndex = 30,
  onFocus,
  onClose,
  children
}) {
  const { tokens } = useNexusTheme();
  const [pos, setPos] = useState({ x: initialX, y: initialY });
  const [dim, setDim] = useState({ w: initialWidth, h: initialHeight });
  const [maximized, setMaximized] = useState(false);

  const handleHeaderMouseDown = (e) => {
    if (maximized || e.target.closest('button')) return;
    e.preventDefault();
    onFocus?.(id);
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = pos.x;
    const origY = pos.y;

    const onMove = (ev) => {
      setPos({
        x: Math.max(8, origX + (ev.clientX - startX)),
        y: Math.max(8, origY + (ev.clientY - startY))
      });
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const handleResizeMouseDown = (e) => {
    if (maximized) return;
    e.preventDefault();
    e.stopPropagation();
    onFocus?.(id);
    const startX = e.clientX;
    const startY = e.clientY;
    const origW = dim.w;
    const origH = dim.h;

    const onMove = (ev) => {
      setDim({
        w: Math.max(290, origW + (ev.clientX - startX)),
        h: Math.max(190, origH + (ev.clientY - startY))
      });
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const windowStyle = maximized
    ? {
        position: 'fixed',
        top: 68,
        left: 16,
        right: 16,
        bottom: 34,
        zIndex
      }
    : {
        position: 'fixed',
        left: pos.x,
        top: pos.y,
        width: dim.w,
        height: dim.h,
        zIndex
      };

  return (
    <div
      onMouseDown={() => onFocus?.(id)}
      className="flex flex-col rounded-lg border overflow-hidden backdrop-blur-md"
      style={{
        ...windowStyle,
        backgroundColor: tokens.isDark ? 'rgba(20, 31, 51, 0.96)' : 'rgba(255, 255, 255, 0.97)',
        borderColor: tokens.accentBorder,
        boxShadow: tokens.windowShadow
      }}
    >
      {/* Window Title Bar */}
      <div
        onMouseDown={handleHeaderMouseDown}
        className="shrink-0 flex items-center justify-between px-3 py-1 border-b select-none cursor-move"
        style={{
          minHeight: 'calc(32px * var(--nexus-scale, 1.05))',
          backgroundColor: tokens.panelHeaderBg,
          borderColor: tokens.borderSubtle
        }}
      >
        <span
          className="text-[10.5px] font-bold tracking-wider uppercase truncate"
          style={{ color: tokens.textPrimary }}
        >
          {title}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => setMaximized((v) => !v)}
            title={maximized ? 'Restore' : 'Maximize'}
            className="p-1 rounded transition-colors hover:opacity-100 opacity-75"
            style={{ color: tokens.textSecondary }}
          >
            <ExternalLink size={11} strokeWidth={1.5} />
          </button>
          <button
            onClick={() => onClose?.(id)}
            title="Close Window"
            className="p-1 rounded transition-colors hover:opacity-100 opacity-75"
            style={{ color: tokens.textSecondary }}
          >
            <X size={12} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Window Adaptive Content Slot */}
      <NexusSlot label="Window" className="flex-1">
        {children}
      </NexusSlot>

      {/* Bottom-Right Resize Grip */}
      {!maximized && (
        <div
          onMouseDown={handleResizeMouseDown}
          title="Drag to resize window"
          className="absolute bottom-0 right-0 w-3.5 h-3.5 cursor-nwse-resize flex items-end justify-end p-0.5 opacity-60 hover:opacity-100"
        >
          <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
            <path d="M7 1L1 7M7 4L4 7" stroke={tokens.accent} strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 3. APPLICATION WIDGETS (ANY-IN-ANY COMPOSABLE COMPONENTS)
 * ============================================================================ */

const INITIAL_GRID_ROWS = [
  { id: 1001, node: 'Master Node 01', status: 'Active', throughput: '482.4 MB/s', load: 38, priority: 'High' },
  { id: 1002, node: 'Master Node 02', status: 'Warning', throughput: '312.1 MB/s', load: 64, priority: 'Normal' },
  { id: 1003, node: 'Cluster Node 01', status: 'Error', throughput: '482.4 MB/s', load: 12, priority: 'Low' },
  { id: 1004, node: 'Cluster Node 02', status: 'Idle', throughput: '482.4 MB/s', load: 38, priority: 'Normal' },
  { id: 1005, node: 'Replica Node 01', status: 'Active', throughput: '510.8 MB/s', load: 42, priority: 'High' },
  { id: 1006, node: 'Replica Node 02', status: 'Active', throughput: '398.0 MB/s', load: 29, priority: 'Normal' },
  { id: 1007, node: 'Edge Gateway 01', status: 'Warning', throughput: '274.6 MB/s', load: 71, priority: 'Low' },
  { id: 1008, node: 'Edge Gateway 02', status: 'Active', throughput: '445.2 MB/s', load: 33, priority: 'Normal' },
  { id: 1009, node: 'Storage Pool A', status: 'Active', throughput: '612.9 MB/s', load: 54, priority: 'High' },
  { id: 1010, node: 'Storage Pool B', status: 'Idle', throughput: '190.4 MB/s', load: 18, priority: 'Low' }
];

const STATUS_STYLE = {
  Active: { color: '#10B981', bgDark: 'rgba(16, 185, 129, 0.16)', bgLight: 'rgba(16, 185, 129, 0.12)' },
  Warning: { color: '#FF8A00', bgDark: 'rgba(255, 138, 0, 0.16)', bgLight: 'rgba(255, 138, 0, 0.12)' },
  Error: { color: '#FF4D6D', bgDark: 'rgba(255, 77, 109, 0.16)', bgLight: 'rgba(255, 77, 109, 0.12)' },
  Idle: { color: '#94A3B8', bgDark: 'rgba(148, 163, 184, 0.16)', bgLight: 'rgba(148, 163, 184, 0.15)' }
};

/** SystemOverrideWidget: Floating modal / dockable panel matching "SYSTEM OVERRIDE CONFIGURATION" */
export function SystemOverrideWidget({ initialNodeName = 'cluster-node-01', onApply, onCancel }) {
  const { tokens } = useNexusTheme();
  const [subTab, setSubTab] = useState('parameters');
  const [nodeName, setNodeName] = useState(initialNodeName);
  const [routingEnabled, setRoutingEnabled] = useState(true);
  const [threshold, setThreshold] = useState(84);
  const [aclMode, setAclMode] = useState('Zero-Trust RBAC');

  return (
    <div className="flex flex-col flex-1 min-h-0 p-2.5 gap-2.5 overflow-auto nexus-scroll">
      {/* Sub-Tabs */}
      <div className="flex items-center gap-1 border-b" style={{ borderColor: tokens.borderSubtle }}>
        {[
          { key: 'parameters', label: 'Parameters' },
          { key: 'access', label: 'Access' }
        ].map((t) => {
          const active = subTab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setSubTab(t.key)}
              className="px-2.5 py-1 text-[11px] font-medium rounded-t border-t border-x -mb-px transition-colors"
              style={{
                backgroundColor: active ? tokens.panelBg : 'transparent',
                borderColor: active ? tokens.borderSubtle : 'transparent',
                color: active ? tokens.textPrimary : tokens.textSecondary
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {subTab === 'parameters' ? (
        <div className="flex flex-col gap-3 flex-1">
          {/* Node Name Input */}
          <div className="flex items-center gap-2">
            <label
              className="text-[11px] font-medium shrink-0"
              style={{
                minWidth: 'calc(72px * var(--nexus-scale, 1.05))',
                color: tokens.textSecondary
              }}
            >
              Node Name:
            </label>
            <div
              className="flex-1 flex items-center px-2 py-1 rounded border"
              style={{
                backgroundColor: tokens.inputBg,
                borderColor: tokens.border
              }}
            >
              <input
                type="text"
                value={nodeName}
                onChange={(e) => setNodeName(e.target.value)}
                className="flex-1 bg-transparent outline-none text-[11px] font-mono min-w-0"
                style={{ color: tokens.textPrimary }}
              />
              {nodeName && (
                <button
                  onClick={() => setNodeName('')}
                  className="opacity-60 hover:opacity-100 ml-1"
                  style={{ color: tokens.textMuted }}
                >
                  <X size={11} strokeWidth={1.5} />
                </button>
              )}
            </div>
          </div>

          {/* Glowing Toggle Switch */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setRoutingEnabled((v) => !v)}
              className="relative w-8 h-4 rounded-full transition-all shrink-0"
              style={{
                backgroundColor: routingEnabled ? tokens.accent : tokens.border,
                boxShadow: routingEnabled ? `0 0 8px ${tokens.accentGlow}` : 'none'
              }}
            >
              <span
                className={`absolute top-[2px] left-[2px] w-3 h-3 rounded-full bg-white shadow-sm transition-transform ${
                  routingEnabled ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
            <span className="text-[11.5px] font-medium" style={{ color: tokens.textPrimary }}>
              Enable Routing
            </span>
          </div>

          {/* Threshold Slider */}
          <div className="flex items-center gap-2">
            <input
              type="range"
              min="0"
              max="100"
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="flex-1 h-1 rounded-lg cursor-pointer"
              style={{ accentColor: tokens.accent }}
            />
            <span
              className="px-2 py-0.5 rounded border font-mono text-[10.5px] tabular-nums shrink-0"
              style={{
                backgroundColor: tokens.inputBg,
                borderColor: tokens.border,
                color: tokens.textPrimary
              }}
            >
              {threshold}%
            </span>
            <span className="text-[10.5px] shrink-0" style={{ color: tokens.textSecondary }}>
              Threshold
            </span>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5 flex-1">
          <div className="flex items-center justify-between text-[11px]">
            <span style={{ color: tokens.textSecondary }}>Access Policy</span>
            <select
              value={aclMode}
              onChange={(e) => setAclMode(e.target.value)}
              className="px-2 py-1 rounded border text-[11px] outline-none"
              style={{
                backgroundColor: tokens.inputBg,
                borderColor: tokens.border,
                color: tokens.textPrimary
              }}
            >
              <option>Zero-Trust RBAC</option>
              <option>Cluster Admin Only</option>
              <option>Federated mTLS</option>
            </select>
          </div>
          <div
            className="p-2 rounded border text-[10.5px]"
            style={{
              backgroundColor: tokens.surfaceSubtle,
              borderColor: tokens.borderSubtle,
              color: tokens.textSecondary
            }}
          >
            Override tokens rotate every 15m and are signed via hardware enclave keys.
          </div>
        </div>
      )}

      {/* Action Footer */}
      <div
        className="flex items-center justify-end gap-2 pt-2 border-t shrink-0"
        style={{ borderColor: tokens.borderSubtle }}
      >
        <button
          onClick={() => onApply?.({ nodeName, routingEnabled, threshold })}
          className="px-3 py-1 rounded text-[11px] font-medium text-white transition-all hover:brightness-110"
          style={{
            backgroundColor: tokens.accent,
            boxShadow: `0 0 12px ${tokens.accentGlow}`
          }}
        >
          Apply Changes
        </button>
        <button
          onClick={() => onCancel?.()}
          className="px-3 py-1 rounded border text-[11px] font-medium transition-colors"
          style={{
            backgroundColor: tokens.surfaceSubtle,
            borderColor: tokens.border,
            color: tokens.textPrimary
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

/** DataGridWidget: Ext.grid.Panel with selection, search, status filter, actions & pagination */
export function DataGridWidget({ rows, setRows, onEditNode, onToast }) {
  const { tokens } = useNexusTheme();
  const { isNarrow } = useSlotSize();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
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

  const toggleRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const cycleFilter = () => {
    const order = ['All', 'Active', 'Warning', 'Error', 'Idle'];
    setStatusFilter(order[(order.indexOf(statusFilter) + 1) % order.length]);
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

/** TelemetryAnalyticsWidget: Glowing Bezier splines + translucent area fills + vibrant bars + glowing donut rings */
export function TelemetryAnalyticsWidget() {
  const { tokens, fontScale } = useNexusTheme();
  const { isNarrow } = useSlotSize();
  const [hoverIdx, setHoverIdx] = useState(null);
  const svgFontAxis = Math.min(10.5, 8.5 * fontScale);
  const svgFontBar = Math.min(10, 8 * fontScale);

  const xLabels = [0, 100, 200, 300, 400, 500, 600];
  const series = [
    {
      name: 'Throughput',
      color: '#10B981',
      pts: [55, 195, 155, 175, 290, 245, 365]
    },
    {
      name: 'Network',
      color: '#3B82F6',
      pts: [195, 130, 85, 225, 145, 255, 175]
    },
    {
      name: 'Latency',
      color: '#FF5A5F',
      pts: [38, 122, 215, 135, 172, 145, 215]
    }
  ];

  const toSvgX = (i) => 36 + i * 54;
  const toSvgY = (val) => 116 - (val / 400) * 100;

  const buildSmoothPath = (pts) => {
    const coords = pts.map((v, i) => [toSvgX(i), toSvgY(v)]);
    let d = `M ${coords[0][0]} ${coords[0][1]}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const [x0, y0] = coords[i];
      const [x1, y1] = coords[i + 1];
      const cx = (x0 + x1) / 2;
      d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
    }
    return d;
  };

  const buildAreaPath = (pts) => {
    const line = buildSmoothPath(pts);
    const lastX = toSvgX(pts.length - 1);
    const firstX = toSvgX(0);
    return `${line} L ${lastX} 116 L ${firstX} 116 Z`;
  };

  const bars = [
    { group: 'Cluster 1', vals: [13, 21, 9] },
    { group: 'Cluster 2', vals: [18, 15, 25] },
    { group: 'Cluster 3', vals: [16, 12, 23] }
  ];

  const gauges = [
    { label: 'CPU', value: 78, color: '#3B82F6' },
    { label: 'MEM', value: 92, color: '#FF8A00' },
    { label: 'NET', value: 41, color: '#10B981' }
  ];

  return (
    <div className="flex flex-col flex-1 min-h-0 gap-2 overflow-auto nexus-scroll">
      {/* Multi-Series Spline Chart with Precision Hairline Grid & Delicate Luminous Glow */}
      <div className="relative w-full min-h-[125px] flex-1">
        <svg viewBox="0 0 380 136" className="w-full h-full overflow-visible">
          <defs>
            {series.map((s) => (
              <linearGradient key={s.name} id={`grad-${s.name}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity={tokens.isDark ? 0.22 : 0.14} />
                <stop offset="100%" stopColor={s.color} stopOpacity="0.0" />
              </linearGradient>
            ))}
            <filter id="nexus-line-glow" x="-12%" y="-12%" width="124%" height="124%">
              <feGaussianBlur stdDeviation="1.4" result="blur" />
              <feComponentTransfer in="blur" result="softBlur">
                <feFuncA type="linear" slope="0.65" />
              </feComponentTransfer>
              <feMerge>
                <feMergeNode in="softBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle Vertical Precision Guide Lines */}
          {xLabels.map((lbl, i) => (
            <line
              key={`vx-${lbl}`}
              x1={toSvgX(i)}
              y1="16"
              x2={toSvgX(i)}
              y2="116"
              stroke={tokens.gridLine}
              strokeWidth="0.5"
              strokeDasharray={i === 0 ? undefined : '2 3'}
              shapeRendering="crispEdges"
            />
          ))}

          {/* Horizontal Hairline Grid Lines & Y-Axis Labels */}
          {[0, 100, 200, 300, 400].map((yVal) => {
            const y = toSvgY(yVal);
            return (
              <g key={yVal}>
                <line
                  x1="34"
                  y1={y}
                  x2="366"
                  y2={y}
                  stroke={tokens.gridLine}
                  strokeWidth={yVal === 0 ? '0.8' : '0.55'}
                  shapeRendering="crispEdges"
                />
                <text
                  x="28"
                  y={y + 2.8}
                  textAnchor="end"
                  fontSize={svgFontAxis}
                  fontFamily="Roboto Mono, monospace"
                  fill={tokens.textMuted}
                >
                  {yVal}
                </text>
              </g>
            );
          })}

          {xLabels.map((lbl, i) => (
            <g key={lbl}>
              <line
                x1={toSvgX(i)}
                y1="116"
                x2={toSvgX(i)}
                y2="119"
                stroke={tokens.gridLine}
                strokeWidth="0.7"
                shapeRendering="crispEdges"
              />
              <text
                x={toSvgX(i)}
                y="130"
                textAnchor="middle"
                fontSize={svgFontAxis}
                fontFamily="Roboto Mono, monospace"
                fill={tokens.textMuted}
              >
                {lbl}
              </text>
            </g>
          ))}

          {/* Delicate Area Fills, Razor-Sharp Splines & Precision Data Nodes */}
          {series.map((s) => (
            <g key={s.name}>
              <path d={buildAreaPath(s.pts)} fill={`url(#grad-${s.name})`} />
              <path
                d={buildSmoothPath(s.pts)}
                fill="none"
                stroke={s.color}
                strokeWidth="1.45"
                strokeLinecap="round"
                strokeLinejoin="round"
                shapeRendering="geometricPrecision"
                filter="url(#nexus-line-glow)"
              />
              {s.pts.map((val, idx) => (
                <circle
                  key={`${s.name}-${idx}`}
                  cx={toSvgX(idx)}
                  cy={toSvgY(val)}
                  r={hoverIdx === idx ? '2.8' : '1.75'}
                  fill={tokens.panelBg}
                  stroke={s.color}
                  strokeWidth={hoverIdx === idx ? '1.4' : '1.15'}
                  style={{
                    transition: 'r 120ms ease',
                    filter: hoverIdx === idx ? `drop-shadow(0 0 3.5px ${s.color})` : 'none'
                  }}
                />
              ))}
            </g>
          ))}

          {/* Precision Hover Vertical Crosshair */}
          {hoverIdx !== null && (
            <line
              x1={toSvgX(hoverIdx)}
              y1="14"
              x2={toSvgX(hoverIdx)}
              y2="116"
              stroke={tokens.accent}
              strokeOpacity="0.75"
              strokeDasharray="2 2"
              strokeWidth="0.75"
              shapeRendering="crispEdges"
            />
          )}

          {/* Invisible Interactive Hover Columns */}
          {xLabels.map((lbl, i) => (
            <rect
              key={lbl}
              x={toSvgX(i) - 24}
              y="10"
              width="48"
              height="110"
              fill="transparent"
              className="cursor-crosshair"
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
            />
          ))}
        </svg>

        {/* Clean Arrowless Hover Readout Pill */}
        {hoverIdx !== null && (
          <div
            className="pointer-events-none absolute top-1 right-2 px-2 py-0.5 rounded-md border text-[9.5px] font-mono tabular-nums flex items-center gap-2"
            style={{
              backgroundColor: tokens.isDark ? 'rgba(13, 21, 38, 0.94)' : 'rgba(255, 255, 255, 0.96)',
              borderColor: tokens.border,
              boxShadow: '0 4px 12px rgba(0,0,0,0.18)'
            }}
          >
            <span style={{ color: tokens.textMuted }}>t={xLabels[hoverIdx]}s</span>
            {series.map((s) => (
              <span key={s.name} className="inline-flex items-center gap-1" style={{ color: s.color }}>
                <span className="w-1 h-1 rounded-full" style={{ backgroundColor: s.color }} />
                {s.pts[hoverIdx]}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Row: Precision Grouped Bar Chart + 3 Delicate Donut Gauges */}
      <div className={`flex ${isNarrow ? 'flex-col' : 'flex-row'} items-center gap-2.5 shrink-0`}>
        {/* Grouped Bar Chart */}
        <div className={`${isNarrow ? 'w-full' : 'w-[44%]'} h-[86px] shrink-0`}>
          <svg viewBox="0 0 175 88" className="w-full h-full overflow-visible">
            <defs>
              {[
                { id: 'bar-blue', top: '#60A5FA', bot: '#3B82F6' },
                { id: 'bar-orange', top: '#FFA733', bot: '#FF8A00' },
                { id: 'bar-green', top: '#34D399', bot: '#10B981' }
              ].map((g) => (
                <linearGradient key={g.id} id={g.id} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={g.top} />
                  <stop offset="100%" stopColor={g.bot} stopOpacity="0.82" />
                </linearGradient>
              ))}
            </defs>
            {[0, 10, 20, 30].map((v) => {
              const y = 72 - (v / 30) * 60;
              return (
                <g key={v}>
                  <line
                    x1="26"
                    y1={y}
                    x2="170"
                    y2={y}
                    stroke={tokens.gridLine}
                    strokeWidth={v === 0 ? '0.75' : '0.5'}
                    shapeRendering="crispEdges"
                  />
                  <text
                    x="21"
                    y={y + 2.8}
                    textAnchor="end"
                    fontSize={svgFontBar}
                    fontFamily="Roboto Mono, monospace"
                    fill={tokens.textMuted}
                  >
                    {v === 0 ? '0' : `${v}k`}
                  </text>
                </g>
              );
            })}
            {bars.map((b, gi) => {
              const baseX = 35 + gi * 46;
              const gradIds = ['url(#bar-blue)', 'url(#bar-orange)', 'url(#bar-green)'];
              const colors = ['#3B82F6', '#FF8A00', '#10B981'];
              return (
                <g key={b.group}>
                  {b.vals.map((val, bi) => {
                    const h = (val / 30) * 60;
                    return (
                      <rect
                        key={bi}
                        x={baseX + bi * 9}
                        y={72 - h}
                        width="6"
                        height={h}
                        rx="0.9"
                        fill={gradIds[bi]}
                        style={{
                          filter: `drop-shadow(0 0 2px ${hexToRgba(colors[bi], 0.32)})`
                        }}
                      />
                    );
                  })}
                  <text x={baseX + 12} y="83" textAnchor="middle" fontSize={svgFontBar} fill={tokens.textMuted}>
                    {b.group}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* 3 Precision Circular Donut Gauges (CPU, MEM, NET) */}
        <div className="flex-1 flex items-center justify-around gap-1.5 w-full">
          {gauges.map((g) => {
            const r = 24.5;
            const circ = 2 * Math.PI * r;
            const offset = circ - (g.value / 100) * circ;
            const gaugePx = Math.round(60 * Math.min(1.18, Math.max(0.92, fontScale)));
            return (
              <div
                key={g.label}
                className="relative flex items-center justify-center shrink-0"
                style={{ width: gaugePx, height: gaugePx }}
              >
                <svg viewBox="0 0 60 60" className="w-full h-full -rotate-90 overflow-visible">
                  {/* Delicate Inner Calibration Hairline Ring */}
                  <circle
                    cx="30"
                    cy="30"
                    r="19.5"
                    fill="none"
                    stroke={tokens.gridLine}
                    strokeWidth="0.55"
                    strokeDasharray="1.5 2.5"
                  />
                  {/* Track Ring */}
                  <circle
                    cx="30"
                    cy="30"
                    r={r}
                    fill="none"
                    stroke={tokens.surfaceSubtle}
                    strokeWidth="3.2"
                  />
                  {/* Luminous Progress Arc */}
                  <circle
                    cx="30"
                    cy="30"
                    r={r}
                    fill="none"
                    stroke={g.color}
                    strokeWidth="3.4"
                    strokeDasharray={circ}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    shapeRendering="geometricPrecision"
                    style={{
                      filter: `drop-shadow(0 0 2.5px ${hexToRgba(g.color, 0.55)})`
                    }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center leading-tight">
                  <span
                    className="text-[10.5px] font-bold font-mono tabular-nums"
                    style={{ color: tokens.textPrimary }}
                  >
                    {g.value}%
                  </span>
                  <span className="text-[8px] font-medium tracking-wider" style={{ color: tokens.textMuted }}>
                    {g.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** UIControlsWidget: Breadcrumb, Stepper, Framework Tags with Speech-Bubble Tooltip, Color Picker, Upload, Avatars & Working Dual Range Slider */
export function UIControlsWidget({ onToast }) {
  const { tokens, accentColor, setAccentColor } = useNexusTheme();
  const { isNarrow } = useSlotSize();
  const [step, setStep] = useState(2);
  const [selectedFw, setSelectedFw] = useState('React');
  const [hoveredFw, setHoveredFw] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [uploadedName, setUploadedName] = useState('');
  const [rangeMin, setRangeMin] = useState(20);
  const [rangeMax, setRangeMax] = useState(80);
  const [activeThumb, setActiveThumb] = useState(null);
  const sliderTrackRef = useRef(null);
  const fileInputRef = useRef(null);

  const frameworks = [
    { name: 'React', ver: 'v18.3', state: 'Active' },
    { name: 'Vue', ver: 'v3.5', state: 'Ready' },
    { name: 'Angular', ver: 'v19.0', state: 'Ready' },
    { name: 'Svelte', ver: 'v5.1', state: 'Beta' },
    { name: 'Next.js', ver: 'v15.2', state: 'Active' }
  ];

  const activeTipFw = frameworks.find((f) => f.name === hoveredFw);

  const showFwTooltip = (fwName, el) => {
    const rect = el.getBoundingClientRect();
    setTooltipPos({
      x: rect.left + rect.width / 2,
      y: rect.top - 10
    });
    setHoveredFw(fwName);
  };

  /* Dual-thumb pointer-driven Range Slider handlers */
  const startSliderDrag = (thumb, e) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveThumb(thumb);

    const applyClientX = (clientX) => {
      const rect = sliderTrackRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0) return;
      const pct = Math.round(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)));
      if (thumb === 'min') {
        setRangeMin((prev) => {
          const next = Math.min(pct, rangeMax - 5);
          return next === prev ? prev : next;
        });
      } else {
        setRangeMax((prev) => {
          const next = Math.max(pct, rangeMin + 5);
          return next === prev ? prev : next;
        });
      }
    };

    applyClientX(e.clientX);

    const handleMove = (ev) => applyClientX(ev.clientX);
    const handleUp = () => {
      setActiveThumb(null);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  const handleTrackPointerDown = (e) => {
    const rect = sliderTrackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = Math.round(Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100)));
    const distMin = Math.abs(pct - rangeMin);
    const distMax = Math.abs(pct - rangeMax);
    const closer = distMin <= distMax ? 'min' : 'max';
    startSliderDrag(closer, e);
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 gap-2.5 overflow-auto nexus-scroll">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-[10.5px]" style={{ color: tokens.textSecondary }}>
        <span>Home</span>
        <ChevronRight size={10} strokeWidth={1.5} style={{ color: tokens.textMuted }} />
        <span>UI Design</span>
        <ChevronRight size={10} strokeWidth={1.5} style={{ color: tokens.textMuted }} />
        <span className="font-medium" style={{ color: tokens.textPrimary }}>
          Framework Elements
        </span>
      </div>

      {/* Stepper */}
      <div className="flex flex-col gap-1">
        <span className="text-[10.5px] font-bold" style={{ color: tokens.textPrimary }}>
          Stepper
        </span>
        <div className="flex items-center gap-1.5 flex-wrap">
          {['Select', 'Configure', 'Preview', 'Build'].map((lbl, idx) => {
            const num = idx + 1;
            const done = num < step;
            const current = num === step;
            return (
              <React.Fragment key={lbl}>
                <button
                  onClick={() => setStep(num)}
                  className="flex items-center gap-1.5 text-[10.5px] transition-opacity hover:opacity-100"
                  style={{
                    color: current || done ? tokens.textPrimary : tokens.textMuted
                  }}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8.5px] font-mono shrink-0"
                    style={{
                      backgroundColor: done || current ? tokens.accent : tokens.surfaceSubtle,
                      color: done || current ? '#FFFFFF' : tokens.textSecondary,
                      boxShadow: done || current ? `0 0 6px ${tokens.accentGlow}` : 'none'
                    }}
                  >
                    {done ? <Check size={8} strokeWidth={2} /> : num}
                  </span>
                  <span className="whitespace-nowrap">
                    {num}. {lbl}
                  </span>
                </button>
                {idx < 3 && (
                  <span
                    className="flex-1 min-w-[10px] h-[0.75px] opacity-75"
                    style={{ backgroundColor: tokens.border }}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Framework Components + Color Picker */}
      <div className={`flex ${isNarrow ? 'flex-col' : 'flex-row'} items-start justify-between gap-2.5`}>
        <div className="flex flex-col gap-1 flex-1 min-w-0">
          <span className="text-[10.5px] font-bold" style={{ color: tokens.textPrimary }}>
            Framework Components
          </span>
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-md border"
            style={{
              backgroundColor: tokens.inputBg,
              borderColor: tokens.border
            }}
          >
            {frameworks.map((fw) => {
              const active = selectedFw === fw.name;
              return (
                <button
                  key={fw.name}
                  onClick={() => {
                    setSelectedFw(fw.name);
                    onToast?.(`Selected ${fw.name} (${fw.ver}) component adapter`);
                  }}
                  onMouseEnter={(e) => showFwTooltip(fw.name, e.currentTarget)}
                  onMouseLeave={() => setHoveredFw(null)}
                  className="px-2 py-0.5 rounded text-[10.5px] font-medium transition-all"
                  style={{
                    backgroundColor: active ? tokens.accent : 'transparent',
                    color: active ? '#FFFFFF' : tokens.textSecondary,
                    boxShadow: active ? `0 0 10px ${tokens.accentGlow}` : 'none'
                  }}
                >
                  {fw.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Live Color Picker */}
        <div className="flex flex-col gap-1 shrink-0">
          <span className="text-[10.5px] font-bold" style={{ color: tokens.textPrimary }}>
            Color Picker
          </span>
          <div
            className="flex items-center gap-1.5 px-2 py-1 rounded-md border"
            style={{
              backgroundColor: tokens.inputBg,
              borderColor: tokens.border
            }}
          >
            <input
              type="color"
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              className="w-4 h-4 rounded cursor-pointer border-0 bg-transparent p-0"
              title="Pick Primary Theme Accent"
            />
            <span className="font-mono text-[10.5px] uppercase" style={{ color: tokens.textPrimary }}>
              {accentColor}
            </span>
          </div>
        </div>
      </div>

      {/* Speech-Bubble Tooltip with Pointer Caret (Fixed positioned so it never clips) */}
      {activeTipFw && (
        <div
          className="pointer-events-none fixed z-[100] -translate-x-1/2 -translate-y-full px-3 py-2 rounded-lg border"
          style={{
            left: tooltipPos.x,
            top: tooltipPos.y,
            backgroundColor: tokens.isDark ? '#0F1A2E' : '#FFFFFF',
            borderColor: tokens.accentBorder,
            boxShadow: tokens.windowShadow,
            minWidth: 215
          }}
        >
          <div className="text-[11px] font-bold" style={{ color: tokens.textPrimary }}>
            {activeTipFw.name} Component • Framework Tag
          </div>
          <div className="text-[10px] mt-0.5" style={{ color: tokens.textSecondary }}>
            Framework: {activeTipFw.name} {activeTipFw.ver} · State: {activeTipFw.state}
          </div>
          <div className="text-[9.5px] mt-0.5" style={{ color: tokens.textMuted }}>
            Click to view API docs, bindings &amp; props
          </div>
          {/* Speech-bubble bottom pointer arrow */}
          <div
            className="absolute left-1/2 -translate-x-1/2 -bottom-[5px] w-2.5 h-2.5 rotate-45 border-r border-b"
            style={{
              backgroundColor: tokens.isDark ? '#0F1A2E' : '#FFFFFF',
              borderColor: tokens.accentBorder
            }}
          />
        </div>
      )}

      {/* File Upload + Stacked Avatar Group */}
      <div className={`flex ${isNarrow ? 'flex-col' : 'flex-row'} items-stretch gap-2.5`}>
        <div className="flex-1 flex flex-col gap-1 min-w-0">
          <span className="text-[10.5px] font-bold" style={{ color: tokens.textPrimary }}>
            File Upload
          </span>
          <div
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 flex flex-col items-center justify-center px-2.5 py-2 rounded-md border border-dashed cursor-pointer text-center transition-colors"
            style={{
              backgroundColor: tokens.surfaceSubtle,
              borderColor: tokens.border
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setUploadedName(file.name);
                  onToast?.(`Loaded template: ${file.name}`);
                }
              }}
            />
            <div className="flex items-center gap-1.5 text-[10.5px]" style={{ color: tokens.textPrimary }}>
              <UploadCloud size={12} strokeWidth={1.5} style={{ color: tokens.accent }} />
              <span>
                {uploadedName ? (
                  uploadedName
                ) : (
                  <>
                    Drag &amp; drop file or{' '}
                    <span className="underline" style={{ color: tokens.accent }}>
                      Browse
                    </span>
                  </>
                )}
              </span>
            </div>
            <span className="text-[9.5px] mt-0.5" style={{ color: tokens.textMuted }}>
              (React/Vue/Angular templates)
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1 shrink-0">
          <span className="text-[10.5px] font-bold" style={{ color: tokens.textPrimary }}>
            Avatar Group
          </span>
          <div className="flex items-center -space-x-2 pt-0.5">
            {[
              { init: 'AK', bg: '#3B82F6' },
              { init: 'MR', bg: '#10B981' },
              { init: 'JN', bg: '#FF8A00' },
              { init: 'KL', bg: '#EC4899' }
            ].map((av) => (
              <div
                key={av.init}
                className="w-7 h-7 rounded-full flex items-center justify-center text-[9.5px] font-bold text-white border-2"
                style={{ backgroundColor: av.bg, borderColor: tokens.panelBg }}
              >
                {av.init}
              </div>
            ))}
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-[9.5px] font-bold border-2"
              style={{
                backgroundColor: tokens.surfaceSubtle,
                borderColor: tokens.panelBg,
                color: tokens.textPrimary
              }}
            >
              +3
            </div>
          </div>
          <span className="text-[9.5px]" style={{ color: tokens.textMuted }}>
            Stacked users
          </span>
        </div>
      </div>

      {/* Bottom Row: Vibrant Action Buttons + Dual-Thumb Range Slider */}
      <div className="flex flex-wrap items-end justify-between gap-2 pt-0.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => onToast?.('Primary action dispatched')}
            className="px-2.5 py-1 rounded text-[10.5px] font-medium text-white transition-all hover:brightness-110"
            style={{
              backgroundColor: tokens.accent,
              boxShadow: `0 0 8px ${tokens.accentGlow}`
            }}
          >
            Primary
          </button>
          <button
            onClick={() => onToast?.('Success state verified')}
            className="relative px-2.5 py-1 rounded text-[10.5px] font-medium text-white transition-all hover:brightness-110"
            style={{
              backgroundColor: '#10B981',
              boxShadow: '0 0 8px rgba(16, 185, 129, 0.32)'
            }}
          >
            Success
            <span
              className="absolute -top-2 -right-1 px-1 py-px rounded text-[8px] font-bold"
              style={{ backgroundColor: '#FACC15', color: '#0F172A' }}
            >
              New
            </span>
          </button>
          <button
            onClick={() => onToast?.('Warning threshold inspected')}
            className="px-2.5 py-1 rounded text-[10.5px] font-medium text-white transition-all hover:brightness-110"
            style={{
              backgroundColor: '#FF8A00',
              boxShadow: '0 0 8px rgba(255, 138, 0, 0.32)'
            }}
          >
            Warning
          </button>
          <button
            onClick={() => onToast?.('Danger override armed')}
            className="px-2.5 py-1 rounded text-[10.5px] font-medium text-white transition-all hover:brightness-110"
            style={{
              backgroundColor: '#FF4D6D',
              boxShadow: '0 0 8px rgba(255, 77, 109, 0.32)'
            }}
          >
            Danger
          </button>
        </div>

        {/* Dual-Thumb Range Slider */}
        <div className="flex flex-col items-end gap-0.5 w-40 shrink-0">
          <div className="flex items-center justify-between w-full text-[10px]">
            <span className="font-bold" style={{ color: tokens.textPrimary }}>
              Range Slider
            </span>
            <span className="font-mono tabular-nums" style={{ color: tokens.textSecondary }}>
              {rangeMin}% – {rangeMax}%
            </span>
          </div>
          <div
            ref={sliderTrackRef}
            onPointerDown={handleTrackPointerDown}
            className="relative w-full h-5 flex items-center cursor-pointer touch-none select-none"
          >
            <div
              className="w-full h-1 rounded-full"
              style={{ backgroundColor: tokens.surfaceSubtle }}
            />
            <div
              className="absolute h-1 rounded-full pointer-events-none"
              style={{
                left: `${rangeMin}%`,
                width: `${Math.max(0, rangeMax - rangeMin)}%`,
                backgroundColor: tokens.accent,
                boxShadow: `0 0 5px ${tokens.accentGlow}`
              }}
            />
            {/* Min Thumb */}
            <div
              role="slider"
              tabIndex={0}
              aria-label="Minimum range"
              aria-valuemin={0}
              aria-valuemax={rangeMax - 5}
              aria-valuenow={rangeMin}
              onPointerDown={(e) => startSliderDrag('min', e)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') setRangeMin((v) => Math.max(0, v - 1));
                if (e.key === 'ArrowRight') setRangeMin((v) => Math.min(rangeMax - 5, v + 1));
              }}
              className="absolute w-3 h-3 rounded-full bg-white border-[1.5px] cursor-grab active:cursor-grabbing transition-transform outline-none"
              style={{
                left: `calc(${rangeMin}% - 6px)`,
                borderColor: tokens.accent,
                transform: activeThumb === 'min' ? 'scale(1.16)' : 'scale(1)',
                zIndex: activeThumb === 'min' ? 3 : 2,
                boxShadow: `0 0 5px ${tokens.accentGlow}`
              }}
            />
            {/* Max Thumb */}
            <div
              role="slider"
              tabIndex={0}
              aria-label="Maximum range"
              aria-valuemin={rangeMin + 5}
              aria-valuemax={100}
              aria-valuenow={rangeMax}
              onPointerDown={(e) => startSliderDrag('max', e)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') setRangeMax((v) => Math.max(rangeMin + 5, v - 1));
                if (e.key === 'ArrowRight') setRangeMax((v) => Math.min(100, v + 1));
              }}
              className="absolute w-3 h-3 rounded-full bg-white border-[1.5px] cursor-grab active:cursor-grabbing transition-transform outline-none"
              style={{
                left: `calc(${rangeMax}% - 6px)`,
                borderColor: tokens.accent,
                transform: activeThumb === 'max' ? 'scale(1.16)' : 'scale(1)',
                zIndex: activeThumb === 'max' ? 3 : 2,
                boxShadow: `0 0 5px ${tokens.accentGlow}`
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/** NavigationTreeWidget: Collapsible Ext.tree.Panel */
export function NavigationTreeWidget({ selectedNode, onSelectNode }) {
  const { tokens } = useNexusTheme();
  const [expanded, setExpanded] = useState({
    cluster: true,
    telemetry: true,
    policies: true
  });

  const tree = [
    {
      id: 'cluster',
      label: 'Cluster Topology',
      icon: Folder,
      badge: 12,
      children: [
        { id: 'master-01', label: 'Master Node 01' },
        { id: 'replica-02', label: 'Replica Node 02' }
      ]
    },
    {
      id: 'telemetry',
      label: 'Data Telemetry',
      icon: Database,
      badge: 4,
      children: [
        { id: 'live-stream', label: 'Live Metric Stream' },
        { id: 'archive-logs', label: 'Archive Logs' }
      ]
    },
    {
      id: 'policies',
      label: 'System Policies',
      icon: Shield,
      children: [
        { id: 'access-control', label: 'Access Control' },
        { id: 'auth-tokens', label: 'Auth Tokens' }
      ]
    },
    {
      id: 'tasks',
      label: 'Tasks & Jobs',
      icon: Clock,
      children: []
    }
  ];

  const toggle = (id) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="flex flex-col gap-1 text-[11px] select-none">
      {tree.map((group) => {
        const GroupIcon = group.icon;
        const isOpen = !!expanded[group.id];
        const hasChildren = group.children.length > 0;
        const groupActive = selectedNode === group.id;

        return (
          <div key={group.id} className="flex flex-col">
            <button
              onClick={() => (hasChildren ? toggle(group.id) : onSelectNode?.(group.id))}
              className="flex items-center justify-between px-1.5 py-1 rounded transition-colors"
              style={{
                backgroundColor: groupActive ? tokens.accentSoft : 'transparent',
                color: groupActive ? tokens.accent : tokens.textPrimary
              }}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                {hasChildren ? (
                  isOpen ? (
                    <ChevronDown size={11} strokeWidth={1.5} style={{ color: tokens.textMuted }} />
                  ) : (
                    <ChevronRight size={11} strokeWidth={1.5} style={{ color: tokens.textMuted }} />
                  )
                ) : (
                  <span className="w-[11px]" />
                )}
                <GroupIcon size={12} strokeWidth={1.5} style={{ color: tokens.accent }} />
                <span className="truncate font-medium">{group.label}</span>
              </div>
              {group.badge !== undefined && (
                <span
                  className="px-1.5 py-px rounded-full text-[9.5px] font-mono tabular-nums"
                  style={{
                    backgroundColor: tokens.surfaceSubtle,
                    color: tokens.textSecondary
                  }}
                >
                  {group.badge}
                </span>
              )}
            </button>

            {hasChildren && isOpen && (
              <div className="flex flex-col pl-5 mt-0.5 gap-0.5">
                {group.children.map((child) => {
                  const active = selectedNode === child.id;
                  return (
                    <button
                      key={child.id}
                      onClick={() => onSelectNode?.(child.id)}
                      className="flex items-center gap-2 px-2 py-1 rounded text-left transition-colors"
                      style={{
                        backgroundColor: active ? tokens.accentSoft : 'transparent',
                        color: active ? tokens.accent : tokens.textSecondary
                      }}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: active ? tokens.accent : tokens.textMuted,
                          boxShadow: active ? `0 0 6px ${tokens.accentGlow}` : 'none'
                        }}
                      />
                      <span className="truncate">{child.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================================
 * 4. RECURSIVE ANY-IN-ANY NESTING ENGINE (NexusSlotNode)
 * ============================================================================ */

function WidgetRenderer({ widgetType, sharedProps }) {
  switch (widgetType) {
    case 'grid':
      return <DataGridWidget {...sharedProps} />;
    case 'analytics':
      return <TelemetryAnalyticsWidget />;
    case 'controls':
      return <UIControlsWidget onToast={sharedProps.onToast} />;
    case 'tree':
      return (
        <NavigationTreeWidget
          selectedNode={sharedProps.selectedNav}
          onSelectNode={sharedProps.setSelectedNav}
        />
      );
    case 'override':
      return (
        <SystemOverrideWidget
          onApply={(cfg) => sharedProps.onToast?.(`Applied override for ${cfg.nodeName}`)}
          onCancel={() => sharedProps.onToast?.('Override cancelled')}
        />
      );
    default:
      return <TelemetryAnalyticsWidget />;
  }
}

export function NexusSlotNode({ initialWidget = 'analytics', title, sharedProps }) {
  const { tokens } = useNexusTheme();
  const { spawnWindow } = useWindowManager();
  const [mode, setMode] = useState('single'); // 'single' | 'split-h' | 'split-v'
  const [widgetType, setWidgetType] = useState(initialWidget);
  const [ratio, setRatio] = useState(50);
  const containerRef = useRef(null);

  const handleSplitDrag = (delta) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const total = mode === 'split-h' ? rect.width : rect.height;
    if (total <= 0) return;
    setRatio((prev) => Math.min(80, Math.max(20, prev + (delta / total) * 100)));
  };

  if (mode === 'split-h' || mode === 'split-v') {
    const isH = mode === 'split-h';
    return (
      <div
        ref={containerRef}
        className={`flex flex-1 min-w-0 min-h-0 ${isH ? 'flex-row' : 'flex-col'}`}
      >
        <div
          className="flex min-w-0 min-h-0"
          style={isH ? { width: `${ratio}%` } : { height: `${ratio}%` }}
        >
          <NexusSlotNode initialWidget={widgetType} sharedProps={sharedProps} />
        </div>
        <NexusSplitter orientation={isH ? 'vertical' : 'horizontal'} onDrag={handleSplitDrag} />
        <div className="flex flex-1 min-w-0 min-h-0">
          <NexusSlotNode
            initialWidget={widgetType === 'analytics' ? 'controls' : 'analytics'}
            sharedProps={sharedProps}
          />
        </div>
      </div>
    );
  }

  return (
    <NexusSlot label={title || widgetType} className="flex-1">
      <NexusPanel
        title={title || widgetType.toUpperCase()}
        noPadding={widgetType === 'grid'}
        onSplitH={() => setMode('split-h')}
        onSplitV={() => setMode('split-v')}
        onPopout={() => spawnWindow(widgetType, (title || widgetType).toUpperCase())}
        tools={
          <select
            value={widgetType}
            onChange={(e) => setWidgetType(e.target.value)}
            title="Swap Widget in Slot"
            className="text-[9.5px] px-1 py-0.5 rounded border outline-none mr-1 cursor-pointer"
            style={{
              backgroundColor: tokens.inputBg,
              borderColor: tokens.borderSubtle,
              color: tokens.textSecondary
            }}
          >
            <option value="analytics">Analytics</option>
            <option value="controls">UI Controls</option>
            <option value="grid">Data Grid</option>
            <option value="override">Override</option>
            <option value="tree">Nav Tree</option>
          </select>
        }
      >
        <WidgetRenderer widgetType={widgetType} sharedProps={sharedProps} />
      </NexusPanel>
    </NexusSlot>
  );
}

/* ============================================================================
 * 5. MAIN DESKTOP WORKBENCH APPLICATION (NEXUS ARCHITECT v4.2)
 * ============================================================================ */

/** Recursive ExtJS-style Menu Dropdown with Cascading Submenus */
function NexusMenuDropdown({ items, onCloseMenu, depth = 0 }) {
  const { tokens } = useNexusTheme();
  const [hoveredIdx, setHoveredIdx] = useState(null);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`${
        depth === 0 ? 'left-0 top-full mt-0.5' : 'left-full -top-1 ml-0.5'
      } absolute min-w-[196px] py-1 rounded-md border z-50 flex flex-col text-[11px]`}
      style={{
        backgroundColor: tokens.panelBg,
        borderColor: tokens.border,
        boxShadow: tokens.windowShadow
      }}
    >
      {items.map((item, idx) => {
        if (item.type === 'separator') {
          return (
            <div
              key={`sep-${idx}`}
              className="my-1 h-px mx-2"
              style={{ backgroundColor: tokens.borderSubtle }}
            />
          );
        }

        const hasChildren = Array.isArray(item.children) && item.children.length > 0;
        const isHovered = hoveredIdx === idx;

        return (
          <div
            key={item.label}
            className="relative px-1"
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <button
              onClick={() => {
                if (hasChildren) {
                  setHoveredIdx(isHovered ? null : idx);
                  return;
                }
                item.action?.();
                onCloseMenu?.();
              }}
              className="w-full px-2.5 py-1.5 rounded text-left flex items-center justify-between gap-3 transition-colors"
              style={{
                backgroundColor: isHovered ? tokens.accentSoft : 'transparent',
                color: isHovered ? tokens.accent : tokens.textPrimary
              }}
            >
              <span className="truncate flex items-center gap-1.5">
                {item.checked !== undefined && (
                  <span className="w-3 inline-flex items-center justify-center">
                    {item.checked && <Check size={10} strokeWidth={2} style={{ color: tokens.accent }} />}
                  </span>
                )}
                <span>{item.label}</span>
              </span>

              <span className="flex items-center gap-1.5 shrink-0">
                {item.badge && (
                  <span
                    className="text-[9.5px] font-mono px-1 rounded"
                    style={{
                      color: item.badgeAccent ? tokens.accent : tokens.textMuted,
                      backgroundColor: item.badgeAccent ? tokens.accentSoft : 'transparent'
                    }}
                  >
                    {item.badge}
                  </span>
                )}
                {hasChildren && (
                  <ChevronRight
                    size={11}
                    strokeWidth={1.5}
                    style={{ color: isHovered ? tokens.accent : tokens.textMuted }}
                  />
                )}
              </span>
            </button>

            {hasChildren && isHovered && (
              <NexusMenuDropdown
                items={item.children}
                onCloseMenu={onCloseMenu}
                depth={depth + 1}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function App() {
  const [themeMode, setThemeMode] = useState('dark');
  const [accentColor, setAccentColor] = useState('#3B82F6');
  const [fontScale, setFontScale] = useState(1.05);
  const [draftFontScale, setDraftFontScale] = useState(1.05);
  const [showSlotBounds, setShowSlotBounds] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [globalSearch, setGlobalSearch] = useState('');
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [navWidth, setNavWidth] = useState(215);
  const [bottomHeight, setBottomHeight] = useState(248);
  const [bottomSplitPct, setBottomSplitPct] = useState(48);
  const bottomContainerRef = useRef(null);

  const [selectedNav, setSelectedNav] = useState('master-01');
  const [rows, setRows] = useState(INITIAL_GRID_ROWS);
  const [tabs, setTabs] = useState([
    { id: 'dashboard', label: 'Dashboard', type: 'analytics', closable: false },
    { id: 'grid', label: 'Data Grid', type: 'grid', closable: false },
    { id: 'analytics', label: 'Analytics', type: 'analytics', closable: false },
    { id: 'controls', label: 'UI Controls', type: 'controls', closable: false },
    { id: 'config', label: 'Configuration', type: 'grid', closable: true }
  ]);
  const [activeTabId, setActiveTabId] = useState('config');

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const triggerToast = (msg) => {
    setToast(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  };

  const [zCounter, setZCounter] = useState(40);
  const [windows, setWindows] = useState([
    {
      id: 'win-override',
      title: 'SYSTEM OVERRIDE CONFIGURATION',
      widget: 'override',
      nodeName: 'cluster-node-01',
      x: 245,
      y: 192,
      w: 365,
      h: 232,
      z: 35
    }
  ]);

  const tokens = useMemo(
    () => buildTokens(themeMode, accentColor),
    [themeMode, accentColor]
  );

  const applyFontScale = (val) => {
    setFontScale(val);
    setDraftFontScale(val);
  };

  const focusWindow = (id) => {
    setZCounter((z) => {
      const nextZ = z + 1;
      setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, z: nextZ } : w)));
      return nextZ;
    });
  };

  const closeWindow = (id) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
  };

  const spawnWindow = (widget, title, extra = {}) => {
    const id = `win-${Date.now()}`;
    setZCounter((z) => {
      const nextZ = z + 1;
      setWindows((prev) => [
        ...prev,
        {
          id,
          title,
          widget,
          x: 180 + (prev.length % 5) * 32,
          y: 120 + (prev.length % 5) * 26,
          w: widget === 'override' ? 370 : 540,
          h: widget === 'override' ? 240 : 340,
          z: nextZ,
          ...extra
        }
      ]);
      return nextZ;
    });
  };

  const handleEditNode = (row) => {
    const slug = row.node.toLowerCase().replace(/\s+/g, '-');
    spawnWindow('override', 'SYSTEM OVERRIDE CONFIGURATION', { nodeName: slug });
  };

  const handleAddNode = () => {
    const nextId = rows.reduce((m, r) => Math.max(m, r.id), 1000) + 1;
    setRows((prev) => [
      {
        id: nextId,
        node: `Cluster Node ${String(nextId - 1000).padStart(2, '0')}`,
        status: 'Active',
        throughput: '468.2 MB/s',
        load: 27,
        priority: 'High'
      },
      ...prev
    ]);
    triggerToast(`Provisioned node #${nextId}`);
  };

  const handleAddNestedTab = () => {
    const id = `nested-${Date.now()}`;
    setTabs((prev) => [
      ...prev,
      { id, label: `Workspace ${prev.length + 1}`, type: 'nested', closable: true }
    ]);
    setActiveTabId(id);
  };

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];

  const sharedProps = {
    rows,
    setRows,
    selectedNav,
    setSelectedNav,
    onEditNode: handleEditNode,
    onToast: triggerToast
  };

  const menuConfig = {
    File: [
      {
        label: 'New',
        children: [
          { label: 'Provision Cluster Node', badge: 'Ctrl+N', action: handleAddNode },
          {
            label: 'Floating Override Window',
            action: () => spawnWindow('override', 'SYSTEM OVERRIDE CONFIGURATION')
          },
          { label: 'Nested Workspace Tab', action: handleAddNestedTab }
        ]
      },
      {
        label: 'Export Blueprint',
        children: [
          { label: 'JSON Schema (.json)', action: () => triggerToast('Exported JSON blueprint') },
          { label: 'Kubernetes YAML (.yaml)', action: () => triggerToast('Exported YAML manifest') },
          {
            label: 'Telemetry Report',
            children: [
              { label: 'CSV Metrics', action: () => triggerToast('Exported metrics.csv') },
              { label: 'SVG Snapshot', action: () => triggerToast('Exported charts.svg') }
            ]
          }
        ]
      },
      { type: 'separator' },
      { label: 'Import Manifest...', badge: 'Ctrl+O', action: () => triggerToast('Cluster manifest imported') },
      { label: 'Sync All Nodes', badge: 'F5', action: () => triggerToast('Cluster nodes synchronized') }
    ],
    Edit: [
      { label: 'Undo Layout Change', badge: 'Ctrl+Z', action: () => triggerToast('Nothing to undo') },
      { label: 'Redo Layout Change', badge: 'Ctrl+Y', action: () => triggerToast('Nothing to redo') },
      { type: 'separator' },
      {
        label: 'Selection Mode',
        children: [
          { label: 'Multi-Row Checkbox', checked: true, action: () => triggerToast('Selection: Multi-Row') },
          { label: 'Single Row Focus', checked: false, action: () => triggerToast('Selection: Single Row') }
        ]
      }
    ],
    View: [
      {
        label: 'Theme Mode',
        children: [
          {
            label: 'Dark Theme',
            checked: themeMode === 'dark',
            action: () => setThemeMode('dark')
          },
          {
            label: 'Light Theme',
            checked: themeMode === 'light',
            action: () => setThemeMode('light')
          }
        ]
      },
      {
        label: 'Font Scale Preset',
        badge: `${Math.round(fontScale * 100)}%`,
        children: [
          { label: '90% · Ultra Compact', checked: fontScale === 0.9, action: () => applyFontScale(0.9) },
          { label: '100% · Standard', checked: fontScale === 1.0, action: () => applyFontScale(1.0) },
          { label: '105% · Default (+5%)', checked: fontScale === 1.05, action: () => applyFontScale(1.05) },
          { label: '115% · Comfortable', checked: fontScale === 1.15, action: () => applyFontScale(1.15) },
          { label: '125% · Presentation', checked: fontScale === 1.25, action: () => applyFontScale(1.25) }
        ]
      },
      { type: 'separator' },
      {
        label: 'Show Slot Bounds',
        badge: showSlotBounds ? 'ON' : 'OFF',
        badgeAccent: showSlotBounds,
        action: () => setShowSlotBounds((v) => !v)
      },
      {
        label: 'Navigation Tree',
        badge: navCollapsed ? 'Hidden' : 'Visible',
        action: () => setNavCollapsed((v) => !v)
      }
    ],
    Panels: [
      {
        label: 'Spawn Floating Widget',
        children: [
          {
            label: 'Telemetry Analytics',
            action: () => spawnWindow('analytics', 'FLOATING TELEMETRY')
          },
          {
            label: 'UI Design Controls',
            action: () => spawnWindow('controls', 'UI DESIGN SYSTEM CONTROLS')
          },
          { label: 'Ext.grid.Panel', action: () => spawnWindow('grid', 'FLOATING DATA GRID') },
          { label: 'Navigation Tree', action: () => spawnWindow('tree', 'CLUSTER TOPOLOGY TREE') }
        ]
      },
      { type: 'separator' },
      { label: 'Add Dynamic Nested Tab', action: handleAddNestedTab }
    ],
    Analytics: [
      {
        label: 'Metric Streams',
        children: [
          { label: 'Throughput (MB/s)', checked: true, action: () => triggerToast('Throughput stream active') },
          { label: 'Network I/O', checked: true, action: () => triggerToast('Network stream active') },
          { label: 'Latency (ms)', checked: true, action: () => triggerToast('Latency stream active') }
        ]
      },
      { label: 'Open Live Diagnostics', action: () => spawnWindow('analytics', 'LIVE DIAGNOSTICS') }
    ],
    Tools: [
      {
        label: 'Accent Swatches',
        children: [
          { label: 'Electric Blue (#3B82F6)', checked: accentColor === '#3B82F6', action: () => setAccentColor('#3B82F6') },
          { label: 'Vivid Emerald (#10B981)', checked: accentColor === '#10B981', action: () => setAccentColor('#10B981') },
          { label: 'Vibrant Violet (#8B5CF6)', checked: accentColor === '#8B5CF6', action: () => setAccentColor('#8B5CF6') },
          { label: 'Sunny Orange (#FF8A00)', checked: accentColor === '#FF8A00', action: () => setAccentColor('#FF8A00') }
        ]
      },
      { label: 'System Override Config', action: () => spawnWindow('override', 'SYSTEM OVERRIDE CONFIGURATION') }
    ],
    Security: [
      {
        label: 'Access Policies',
        children: [
          { label: 'Zero-Trust RBAC', checked: true, action: () => triggerToast('Policy: Zero-Trust RBAC') },
          { label: 'Federated mTLS', checked: false, action: () => triggerToast('Policy: Federated mTLS') }
        ]
      },
      { label: 'Rotate Auth Tokens', action: () => triggerToast('Auth tokens rotated') }
    ],
    Window: [
      { label: 'New Override Window', action: () => spawnWindow('override', 'SYSTEM OVERRIDE CONFIGURATION') },
      { label: 'Close All Floating Windows', action: () => setWindows([]) }
    ],
    Help: [
      {
        label: 'Framework Docs',
        children: [
          { label: 'NexusSlot ResizeObserver API', action: () => triggerToast('Opened NexusSlot API reference') },
          { label: 'Any-in-Any Nesting Guide', action: () => triggerToast('Click HBox/VBox icons on any panel') }
        ]
      },
      { type: 'separator' },
      { label: 'About Nexus Architect v4.2', action: () => triggerToast('NEXUS ARCHITECT v4.2 · ExtJS-Style React Engine') }
    ]
  };

  const menus = Object.keys(menuConfig);

  return (
    <ThemeContext.Provider
      value={{
        tokens,
        themeMode,
        setThemeMode,
        accentColor,
        setAccentColor,
        fontScale,
        setFontScale,
        showSlotBounds,
        setShowSlotBounds
      }}
    >
      <WindowManagerContext.Provider value={{ windows, spawnWindow, focusWindow }}>
        {/* Global Roboto & Roboto Mono Font Import + Proportional Dynamic Font Scale + Styled Scrollbars */}
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@300;400;500&family=Roboto:wght@300;400;500&display=swap');
          .nexus-root {
            --nexus-scale: ${fontScale};
            --nexus-radius-scale: 0.55;
            font-family: 'Roboto', -apple-system, BlinkMacSystemFont, sans-serif;
            font-size: calc(12px * var(--nexus-scale));
            font-weight: 400;
            line-height: 1.38;
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
          }
          /* Sharper enterprise corner radii (-45% rounding across panels, windows, inputs, buttons & tabs) */
          .nexus-root .rounded-lg {
            border-radius: calc(8px * var(--nexus-radius-scale)) !important;
          }
          .nexus-root .rounded-md {
            border-radius: calc(6px * var(--nexus-radius-scale)) !important;
          }
          .nexus-root .rounded {
            border-radius: calc(4px * var(--nexus-radius-scale)) !important;
          }
          .nexus-root .rounded-t-md {
            border-top-left-radius: calc(6px * var(--nexus-radius-scale)) !important;
            border-top-right-radius: calc(6px * var(--nexus-radius-scale)) !important;
          }
          .nexus-root .rounded-t {
            border-top-left-radius: calc(4px * var(--nexus-radius-scale)) !important;
            border-top-right-radius: calc(4px * var(--nexus-radius-scale)) !important;
          }
          .nexus-root .font-mono {
            font-family: 'Roboto Mono', monospace;
            font-weight: 400;
          }
          /* Proportional typography scaling across every UI element */
          .nexus-root .text-\\[11\\.5px\\] { font-size: calc(11.5px * var(--nexus-scale)) !important; }
          .nexus-root .text-\\[11px\\] { font-size: calc(11px * var(--nexus-scale)) !important; }
          .nexus-root .text-\\[10\\.5px\\] { font-size: calc(10.5px * var(--nexus-scale)) !important; }
          .nexus-root .text-\\[10px\\] { font-size: calc(10px * var(--nexus-scale)) !important; }
          .nexus-root .text-\\[9\\.5px\\] { font-size: calc(9.5px * var(--nexus-scale)) !important; }
          .nexus-root .text-\\[9px\\] { font-size: calc(9px * var(--nexus-scale)) !important; }
          .nexus-root .text-\\[8\\.5px\\] { font-size: calc(8.5px * var(--nexus-scale)) !important; }
          .nexus-root .text-\\[8px\\] { font-size: calc(8px * var(--nexus-scale)) !important; }
          /* Soften heavy font weights globally for delicate, crisp enterprise density */
          .nexus-root .font-extrabold,
          .nexus-root .font-bold,
          .nexus-root .font-semibold {
            font-weight: 500 !important;
          }
          .nexus-root .font-medium {
            font-weight: 400 !important;
          }
          .nexus-root .font-normal {
            font-weight: 300 !important;
          }
          .no-scrollbar::-webkit-scrollbar { display: none; }
          /* Custom slim theme-aware scrollbars */
          .nexus-scroll {
            scrollbar-width: thin;
            scrollbar-color: ${tokens.scrollThumb} ${tokens.scrollTrack};
          }
          .nexus-scroll::-webkit-scrollbar {
            width: 6px;
            height: 6px;
          }
          .nexus-scroll::-webkit-scrollbar-track {
            background: ${tokens.scrollTrack};
            border-radius: 999px;
          }
          .nexus-scroll::-webkit-scrollbar-thumb {
            background: ${tokens.scrollThumb};
            border-radius: 999px;
            border: 1px solid transparent;
            background-clip: content-box;
          }
          .nexus-scroll::-webkit-scrollbar-thumb:hover {
            background: ${tokens.scrollThumbHover};
          }
        `}</style>

        <div
          onClick={() => openMenu && setOpenMenu(null)}
          className="nexus-root w-screen h-screen flex flex-col overflow-hidden select-none"
          style={{
            backgroundColor: tokens.appBg,
            color: tokens.textPrimary
          }}
        >
          {/* ================================================================
           * 1. TOP DESKTOP TITLE BAR
           * ================================================================ */}
          <header
            className="shrink-0 px-2.5 py-1 flex items-center justify-between border-b"
            style={{
              minHeight: 'calc(32px * var(--nexus-scale, 1.05))',
              backgroundColor: tokens.titleBg,
              borderColor: tokens.borderSubtle
            }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <div
                className="w-5 h-5 rounded flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: tokens.accentSoft,
                  border: `1px solid ${tokens.accentBorder}`,
                  boxShadow: `0 0 10px ${tokens.accentGlow}`
                }}
              >
                <Sparkles size={11} strokeWidth={1.5} style={{ color: tokens.accent }} />
              </div>
              <span className="text-[11.5px] font-bold tracking-wide truncate">
                NEXUS ARCHITECT v4.2{' '}
                <span style={{ color: tokens.accent }}>
                  [{themeMode === 'dark' ? 'DARK THEME' : 'LIGHT THEME'}]
                </span>
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setThemeMode((m) => (m === 'dark' ? 'light' : 'dark'))}
                className="flex items-center gap-1.5 px-2 py-0.5 rounded border text-[10.5px] transition-all"
                style={{
                  backgroundColor: tokens.surfaceSubtle,
                  borderColor: tokens.border,
                  color: tokens.textPrimary
                }}
                title="Switch Light / Dark Theme"
              >
                {themeMode === 'dark' ? (
                  <>
                    <Sun size={11} strokeWidth={1.5} style={{ color: '#FACC15' }} />
                    <span className="hidden sm:inline">Light</span>
                  </>
                ) : (
                  <>
                    <Moon size={11} strokeWidth={1.5} style={{ color: tokens.accent }} />
                    <span className="hidden sm:inline">Dark</span>
                  </>
                )}
              </button>
              <div className="flex items-center gap-1 pl-1" style={{ color: tokens.textSecondary }}>
                <button className="p-1 rounded hover:opacity-100 opacity-70" title="Minimize">
                  <Minus size={11} strokeWidth={1.5} />
                </button>
                <button className="p-1 rounded hover:opacity-100 opacity-70" title="Maximize">
                  <Square size={10} strokeWidth={1.5} />
                </button>
                <button className="p-1 rounded hover:opacity-100 opacity-70" title="Close">
                  <X size={11} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          </header>

          {/* ================================================================
           * 2. MENU BAR
           * ================================================================ */}
          <nav
            className="shrink-0 px-2 py-0.5 flex items-center gap-0.5 border-b text-[11px] relative z-50"
            style={{
              minHeight: 'calc(24px * var(--nexus-scale, 1.05))',
              backgroundColor: tokens.menuBg,
              borderColor: tokens.borderSubtle
            }}
          >
            {menus.map((m) => {
              const isOpen = openMenu === m;
              return (
                <div key={m} className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenMenu(isOpen ? null : m);
                    }}
                    onMouseEnter={() => {
                      if (openMenu && openMenu !== m) setOpenMenu(m);
                    }}
                    className="px-2 py-0.5 rounded transition-colors"
                    style={{
                      backgroundColor: isOpen ? tokens.accentSoft : 'transparent',
                      color: isOpen ? tokens.accent : tokens.textSecondary
                    }}
                  >
                    {m}
                  </button>
                  {isOpen && (
                    <NexusMenuDropdown
                      items={menuConfig[m]}
                      onCloseMenu={() => setOpenMenu(null)}
                    />
                  )}
                </div>
              );
            })}
          </nav>

          {/* ================================================================
           * 3. MAIN TOOLBAR
           * ================================================================ */}
          <div
            className="shrink-0 px-2.5 py-1 flex items-center justify-between gap-2 border-b text-[11px] overflow-x-auto no-scrollbar"
            style={{
              minHeight: 'calc(36px * var(--nexus-scale, 1.05))',
              backgroundColor: tokens.toolbarBg,
              borderColor: tokens.borderSubtle
            }}
          >
            <div className="flex items-center gap-1.5 shrink-0">
              {[
                { label: 'New Node', icon: PlusCircle, action: handleAddNode },
                { label: 'Import', icon: Download, action: () => triggerToast('Cluster manifest imported') },
                { label: 'Export', icon: Upload, action: () => triggerToast('Exported JSON blueprint') },
                { label: 'Sync', icon: RefreshCw, action: () => triggerToast('Cluster nodes synchronized') },
                {
                  label: 'Diagnostics',
                  icon: Settings,
                  action: () => spawnWindow('analytics', 'LIVE DIAGNOSTICS')
                },
                {
                  label: 'Help',
                  icon: HelpCircle,
                  action: () => triggerToast('Drag splitters or click split icons to nest any widget')
                }
              ].map((btn) => {
                const BtnIcon = btn.icon;
                return (
                  <button
                    key={btn.label}
                    onClick={btn.action}
                    className="flex items-center gap-1 px-2 py-0.5 rounded whitespace-nowrap transition-colors hover:opacity-100 opacity-90"
                    style={{ color: tokens.textPrimary }}
                  >
                    <BtnIcon size={12} strokeWidth={1.5} style={{ color: tokens.textSecondary }} />
                    <span>{btn.label}</span>
                  </button>
                );
              })}

              <span className="h-4 w-px mx-0.5" style={{ backgroundColor: tokens.border }} />

              <button
                onClick={() => setShowSlotBounds((v) => !v)}
                className="flex items-center gap-1 px-2 py-0.5 rounded font-medium whitespace-nowrap border transition-all"
                style={{
                  backgroundColor: showSlotBounds ? tokens.accentSoft : tokens.surfaceSubtle,
                  borderColor: showSlotBounds ? tokens.accentBorder : tokens.border,
                  color: showSlotBounds ? tokens.accent : tokens.textPrimary
                }}
              >
                <Eye size={12} strokeWidth={1.5} />
                <span className="hidden md:inline">Slot Bounds</span>
              </button>

              <button
                onClick={() => spawnWindow('controls', 'NESTED COMPOSITE WORKSPACE')}
                className="flex items-center gap-1 px-2 py-0.5 rounded font-medium whitespace-nowrap border transition-all"
                style={{
                  backgroundColor: tokens.surfaceSubtle,
                  borderColor: tokens.border,
                  color: tokens.textPrimary
                }}
              >
                <Layers size={12} strokeWidth={1.5} style={{ color: tokens.accent }} />
                <span className="hidden md:inline">New Window</span>
              </button>

              {/* Global Font Scale Slider (Commits on Release, Default 105% = +5%) */}
              <div
                onDoubleClick={() => {
                  applyFontScale(1.05);
                  triggerToast('Font scale reset to 105%');
                }}
                title="Global Font Scale — release slider to apply (double-click to reset to 105%)"
                className="flex items-center gap-1.5 px-2 py-0.5 rounded border whitespace-nowrap"
                style={{
                  backgroundColor: tokens.inputBg,
                  borderColor: draftFontScale !== fontScale ? tokens.accentBorder : tokens.border,
                  color: tokens.textSecondary
                }}
              >
                <Type size={11} strokeWidth={1.5} style={{ color: tokens.accent }} />
                <input
                  type="range"
                  min="0.85"
                  max="1.30"
                  step="0.01"
                  value={draftFontScale}
                  onChange={(e) => setDraftFontScale(parseFloat(e.target.value))}
                  onPointerUp={() => setFontScale(draftFontScale)}
                  onMouseUp={() => setFontScale(draftFontScale)}
                  onTouchEnd={() => setFontScale(draftFontScale)}
                  onKeyUp={() => setFontScale(draftFontScale)}
                  aria-label="Global Font Scale"
                  className="w-16 h-1 rounded-lg cursor-pointer"
                  style={{ accentColor: tokens.accent }}
                />
                <span
                  className="font-mono text-[10px] tabular-nums w-8 text-right"
                  style={{
                    color: draftFontScale !== fontScale ? tokens.accent : tokens.textPrimary
                  }}
                >
                  {Math.round(draftFontScale * 100)}%
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div
                className="flex items-center gap-1.5 px-2 py-0.5 rounded border"
                style={{
                  backgroundColor: tokens.inputBg,
                  borderColor: tokens.border
                }}
              >
                <Search size={11} strokeWidth={1.5} style={{ color: tokens.textMuted }} />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Search"
                  className="bg-transparent outline-none text-[10.5px] w-24 sm:w-32"
                  style={{ color: tokens.textPrimary }}
                />
                <span
                  className="px-1 py-px rounded text-[9px] font-mono"
                  style={{
                    backgroundColor: tokens.surfaceSubtle,
                    color: tokens.textMuted
                  }}
                >
                  XX
                </span>
              </div>
              <div className="flex items-center gap-1.5 pl-1">
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center"
                  style={{
                    backgroundColor: 'rgba(16, 185, 129, 0.16)',
                    border: '1px solid rgba(16, 185, 129, 0.45)'
                  }}
                >
                  <User size={11} strokeWidth={1.5} style={{ color: '#10B981' }} />
                </div>
                <span className="hidden sm:inline font-medium">Admin</span>
              </div>
            </div>
          </div>

          {/* ================================================================
           * 4. MAIN WORKBENCH (EXTJS BORDER LAYOUT WITH DRAGGABLE SPLITTERS)
           * ================================================================ */}
          <main className="flex-1 min-h-0 flex flex-col p-2 gap-0 overflow-hidden">
            {/* TOP REGION: West Navigation Tree + Center TabPanel */}
            <div className="flex-1 min-h-0 flex flex-row overflow-hidden">
              {/* WEST: NAVIGATION TREE */}
              {!navCollapsed ? (
                <div
                  className="shrink-0 flex flex-col min-h-0"
                  style={{ width: navWidth }}
                >
                  <NexusSlot label="West: Tree" className="flex-1">
                    <NexusPanel
                      title="NAVIGATION TREE"
                      tools={
                        <button
                          onClick={() => setNavCollapsed(true)}
                          title="Collapse Navigation Tree"
                          className="p-1 rounded opacity-70 hover:opacity-100"
                          style={{ color: tokens.textSecondary }}
                        >
                          <ChevronsLeft size={12} strokeWidth={1.5} />
                        </button>
                      }
                    >
                      <NavigationTreeWidget
                        selectedNode={selectedNav}
                        onSelectNode={(id) => {
                          setSelectedNav(id);
                          triggerToast(`Focused node: ${id}`);
                        }}
                      />
                    </NexusPanel>
                  </NexusSlot>
                </div>
              ) : (
                <button
                  onClick={() => setNavCollapsed(false)}
                  title="Expand Navigation Tree"
                  className="shrink-0 w-7 mr-1.5 rounded-lg border flex flex-col items-center justify-center gap-2 transition-colors"
                  style={{
                    backgroundColor: tokens.panelBg,
                    borderColor: tokens.border,
                    color: tokens.textSecondary
                  }}
                >
                  <ChevronsRight size={12} strokeWidth={1.5} />
                </button>
              )}

              {!navCollapsed && (
                <NexusSplitter
                  orientation="vertical"
                  onDrag={(dx) => setNavWidth((w) => Math.min(360, Math.max(150, w + dx)))}
                />
              )}

              {/* CENTER: EXTJS TAB PANEL */}
              <NexusSlot label="Center: TabPanel" className="flex-1">
                <div
                  className="flex flex-col flex-1 min-w-0 min-h-0 rounded-lg border overflow-hidden"
                  style={{
                    backgroundColor: tokens.panelBg,
                    borderColor: tokens.border,
                    boxShadow: tokens.panelShadow
                  }}
                >
                  {/* Tab Strip */}
                  <div
                    className="shrink-0 flex items-center gap-1 px-2 pt-1.5 border-b overflow-x-auto no-scrollbar"
                    style={{
                      backgroundColor: tokens.menuBg,
                      borderColor: tokens.borderSubtle
                    }}
                  >
                    {tabs.map((t) => {
                      const active = t.id === activeTabId;
                      return (
                        <div
                          key={t.id}
                          onClick={() => setActiveTabId(t.id)}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-t-md border-t border-x -mb-px cursor-pointer text-[11px] transition-colors whitespace-nowrap"
                          style={{
                            backgroundColor: active ? tokens.panelBg : 'transparent',
                            borderColor: active ? tokens.borderSubtle : 'transparent',
                            color: active ? tokens.textPrimary : tokens.textSecondary
                          }}
                        >
                          <span className={active ? 'font-medium' : ''}>{t.label}</span>
                          {t.closable && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                const next = tabs.filter((x) => x.id !== t.id);
                                setTabs(next);
                                if (activeTabId === t.id && next.length > 0) {
                                  setActiveTabId(next[next.length - 1].id);
                                }
                              }}
                              className="opacity-60 hover:opacity-100"
                            >
                              <X size={10} strokeWidth={1.5} />
                            </button>
                          )}
                        </div>
                      );
                    })}
                    <button
                      onClick={handleAddNestedTab}
                      title="Add Dynamic Nested Tab"
                      className="p-1 mb-0.5 rounded opacity-70 hover:opacity-100"
                      style={{ color: tokens.textSecondary }}
                    >
                      <Plus size={11} strokeWidth={1.5} />
                    </button>
                  </div>

                  {/* Active Tab Content */}
                  <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                    {activeTab.type === 'grid' && <DataGridWidget {...sharedProps} />}
                    {activeTab.type === 'analytics' && (
                      <div className="flex-1 min-h-0 p-2.5 flex flex-col">
                        <TelemetryAnalyticsWidget />
                      </div>
                    )}
                    {activeTab.type === 'controls' && (
                      <div className="flex-1 min-h-0 p-2.5 flex flex-col">
                        <UIControlsWidget onToast={triggerToast} />
                      </div>
                    )}
                    {activeTab.type === 'nested' && (
                      <div className="flex-1 min-h-0 p-2 flex">
                        <NexusSlotNode
                          initialWidget="analytics"
                          title="DYNAMIC COMPOSITE SLOT"
                          sharedProps={sharedProps}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </NexusSlot>
            </div>

            {/* HORIZONTAL SPLITTER BETWEEN TOP & SOUTH */}
            <NexusSplitter
              orientation="horizontal"
              onDrag={(dy) => setBottomHeight((h) => Math.min(460, Math.max(170, h - dy)))}
            />

            {/* SOUTH REGION: TELEMETRY & RESOURCE ANALYTICS + UI DESIGN SYSTEM CONTROLS */}
            <div
              ref={bottomContainerRef}
              className="shrink-0 flex flex-row min-h-0 overflow-hidden"
              style={{ height: bottomHeight }}
            >
              <div className="flex min-w-0 min-h-0" style={{ width: `${bottomSplitPct}%` }}>
                <NexusSlotNode
                  initialWidget="analytics"
                  title="TELEMETRY & RESOURCE ANALYTICS"
                  sharedProps={sharedProps}
                />
              </div>

              <NexusSplitter
                orientation="vertical"
                onDrag={(dx) => {
                  const rect = bottomContainerRef.current?.getBoundingClientRect();
                  if (!rect || rect.width <= 0) return;
                  setBottomSplitPct((p) => Math.min(75, Math.max(25, p + (dx / rect.width) * 100)));
                }}
              />

              <div className="flex flex-1 min-w-0 min-h-0">
                <NexusSlotNode
                  initialWidget="controls"
                  title="UI DESIGN SYSTEM CONTROLS"
                  sharedProps={sharedProps}
                />
              </div>
            </div>
          </main>

          {/* ================================================================
           * 5. BOTTOM STATUS BAR
           * ================================================================ */}
          <footer
            className="shrink-0 px-2.5 py-0.5 flex items-center justify-between border-t text-[10.5px] overflow-hidden"
            style={{
              minHeight: 'calc(24px * var(--nexus-scale, 1.05))',
              backgroundColor: tokens.titleBg,
              borderColor: tokens.borderSubtle,
              color: tokens.textSecondary
            }}
          >
            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar whitespace-nowrap">
              <span className="flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: '#10B981', boxShadow: '0 0 6px #10B981' }}
                />
                <span>Connected: cluster-01-node-A</span>
              </span>
              <span className="flex items-center gap-1">
                <Activity size={11} strokeWidth={1.5} style={{ color: tokens.accent }} />
                <span className="font-mono tabular-nums">Latency: 12ms</span>
              </span>
              <span className="flex items-center gap-1">
                <HardDrive size={11} strokeWidth={1.5} style={{ color: '#10B981' }} />
                <span>ZFS: Optimal</span>
              </span>
              <span className="hidden md:flex items-center gap-1">
                <Cpu size={11} strokeWidth={1.5} style={{ color: '#FF8A00' }} />
                <span className="font-mono tabular-nums">Memory: 14.2 GB / 32 GB</span>
              </span>
              <span className="hidden sm:flex items-center gap-1">
                <CheckCircle2 size={11} strokeWidth={1.5} style={{ color: '#10B981' }} />
                <span>Sync OK</span>
              </span>
            </div>

            <div className="flex items-center gap-2 font-mono tabular-nums shrink-0 pl-2">
              <Wifi size={11} strokeWidth={1.5} style={{ color: '#10B981' }} />
              <span>2026-12-13 20:18:00</span>
            </div>
          </footer>

          {/* ================================================================
           * 6. FLOATING RESIZABLE NEXUS WINDOWS
           * ================================================================ */}
          {windows.map((win) => (
            <NexusWindow
              key={win.id}
              id={win.id}
              title={win.title}
              initialX={win.x}
              initialY={win.y}
              initialWidth={win.w}
              initialHeight={win.h}
              zIndex={win.z}
              onFocus={focusWindow}
              onClose={closeWindow}
            >
              {win.widget === 'override' ? (
                <SystemOverrideWidget
                  initialNodeName={win.nodeName || 'cluster-node-01'}
                  onApply={(cfg) => {
                    triggerToast(
                      `Override applied: ${cfg.nodeName} (${cfg.threshold}% · routing ${
                        cfg.routingEnabled ? 'ON' : 'OFF'
                      })`
                    );
                    closeWindow(win.id);
                  }}
                  onCancel={() => closeWindow(win.id)}
                />
              ) : (
                <div className="flex-1 min-h-0 p-2 flex">
                  <NexusSlotNode
                    initialWidget={win.widget}
                    title={win.title}
                    sharedProps={sharedProps}
                  />
                </div>
              )}
            </NexusWindow>
          ))}

          {/* Non-blocking Toast Banner (No alert/confirm) */}
          {toast && (
            <div
              className="fixed bottom-8 right-4 z-[120] px-3 py-1.5 rounded-md border text-[11px] flex items-center gap-2"
              style={{
                backgroundColor: tokens.panelBg,
                borderColor: tokens.accentBorder,
                color: tokens.textPrimary,
                boxShadow: tokens.windowShadow
              }}
            >
              <ChevronsUpDown size={11} strokeWidth={1.5} style={{ color: tokens.accent }} />
              <span>{toast}</span>
            </div>
          )}
        </div>
      </WindowManagerContext.Provider>
    </ThemeContext.Provider>
  );
}