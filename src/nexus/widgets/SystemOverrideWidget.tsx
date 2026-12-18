import { useState } from 'react';
import { X } from 'lucide-react';
import { useNexusTheme } from '../theme/hooks';
import type { SystemOverrideWidgetProps } from '../types';

/** Node override form with routing threshold and access policy tabs. */
export function SystemOverrideWidget({
  initialNodeName = 'cluster-node-01',
  onApply,
  onCancel
}: SystemOverrideWidgetProps) {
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
          onClick={() =>
            onApply?.({ nodeName, routingEnabled, threshold, aclMode })
          }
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
