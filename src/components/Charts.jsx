import React, { useState } from 'react';

export function BarChart({ data, formatValue, dualSeries = false, primaryLabel = 'Current', secondaryLabel = 'Previous' }) {
  const [activeIndex, setActiveIndex] = useState(null);

  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => (dualSeries ? [d.value || 0, d.secondaryValue || 0] : [d.value || 0]))
  );

  return (
    <div className="chart-box">
      {dualSeries && (
        <div style={{ display: 'flex', gap: 16, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 3,
                background: 'var(--gold-primary)'
              }}
            />
            {primaryLabel}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 3,
                background: 'rgba(255,255,255,0.2)'
              }}
            />
            {secondaryLabel}
          </span>
        </div>
      )}

      <div className="bar-chart-stage">
        {data.map((item, idx) => {
          const primaryPct = Math.max(3, Math.round(((item.value || 0) / maxVal) * 100));
          const secondaryPct = dualSeries
            ? Math.max(3, Math.round(((item.secondaryValue || 0) / maxVal) * 100))
            : 0;
          const isHovered = activeIndex === idx;

          return (
            <div
              key={item.label}
              className="bar-col-wrap"
              onMouseEnter={() => setActiveIndex(idx)}
              onMouseLeave={() => setActiveIndex(null)}
              onClick={() => setActiveIndex(isHovered ? null : idx)}
            >
              <div className="bar-track">
                {dualSeries && (
                  <div
                    className="bar-fill secondary"
                    style={{ height: `${secondaryPct}%` }}
                    title={`${secondaryLabel}: ${formatValue(item.secondaryValue || 0)}`}
                  />
                )}
                <div
                  className={`bar-fill ${isHovered ? 'active' : ''}`}
                  style={{ height: `${primaryPct}%` }}
                >
                  {isHovered && (
                    <div className="bar-tooltip tabular-nums">
                      <div>{item.label}: {formatValue(item.value || 0)}</div>
                      {dualSeries && (
                        <div style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                          {secondaryLabel}: {formatValue(item.secondaryValue || 0)}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
              <span className="bar-label">{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function HorizontalBarList({ items, formatValue }) {
  const maxVal = Math.max(1, ...items.map((i) => i.value || 0));

  return (
    <div className="hbar-list">
      {items.map((item) => {
        const pct = Math.max(4, Math.round(((item.value || 0) / maxVal) * 100));
        return (
          <div key={item.label} className="hbar-item">
            <div className="hbar-head">
              <span style={{ fontWeight: 500 }}>{item.label}</span>
              <span className="tabular-nums" style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                {formatValue ? formatValue(item.value) : item.value}
                {item.hint ? ` · ${item.hint}` : ''}
              </span>
            </div>
            <div className="hbar-track">
              <div className="hbar-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function DonutChart({ segments, totalLabel = 'Total' }) {
  const total = segments.reduce((sum, seg) => sum + seg.value, 0);
  let cumulative = 0;

  const gradientStops = total
    ? segments
        .map((seg) => {
          const start = (cumulative / total) * 360;
          cumulative += seg.value;
          const end = (cumulative / total) * 360;
          return `${seg.color} ${start.toFixed(1)}deg ${end.toFixed(1)}deg`;
        })
        .join(', ')
    : 'var(--bg-elevated) 0deg 360deg';

  return (
    <div className="donut-layout">
      <div
        className="donut-ring"
        style={{ background: `conic-gradient(${gradientStops})` }}
        aria-label={totalLabel}
      >
        <div className="donut-hole">
          <span className="donut-total tabular-nums">{total}</span>
          <span className="donut-caption">{totalLabel}</span>
        </div>
      </div>

      <div className="donut-legend">
        {segments.map((seg) => {
          const pct = total ? Math.round((seg.value / total) * 100) : 0;
          return (
            <div key={seg.label} className="legend-row">
              <div className="legend-left">
                <span className="legend-swatch" style={{ backgroundColor: seg.color }} />
                <span>{seg.label}</span>
              </div>
              <span className="tabular-nums" style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                {seg.value} ({pct}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AreaWaveChart({ data, formatValue }) {
  const [activeIndex, setActiveIndex] = useState(null);
  const width = 560;
  const height = 165;
  const padX = 14;
  const padY = 18;

  const maxVal = Math.max(1, ...data.map((d) => d.value || 0));
  const points = data.map((d, i) => {
    const x = data.length === 1 ? width / 2 : padX + (i / (data.length - 1)) * (width - padX * 2);
    const y = height - padY - ((d.value || 0) / maxVal) * (height - padY * 2);
    return { x, y, ...d };
  });

  const buildSmoothPath = (pts) => {
    if (!pts.length) return '';
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i += 1) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  const linePath = buildSmoothPath(points);
  const areaPath = points.length
    ? `${linePath} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`
    : '';

  return (
    <div className="area-chart-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} className="area-chart-svg" preserveAspectRatio="none">
        <defs>
          <linearGradient id="goldWaveFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d4af37" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#d4af37" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#goldWaveFill)" />
        <path d={linePath} fill="none" stroke="#e5c76b" strokeWidth="2.5" strokeLinecap="round" />
        {points.map((pt, idx) => (
          <g key={pt.label}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r={activeIndex === idx ? 5.5 : 3.2}
              fill={activeIndex === idx ? '#ebd078' : '#d4af37'}
              stroke="#0a0a0d"
              strokeWidth="1.5"
              style={{ cursor: 'pointer', transition: 'r 150ms ease' }}
              onMouseEnter={() => setActiveIndex(idx)}
              onMouseLeave={() => setActiveIndex(null)}
              onClick={() => setActiveIndex(activeIndex === idx ? null : idx)}
            />
          </g>
        ))}
      </svg>

      <div className="area-chart-xlabels">
        {points.map((pt, idx) => (
          <button
            key={pt.label}
            type="button"
            className={`area-xlabel-btn ${activeIndex === idx ? 'active' : ''}`}
            onMouseEnter={() => setActiveIndex(idx)}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <span>{pt.label}</span>
            {activeIndex === idx && (
              <span className="area-point-pill tabular-nums">{formatValue(pt.value || 0)}</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
