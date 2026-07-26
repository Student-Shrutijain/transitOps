import React, { useState, useEffect } from 'react';

/* --- Inline SVG helpers --- */
const Ico = ({ children, ...p }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" {...p}>
    {children}
  </svg>
);
const DollarIcon   = p => <Ico {...p}><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></Ico>;
const ZapIcon      = p => <Ico {...p}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></Ico>;
const ShieldIcon   = p => <Ico {...p}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></Ico>;
const RouteIcon    = p => <Ico {...p}><circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/></Ico>;
const DownloadIcon = p => <Ico {...p}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></Ico>;
const TrendUpIcon  = p => <Ico {...p}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></Ico>;
const TrendDnIcon  = p => <Ico {...p}><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></Ico>;

/* --- OpEx Animated Line Chart --- */
function OpExLineChart({ expenses }) {
  const [animated, setAnimated] = useState(false);
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const SERIES = [
    { key: 'Fuel',        label: 'Fuel',        color: '#f97316', cats: ['Fuel'] },
    { key: 'Maintenance', label: 'Maintenance',  color: '#ef4444', cats: ['Maintenance'] },
    { key: 'Overhead',    label: 'Overhead',     color: '#a855f7', cats: ['Misc', 'Parking'] },
    { key: 'Incidental',  label: 'Incidental',   color: '#eab308', cats: ['Meal'] },
    { key: 'Route',       label: 'Route / Toll', color: '#3b82f6', cats: ['Toll'] },
  ];

  const data = SERIES.map(s => {
    const monthly = new Array(12).fill(0);
    expenses.forEach(e => {
      if (!s.cats.includes(e.category)) return;
      const m = new Date(e.date || e.createdAt).getMonth();
      if (!isNaN(m)) monthly[m] += e.amount || 0;
    });
    return { ...s, monthly };
  });

  const W = 620, H = 170, PAD = { t: 14, r: 14, b: 28, l: 52 };
  const cW = W - PAD.l - PAD.r, cH = H - PAD.t - PAD.b;
  const allVals = data.flatMap(d => d.monthly);
  const maxVal  = Math.max(...allVals, 1);
  const toX = i => PAD.l + (i / 11) * cW;
  const toY = v => PAD.t + cH - (v / maxVal) * cH;
  const pts  = arr => arr.map((v, i) => `${toX(i).toFixed(1)},${toY(v).toFixed(1)}`).join(' ');
  const area = arr => {
    const p = arr.map((v, i) => `${toX(i).toFixed(1)},${toY(v).toFixed(1)}`).join(' L ');
    return `M ${toX(0)},${toY(arr[0])} L ${p} L ${toX(11)},${H - PAD.b} L ${toX(0)},${H - PAD.b} Z`;
  };
  const yTicks = [0, Math.round(maxVal / 3), Math.round(maxVal * 2 / 3), maxVal];
  const fmtK = v => v >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${Math.round(v)}`;

  useEffect(() => { const t = setTimeout(() => setAnimated(true), 80); return () => clearTimeout(t); }, []);

  return (
    <div>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 10 }}>
        {SERIES.map(s => (
          <div key={s.key} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10.5, color: 'var(--text-2)' }}>
            <div style={{ width: 22, height: 2.5, background: s.color, borderRadius: 3 }} />
            {s.label}
          </div>
        ))}
      </div>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ display: 'block', overflow: 'visible' }}>
        <defs>
          {data.map(s => (
            <linearGradient key={s.key} id={`ag-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity=".18" />
              <stop offset="100%" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
        {yTicks.map(v => (
          <g key={v}>
            <line x1={PAD.l} x2={W - PAD.r} y1={toY(v)} y2={toY(v)} stroke="rgba(255,255,255,.04)" strokeWidth=".8" />
            <text x={PAD.l - 5} y={toY(v) + 4} textAnchor="end" fontSize="9" fill="rgba(255,255,255,.28)">{fmtK(v)}</text>
          </g>
        ))}
        {MONTHS.map((m, i) => (
          <text key={m} x={toX(i)} y={H - 6} textAnchor="middle" fontSize="8.5" fill="rgba(255,255,255,.26)">{m}</text>
        ))}
        {data.map(s => (
          <g key={s.key}>
            <path d={area(s.monthly)} fill={`url(#ag-${s.key})`} style={{ transition: 'opacity .8s', opacity: animated ? 1 : 0 }} />
            <polyline
              points={pts(s.monthly)}
              fill="none" stroke={s.color} strokeWidth="1.8"
              strokeLinecap="round" strokeLinejoin="round"
              strokeDasharray="1800" strokeDashoffset={animated ? 0 : 1800}
              style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(.4,0,.2,1)' }}
            />
            {s.monthly.map((v, i) => v > 0 ? (
              <circle key={i} cx={toX(i)} cy={toY(v)} r="2.5" fill={s.color}
                style={{ transition: `opacity .4s ${0.3 + i * 0.05}s`, opacity: animated ? 1 : 0 }} />
            ) : null)}
          </g>
        ))}
      </svg>
    </div>
  );
}

