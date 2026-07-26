import React, { useState } from 'react';

// 1. Line Chart Component (e.g. Cost per km trends)
export const LineChart = ({ data, labels, height = 200 }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  if (!data || data.length === 0) return <div style={{ color: 'var(--text-muted)' }}>No data available</div>;

  const width = 500;
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const maxVal = Math.max(...data, 1) * 1.1;
  const minVal = 0;

  // Calculate coordinates (guard single-point division by zero)
  const points = data.map((val, idx) => {
    const xRatio = data.length > 1 ? (idx / (data.length - 1)) : 0.5;
    const x = paddingLeft + xRatio * chartWidth;
    const valRange = maxVal - minVal > 0 ? maxVal - minVal : 1;
    const y = paddingTop + chartHeight - ((val - minVal) / valRange) * chartHeight;
    return { x, y, val };
  });

  // Create path
  let pathD = '';
  if (points.length > 0) {
    pathD = `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ');
  }

  // Create area path under line (for gradient fill)
  let areaD = '';
  if (points.length > 0) {
    areaD = `${pathD} L ${points[points.length - 1].x} ${paddingTop + chartHeight} L ${points[0].x} ${paddingTop + chartHeight} Z`;
  }

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
          const y = paddingTop + chartHeight * ratio;
          const val = maxVal - (maxVal - minVal) * ratio;
          return (
            <g key={idx}>
              <line x1={paddingLeft} y1={y} x2={width - paddingRight} y2={y} stroke="var(--card-border)" strokeDasharray="3,3" />
              <text x={paddingLeft - 8} y={y + 4} fill="var(--text-muted)" fontSize="9" textAnchor="end">
                ${val.toFixed(2)}
              </text>
            </g>
          );
        })}

        {/* Area Gradient */}
        {areaD && <path d={areaD} fill="url(#lineGrad)" />}

        {/* Line Path */}
        {pathD && (
          <path
            d={pathD}
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ transition: 'all 0.3s ease' }}
          />
        )}

        {/* Dots & Interactivity */}
        {points.map((p, idx) => (
          <g key={idx}>
            {/* Transparent hover capture circle */}
            <circle
              cx={p.x}
              cy={p.y}
              r="14"
              fill="transparent"
              style={{ cursor: 'pointer' }}
              onMouseEnter={(e) => {
                setHoveredIndex(idx);
                setTooltipPos({ x: p.x, y: p.y - 12 });
              }}
              onMouseLeave={() => setHoveredIndex(null)}
            />
            {/* Visual Dot */}
            <circle
              cx={p.x}
              cy={p.y}
              r={hoveredIndex === idx ? "6" : "4"}
              fill="var(--color-primary)"
              stroke="var(--bg-secondary)"
              strokeWidth="2"
              style={{ transition: 'r 0.15s ease', pointerEvents: 'none' }}
            />
          </g>
        ))}

        {/* X Axis Labels */}
        {labels.map((label, idx) => {
          const xRatio = labels.length > 1 ? (idx / (labels.length - 1)) : 0.5;
          const x = paddingLeft + xRatio * chartWidth;
          return (
            <text key={idx} x={x} y={height - 8} fill="var(--text-muted)" fontSize="10" textAnchor="middle">
              {label}
            </text>
          );
        })}
      </svg>

      {/* HTML Tooltip on hover */}
      {hoveredIndex !== null && (
        <div
          className="chart-tooltip"
          style={{
            left: `${(tooltipPos.x / width) * 100}%`,
            top: `${(tooltipPos.y / height) * 100}%`,
            transform: 'translate(-50%, -100%)',
          }}
        >
          {labels[hoveredIndex]}: <strong>${data[hoveredIndex].toFixed(2)}/km</strong>
        </div>
      )}
    </div>
  );
};

// 2. Bar Chart Component (e.g. Fuel vs Maintenance Expenses)
export const BarChart = ({ categories, datasets, height = 200 }) => {
  const [hoveredBar, setHoveredBar] = useState(null);

  if (!categories || categories.length === 0) return <div style={{ color: 'var(--text-muted)' }}>No data available</div>;

  const width = 500;
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  // Flatten datasets to find max value
  const allValues = datasets.flatMap(d => d.data);
  const maxVal = Math.max(...allValues, 1) * 1.15;

  const barGroupWidth = chartWidth / categories.length;
  const innerBarWidth = (barGroupWidth * 0.6) / datasets.length;

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
        {/* Horizontal gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
          const y = paddingTop + chartHeight * ratio;
          const val = maxVal - maxVal * ratio;
          return (
            <g key={idx}>
              <line x1={paddingLeft} y1={y} x2={width - paddingRight} y2={y} stroke="var(--card-border)" strokeDasharray="3,3" />
              <text x={paddingLeft - 8} y={y + 4} fill="var(--text-muted)" fontSize="9" textAnchor="end">
                ${Math.round(val)}
              </text>
            </g>
          );
        })}

        {/* Draw bars */}
        {categories.map((cat, catIdx) => {
          const groupStartX = paddingLeft + catIdx * barGroupWidth;
          
          return (
            <g key={catIdx}>
              {datasets.map((dataset, dsIdx) => {
                const val = dataset.data[catIdx] || 0;
                const barHeight = (val / maxVal) * chartHeight;
                const x = groupStartX + (barGroupWidth * 0.2) + dsIdx * innerBarWidth;
                const y = paddingTop + chartHeight - barHeight;

                const hoverKey = `${catIdx}-${dsIdx}`;

                return (
                  <g key={dsIdx}>
                    <rect
                      x={x}
                      y={y}
                      width={innerBarWidth - 4}
                      height={Math.max(barHeight, 2)}
                      rx="4"
                      fill={dataset.color}
                      style={{ cursor: 'pointer', transition: 'opacity 0.2s' }}
                      opacity={hoveredBar === hoverKey ? 0.9 : 1}
                      onMouseEnter={() => setHoveredBar(hoverKey)}
                      onMouseLeave={() => setHoveredBar(null)}
                    />
                    {hoveredBar === hoverKey && (
                      <text
                        x={x + innerBarWidth / 2 - 2}
                        y={y - 6}
                        fill="var(--text-primary)"
                        fontSize="10"
                        fontWeight="600"
                        textAnchor="middle"
                      >
                        ${val}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* X Axis Label */}
              <text
                x={groupStartX + barGroupWidth / 2}
                y={height - 8}
                fill="var(--text-muted)"
                fontSize="10"
                textAnchor="middle"
              >
                {cat}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Dataset Legend */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginTop: '12px', fontSize: '12px' }}>
        {datasets.map((dataset, idx) => (
          <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: dataset.color }}></span>
            <span style={{ color: 'var(--text-secondary)' }}>{dataset.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// 3. Donut / Radial Chart Component (e.g. Fleet utilization breakdown)
export const DonutChart = ({ data, size = 160 }) => {
  if (!data || data.length === 0) return <div style={{ color: 'var(--text-muted)' }}>No data available</div>;

  const total = data.reduce((sum, item) => sum + item.value, 0) || 1; // prevent /0
  const radius = 50;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  let accumulatedPercentage = 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Base Background Circle */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="transparent"
            stroke="var(--card-border)"
            strokeWidth={strokeWidth}
          />
          {/* Dynamic Segments */}
          {data.map((item, idx) => {
            const percentage = (item.value / total) * 100;
            const strokeDashoffset = circumference - (percentage / 100) * circumference;
            const rotation = (accumulatedPercentage / 100) * 360 - 90;
            accumulatedPercentage += percentage;

            return (
              <circle
                key={idx}
                cx={center}
                cy={center}
                r={radius}
                fill="transparent"
                stroke={item.color}
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                transform={`rotate(${rotation} ${center} ${center})`}
                strokeLinecap={percentage > 5 ? "round" : "butt"}
                style={{ transition: 'stroke-dashoffset 0.5s ease' }}
              />
            );
          })}
        </svg>

        {/* Center Text displaying active fleet utilization % */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
          fontFamily: 'var(--font-sans)'
        }}>
          <span style={{ fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)' }}>
            {total > 0 ? Math.round((data[0].value / total) * 100) : 0}%
          </span>
          <p style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: '-2px' }}>
            {data[0]?.label || 'Active'}
          </p>
        </div>
      </div>

      {/* Legend list */}
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
        {data.map((item, idx) => {
          const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
          return (
            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: item.color }}></span>
                <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
              </div>
              <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                {item.value} ({pct}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
