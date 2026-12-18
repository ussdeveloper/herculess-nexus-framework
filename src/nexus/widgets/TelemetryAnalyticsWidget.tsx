import { useState } from 'react';
import { useNexusTheme, useSlotSize } from '../theme/hooks';
import { hexToRgba } from '../theme/tokens';

/** Glowing spline charts, grouped bars and donut gauges with hover crosshair. */
export function TelemetryAnalyticsWidget() {
  const { tokens, fontScale } = useNexusTheme();
  const { isNarrow } = useSlotSize();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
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

  const toSvgX = (i: number) => 36 + i * 54;
  const toSvgY = (val: number) => 116 - (val / 400) * 100;

  const buildSmoothPath = (pts: number[]) => {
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

  const buildAreaPath = (pts: number[]) => {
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