/* --- Fleet Cost KPI Card --- */
function CostKPICard({ label, value, sub, icon, color, trend, trendVal }) {
  const colorMap = {
    green:  { bg: 'rgba(34,197,94,.1)',   icon: '#22c55e' },
    blue:   { bg: 'rgba(59,130,246,.1)',  icon: '#3b82f6' },
    orange: { bg: 'rgba(249,115,22,.1)',  icon: '#f97316' },
    red:    { bg: 'rgba(239,68,68,.1)',   icon: '#ef4444' },
    purple: { bg: 'rgba(168,85,247,.1)',  icon: '#a855f7' },
  };
  const c = colorMap[color] || colorMap.blue;
  return (
    <div className="kpi-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>{label}</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-1)', letterSpacing: '-0.5px' }}>{value}</div>
          {sub && <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 3 }}>{sub}</div>}
        </div>
        <div style={{ width: 36, height: 36, borderRadius: 9, background: c.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          {React.cloneElement(icon, { style: { width: 17, height: 17, color: c.icon }, strokeWidth: 2 })}
        </div>
      </div>
      {trendVal !== undefined && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11 }}>
          {trend === 'up'
            ? <TrendUpIcon style={{ width: 12, height: 12, color: '#ef4444' }} strokeWidth={2.5} />
            : <TrendDnIcon style={{ width: 12, height: 12, color: '#22c55e' }} strokeWidth={2.5} />}
          <span style={{ color: trend === 'up' ? '#ef4444' : '#22c55e', fontWeight: 600 }}>{trendVal}</span>
          <span style={{ color: 'var(--text-3)' }}>vs last month</span>
        </div>
      )}
    </div>
  );
}

/* --- Deviation Badge --- */
function DevBadge({ planned, actual }) {
  if (actual == null) return <span style={{ color: 'var(--text-3)', fontSize: 11 }}>—</span>;
  const diff = actual - planned;
  if (diff === 0) return <span style={{ color: 'var(--text-3)', fontSize: 11 }}>± 0 km</span>;
  const isOver = diff > 0;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 3,
      padding: '2px 7px', borderRadius: 5,
      background: isOver ? 'rgba(239,68,68,.1)' : 'rgba(34,197,94,.1)',
      color: isOver ? '#ef4444' : '#22c55e',
      fontWeight: 600, fontSize: 11
    }}>
      {isOver ? '▲' : '▼'} {isOver ? '+' : ''}{diff.toFixed(1)} km
    </span>
  );
}

/* --- Export CSV --- */
function exportCSV(rows) {
  const header = ['Trip #','Vehicle','Driver','Source','Destination','Planned (km)','Actual (km)','Variation (km)','Payload (kg)','Cargo Type','Status','Date'];
  const escape = v => `"${String(v).replace(/"/g, '""')}"`;
  const csvRows = [header.join(','), ...rows.map(r => [
    escape(r.tripNum), escape(r.vehicle), escape(r.driver),
    escape(r.source), escape(r.dest),
    r.planned, r.actual != null ? r.actual : '',
    r.actual != null ? (r.actual - r.planned).toFixed(1) : '',
    r.payload, escape(r.cargoType), escape(r.status), escape(r.date)
  ].join(','))];
  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `deviation_audit_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/* --- MAIN ANALYTICS DASHBOARD --- */
export default function AnalyticsDashboard({ vehicles, drivers, trips, maintenance, expenses, setActiveTab }) {
  const approvedExpenses = expenses.filter(e => e.status === 'Approved');
  const totalFleetCost   = approvedExpenses.reduce((s, e) => s + (e.amount || 0), 0);
  const totalKm          = trips.filter(t => t.status === 'Completed').reduce((s, t) => s + (t.actualDistance != null ? t.actualDistance : (t.distance || 0)), 0);
  const costPerKm        = totalKm > 0 ? totalFleetCost / totalKm : 0;
  const overdueVehicles  = vehicles.filter(v => v.odometer >= (v.nextMaintenanceOdometer || Infinity)).length;
  const suspiciousFuel   = expenses.filter(e => e.fuelDetails && e.fuelDetails.suspicious).length;
  const assetRisk        = overdueVehicles + suspiciousFuel;
  const catTotal = cat => approvedExpenses.filter(e => e.category === cat).reduce((s, e) => s + e.amount, 0);
  const fuelTotal     = catTotal('Fuel');
  const maintTotal    = catTotal('Maintenance');
  const overheadTotal = catTotal('Misc') + catTotal('Parking');
  const incidentTotal = catTotal('Meal');
  const routeTotal    = catTotal('Toll');
  const now = new Date();
  const thisMonth = now.getMonth(), lastMonth = (thisMonth + 11) % 12;
  const thisMonthCost = approvedExpenses.filter(e => new Date(e.date).getMonth() === thisMonth).reduce((s, e) => s + e.amount, 0);
  const lastMonthCost = approvedExpenses.filter(e => new Date(e.date).getMonth() === lastMonth).reduce((s, e) => s + e.amount, 0);
  const momDiff = lastMonthCost > 0 ? (((thisMonthCost - lastMonthCost) / lastMonthCost) * 100).toFixed(1) : null;

  const auditRows = trips.map((t, idx) => ({
    tripNum:   `TRIP-${String(trips.length - idx).padStart(3, '0')}`,
    _id:       t._id,
    vehicle:   (t.vehicle && (t.vehicle.plateNumber || t.vehicle.model)) || 'Unassigned',
    driver:    (t.driver && t.driver.name) || 'Unassigned',
    source:    t.startLocation,
    dest:      t.destination,
    planned:   t.distance,
    actual:    t.actualDistance != null ? t.actualDistance : null,
    payload:   t.cargoWeight || 0,
    cargoType: t.cargoType || 'General Cargo',
    status:    t.status,
    date:      t.startTime ? new Date(t.startTime).toLocaleDateString() : new Date(t.createdAt).toLocaleDateString()
  }));

  const [auditFilter, setAuditFilter] = useState('all');
  const filteredAudit = auditFilter === 'all' ? auditRows : auditRows.filter(r => r.status.toLowerCase() === auditFilter);
  const fmt$ = v => v >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${Math.round(v)}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* ── Section Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-1)' }}>Fleet Analytics</h2>
          <p style={{ fontSize: 12.5, color: 'var(--text-3)', marginTop: 3 }}>
            Total fleet cost breakdown, operational expenditure trends, and route deviation audit.
          </p>
        </div>
        <button className="btn btn-secondary" style={{ fontSize: 11, padding: '6px 12px' }} onClick={() => setActiveTab('expenses')}>
          View Expenses
        </button>
      </div>

      {/* ── KPI Row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14 }}>
        <CostKPICard
          label="Total Fleet Cost" value={fmt$(totalFleetCost)} sub={`${approvedExpenses.length} approved expenses`}
          icon={<DollarIcon />} color="green"
          trend={momDiff != null ? (Number(momDiff) > 0 ? 'up' : 'down') : undefined}
          trendVal={momDiff != null ? `${Number(momDiff) > 0 ? '+' : ''}${momDiff}%` : undefined}
        />
        <CostKPICard
          label="Cost per Kilometre" value={totalKm > 0 ? `$${costPerKm.toFixed(2)}/km` : '—'}
          sub={`${totalKm.toLocaleString()} km aggregate distance`}
          icon={<RouteIcon />} color="blue"
        />
        <CostKPICard
          label="Fleet Asset Risk" value={assetRisk === 0 ? 'None' : String(assetRisk)}
          sub={`${overdueVehicles} overdue · ${suspiciousFuel} fraud flags`}
          icon={<ShieldIcon />} color={assetRisk > 0 ? 'red' : 'green'}
        />
        <CostKPICard label="Fuel OpEx"        value={fmt$(fuelTotal)}     sub="Approved fuel expenses"   icon={<ZapIcon />}      color="orange" />
        <CostKPICard label="Maintenance OpEx" value={fmt$(maintTotal)}    sub="Service & repair costs"   icon={<ShieldIcon />}   color="red"    />
        <CostKPICard label="Overhead + Route" value={fmt$(overheadTotal + routeTotal + incidentTotal)} sub="Misc · Toll · Parking · Meal" icon={<TrendUpIcon />} color="purple" />
      </div>

      {/* ── OpEx Breakdown Line Chart ── */}
      <div className="glass-card">
        <div className="card-header">
          <div className="card-header-left">
            <h2>Operational Expenditure Breakdown</h2>
            <p>Monthly spend trends per category — real increments &amp; decrements per line</p>
          </div>
        </div>
        {expenses.length === 0 ? (
          <div className="empty-state" style={{ padding: '30px 0' }}>
            <DollarIcon style={{ width: 28, height: 28, opacity: .3 }} />
            <p>No expense data yet.</p>
          </div>
        ) : (
          <OpExLineChart expenses={expenses} />
        )}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
          {[
            { label: 'Fuel',        value: fuelTotal,                          color: '#f97316' },
            { label: 'Maintenance', value: maintTotal,                         color: '#ef4444' },
            { label: 'Overhead',    value: overheadTotal,                      color: '#a855f7' },
            { label: 'Incidental',  value: incidentTotal,                      color: '#eab308' },
            { label: 'Route/Toll',  value: routeTotal,                         color: '#3b82f6' },
          ].map(item => (
            <div key={item.label} style={{ flex: '1 1 120px', padding: '10px 14px', borderRadius: 8, background: 'var(--bg-card-hover)', border: `1px solid ${item.color}22`, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <div style={{ fontSize: 10, color: item.color, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{item.label}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-1)' }}>{fmt$(item.value)}</div>
              <div style={{ fontSize: 10, color: 'var(--text-3)' }}>{totalFleetCost > 0 ? ((item.value / totalFleetCost) * 100).toFixed(1) : 0}% of total</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Route Plan Deviation Audit ── */}
      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 700 }}>Route Plan Deviation Audit</h3>
            <p style={{ fontSize: 11.5, color: 'var(--text-3)', marginTop: 2 }}>Planned vs actual distance per trip — variation log and net payload weight</p>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <select className="filter-select" value={auditFilter} onChange={e => setAuditFilter(e.target.value)} style={{ fontSize: 11 }}>
              <option value="all">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="dispatched">Dispatched</option>
              <option value="draft">Draft</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <button
              className="btn btn-secondary"
              style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, padding: '6px 12px' }}
              onClick={() => exportCSV(filteredAudit)}
            >
              <DownloadIcon style={{ width: 13, height: 13 }} />
              Export Audit Sheet
            </button>
          </div>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Trip #</th>
                <th>Vehicle</th>
                <th>Driver</th>
                <th>Route</th>
                <th>Planned (km)</th>
                <th>Actual (km)</th>
                <th>Variation</th>
                <th>Payload (kg)</th>
                <th>Cargo Type</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredAudit.length === 0 ? (
                <tr>
                  <td colSpan="11" style={{ textAlign: 'center', padding: '32px', color: 'var(--text-3)' }}>
                    No trips found.
                  </td>
                </tr>
              ) : (
                filteredAudit.map(r => (
                  <tr key={r._id}>
                    <td><code style={{ fontSize: 11, color: 'var(--text-2)', fontWeight: 700 }}>{r.tripNum}</code></td>
                    <td><span style={{ fontWeight: 600, color: 'var(--text-1)' }}>{r.vehicle}</span></td>
                    <td><span style={{ color: 'var(--text-2)' }}>{r.driver}</span></td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-1)' }}>{r.source}</span>
                        <span style={{ fontSize: 10, color: 'var(--text-3)' }}>→ {r.dest}</span>
                      </div>
                    </td>
                    <td><span style={{ fontWeight: 600, color: 'var(--text-1)' }}>{r.planned != null ? r.planned.toLocaleString() : '—'}</span></td>
                    <td>
                      {r.actual != null
                        ? <span style={{ fontWeight: 600, color: 'var(--text-1)' }}>{r.actual.toLocaleString()}</span>
                        : <span style={{ color: 'var(--text-3)', fontSize: 11 }}>—</span>}
                    </td>
                    <td><DevBadge planned={r.planned} actual={r.actual} /></td>
                    <td><span style={{ fontWeight: 600, color: 'var(--text-2)' }}>{(r.payload || 0).toLocaleString()}</span></td>
                    <td><span style={{ fontSize: 11.5, color: 'var(--text-3)' }}>{r.cargoType}</span></td>
                    <td><span className={`badge ${r.status.toLowerCase()}`} style={{ textTransform: 'capitalize', fontSize: 10 }}>{r.status}</span></td>
                    <td><span style={{ fontSize: 11, color: 'var(--text-3)' }}>{r.date}</span></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {filteredAudit.length > 0 && (() => {
          const completed      = filteredAudit.filter(r => r.status === 'Completed' && r.actual != null);
          const totalVariation = completed.reduce((s, r) => s + (r.actual - r.planned), 0);
          const overDev        = completed.filter(r => r.actual > r.planned).length;
          const underDev       = completed.filter(r => r.actual < r.planned).length;
          const totalPayload   = filteredAudit.reduce((s, r) => s + (r.payload || 0), 0);
          return (
            <div style={{ padding: '12px 22px', borderTop: '1px solid var(--border)', display: 'flex', gap: 24, flexWrap: 'wrap', background: 'var(--bg-card-hover)' }}>
              {[
                { label: 'Net Variation',  val: `${totalVariation >= 0 ? '+' : ''}${totalVariation.toFixed(1)} km`, color: totalVariation > 0 ? '#ef4444' : totalVariation < 0 ? '#22c55e' : 'var(--text-2)' },
                { label: 'Over-Route',     val: `${overDev} trips`,  color: overDev > 0 ? '#ef4444' : 'var(--text-2)' },
                { label: 'Under-Route',    val: `${underDev} trips`, color: underDev > 0 ? '#22c55e' : 'var(--text-2)' },
                { label: 'Total Payload',  val: `${totalPayload.toLocaleString()} kg`, color: 'var(--text-1)' },
                { label: 'Total Trips',    val: String(filteredAudit.length), color: 'var(--text-1)' },
              ].map(s => (
                <div key={s.label} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <div style={{ fontSize: 10, color: 'var(--text-3)', textTransform: 'uppercase', fontWeight: 600 }}>{s.label}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: s.color }}>{s.val}</div>
                </div>
              ))}
            </div>
          );
        })()}
      </div>
    </div>
  );
}
