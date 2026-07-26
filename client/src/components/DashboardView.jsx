import React from 'react';

/* ── Mini SVG helpers ── */
const Ico = ({ children, ...p }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" {...p}>
    {children}
  </svg>
);

function VehicleIcon(props) {
  return <Ico {...props}><rect x="1" y="3" width="15" height="13" rx="2"/><path d="M16 8h4l3 5v3h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></Ico>;
}
function CheckSquareIcon(props) {
  return <Ico {...props}><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></Ico>;
}
function WrenchIcon(props) {
  return <Ico {...props}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></Ico>;
}
function ClockIcon(props) {
  return <Ico {...props}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></Ico>;
}
function UsersIcon(props) {
  return <Ico {...props}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></Ico>;
}
function DollarIcon(props) {
  return <Ico {...props}><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></Ico>;
}
function TrendingIcon(props) {
  return <Ico {...props}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></Ico>;
}
function AlertTriIcon(props) {
  return <Ico {...props}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></Ico>;
}
function CheckCircleIcon(props) {
  return <Ico {...props}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></Ico>;
}
function ExternalLinkIcon(props) {
  return <Ico {...props}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></Ico>;
}
function StarIcon(props) {
  return <Ico {...props}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></Ico>;
}

/* ── Trip Volume Trend Chart ── */
function TripVolumeChart({ trips }) {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const dispatched = new Array(12).fill(0);
  const completed = new Array(12).fill(0);

  trips.forEach(t => {
    const d = new Date(t.startTime || t.createdAt);
    const m = d.getMonth();
    if (!isNaN(m)) {
      if (t.status === 'Dispatched' || t.status === 'Completed') dispatched[m]++;
      if (t.status === 'Completed') completed[m]++;
    }
  });

  const W = 540; const H = 140; const PAD = { t: 10, r: 10, b: 30, l: 28 };
  const chartW = W - PAD.l - PAD.r;
  const chartH = H - PAD.t - PAD.b;
  const maxVal = Math.max(...dispatched, ...completed, 1);

  const toX = (i) => PAD.l + (i / 11) * chartW;
  const toY = (v) => PAD.t + chartH - (v / maxVal) * chartH;

  const polyPoints = (arr) => arr.map((v, i) => `${toX(i)},${toY(v)}`).join(' ');
  const areaPath = (arr) => {
    const pts = arr.map((v, i) => `${toX(i)},${toY(v)}`).join(' L ');
    return `M ${toX(0)},${toY(arr[0])} L ${pts} L ${toX(11)},${H - PAD.b} L ${toX(0)},${H - PAD.b} Z`;
  };

  const yTicks = [0, Math.round(maxVal / 2), maxVal];

  return (
    <div style={{ position: 'relative' }}>
      <div style={{ display: 'flex', gap: 14, justifyContent: 'flex-end', marginBottom: 8 }}>
        {[['#22c55e','Dispatched'],['#3b82f6','Completed']].map(([c,l]) => (
          <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-3)' }}>
            <div style={{ width: 20, height: 2, background: c, borderRadius: 2 }} /> {l}
          </div>
        ))}
      </div>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ display: 'block' }}>
        <defs>
          <linearGradient id="gd" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22c55e" stopOpacity=".25"/>
            <stop offset="100%" stopColor="#22c55e" stopOpacity="0"/>
          </linearGradient>
          <linearGradient id="gb" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity=".2"/>
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0"/>
          </linearGradient>
        </defs>
        {/* Grid */}
        {yTicks.map(v => (
          <g key={v}>
            <line x1={PAD.l} x2={W - PAD.r} y1={toY(v)} y2={toY(v)} stroke="rgba(255,255,255,.05)" strokeWidth=".8"/>
            <text x={PAD.l - 5} y={toY(v) + 4} textAnchor="end" fontSize="9" fill="rgba(255,255,255,.3)">{v}</text>
          </g>
        ))}
        {months.map((m, i) => (
          <text key={m} x={toX(i)} y={H - 6} textAnchor="middle" fontSize="9" fill="rgba(255,255,255,.3)">{m}</text>
        ))}
        {/* Areas */}
        <path d={areaPath(dispatched)} fill="url(#gd)"/>
        <path d={areaPath(completed)} fill="url(#gb)"/>
        {/* Lines */}
        <polyline points={polyPoints(dispatched)} fill="none" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <polyline points={polyPoints(completed)} fill="none" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
  );
}

/* ── Vehicle Status Bars ── */
function VehicleStatusBars({ vehicles }) {
  const total = vehicles.length || 1;
  const groups = [
    { label: 'Available', count: vehicles.filter(v => v.status === 'Available').length, color: '#22c55e' },
    { label: 'On Trip',   count: vehicles.filter(v => v.status === 'Active' || v.status === 'On Trip').length, color: '#3b82f6' },
    { label: 'In Shop',   count: vehicles.filter(v => v.status === 'In Maintenance').length, color: '#f59e0b' },
    { label: 'Retired',   count: vehicles.filter(v => v.status === 'Out of Service').length, color: '#ef4444' },
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {groups.map(g => (
        <div key={g.label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 12, color: 'var(--text-2)', width: 74, flexShrink: 0 }}>{g.label}</span>
          <div style={{ flex: 1, height: 5, background: 'var(--border)', borderRadius: 9999, overflow: 'hidden' }}>
            <div style={{ width: `${(g.count / total) * 100}%`, height: '100%', background: g.color, borderRadius: 9999, transition: 'width .6s' }} />
          </div>
          <span style={{ fontSize: 11.5, color: 'var(--text-1)', fontWeight: 600, width: 12, textAlign: 'right' }}>{g.count}</span>
          <span style={{ fontSize: 10.5, color: 'var(--text-3)', width: 38, textAlign: 'right' }}>{((g.count / total) * 100).toFixed(1)}%</span>
        </div>
      ))}
      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10, display: 'flex', justifyContent: 'space-between', marginTop: 2 }}>
        <span style={{ fontSize: 11, color: 'var(--text-3)' }}>Total Fleet Size</span>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-1)' }}>{vehicles.length} Vehicles</span>
      </div>
    </div>
  );
}

/* ── Recent Trips ── */
function RecentTrips({ trips, setActiveTab }) {
  const recent = [...trips].sort((a, b) => new Date(b.startTime || b.createdAt) - new Date(a.startTime || a.createdAt)).slice(0, 4);

  if (recent.length === 0) return (
    <div className="empty-state" style={{ padding: '24px 0' }}>
      <ClockIcon style={{ width: 28, height: 28, opacity: .3 }} />
      <p>No trips yet. Dispatch a trip to see it here.</p>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {recent.map(t => (
        <div key={t._id} style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '9px 12px', background: 'var(--bg-card-hover)',
          borderRadius: 8, border: '1px solid var(--border)'
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: 7, background: 'var(--blue-bg)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0
          }}>
            <ClockIcon style={{ width: 13, height: 13, color: '#3b82f6' }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {t.startLocation} → {t.destination}
            </div>
            <div style={{ fontSize: 10.5, color: 'var(--text-3)', marginTop: 1 }}>
              {t.driver?.name || 'Unassigned'} · {t.startTime ? new Date(t.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
            </div>
          </div>
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-1)' }}>{t.distance} mi</div>
            <span className={`badge ${t.status ? t.status.toLowerCase() : 'pending'}`} style={{ fontSize: 9.5, textTransform: 'capitalize' }}>
              {t.status}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Top Drivers ── */
function TopDrivers({ drivers, trips }) {
  const driverStats = drivers.map(d => {
    const dTrips = trips.filter(t => t.driver?._id === d._id || t.driver === d._id);
    const completed = dTrips.filter(t => t.status === 'Completed').length;
    return { ...d, tripCount: dTrips.length, completed };
  }).sort((a, b) => b.completed - a.completed).slice(0, 4);

  if (driverStats.length === 0) return (
    <div className="empty-state" style={{ padding: '24px 0' }}>
      <UsersIcon style={{ width: 28, height: 28, opacity: .3 }} />
      <p>No drivers yet.</p>
    </div>
  );

  const colors = ['#22c55e', '#3b82f6', '#f59e0b', '#a855f7'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {driverStats.map((d, i) => (
        <div key={d._id} style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '9px 12px', background: 'var(--bg-card-hover)',
          borderRadius: 8, border: '1px solid var(--border)'
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: colors[i] + '22',
            border: `2px solid ${colors[i]}44`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, fontWeight: 700, color: colors[i], flexShrink: 0
          }}>
            {d.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2)}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-1)' }}>{d.name}</span>
              {d.vehicleCategory && (
                <span style={{
                  fontSize: 9.5,
                  padding: '1px 5px',
                  background: 'rgba(59,130,246,.12)',
                  color: '#60a5fa',
                  borderRadius: 4,
                  fontWeight: 600
                }}>
                  {d.vehicleCategory}
                </span>
              )}
            </div>
            <div style={{ fontSize: 10.5, color: 'var(--text-3)', marginTop: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
              <span>{d.completed} trips completed</span>
              {d.contactNumber && (
                <a href={`tel:${d.contactNumber}`} style={{
                  color: 'var(--accent)',
                  fontSize: 10.5,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 3,
                  fontWeight: 500,
                  marginTop: 1
                }} title={`Call ${d.name}`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 10, height: 10 }}>
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                  </svg>
                  {d.contactNumber}
                </a>
              )}
            </div>
          </div>
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: colors[i] }}>
              {d.tripCount > 0 ? Math.round((d.completed / d.tripCount) * 100) : 100}% Safety
            </div>
            <span className={`badge ${d.status === 'On Duty' ? 'on-duty' : d.status === 'Available' ? 'available' : 'off-duty'}`} style={{ fontSize: 9.5 }}>
              {d.status}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── MAIN DASHBOARD ── */
export default function DashboardView({ vehicles, drivers, trips, maintenance, expenses, setActiveTab }) {
  const activeVehicles   = vehicles.filter(v => v.status === 'Active' || v.status === 'Available').length;
  const availableVehicles = vehicles.filter(v => v.status === 'Available').length;
  const inMaintenance    = vehicles.filter(v => v.status === 'In Maintenance').length;
  const activeTrips      = trips.filter(t => t.status === 'Dispatched').length;
  const pendingTrips     = trips.filter(t => t.status === 'Draft').length;
  const onDutyDrivers    = drivers.filter(d => d.status === 'On Duty').length;
  const utilization      = vehicles.length > 0
    ? ((activeVehicles / vehicles.length) * 100).toFixed(1)
    : 0;

  // Alerts
  const alerts = [];
  const today = new Date();
  drivers.forEach(d => {
    const expiry = new Date(d.licenseExpiryDate);
    if (expiry < today) {
      alerts.push({ id: `lic-${d._id}`, type: 'danger', title: 'Expired License', message: `${d.name}'s license expired ${expiry.toLocaleDateString()}.` });
    } else if ((expiry - today) / 86400000 <= 30) {
      alerts.push({ id: `liw-${d._id}`, type: 'warning', title: 'License Expiring', message: `${d.name}'s license expires in ${Math.ceil((expiry - today) / 86400000)} days.` });
    }
  });
  vehicles.forEach(v => {
    if (v.odometer >= (v.nextMaintenanceOdometer || Infinity)) {
      alerts.push({ id: `ov-${v._id}`, type: 'danger', title: 'Maintenance Overdue', message: `${v.plateNumber} is overdue for service.` });
    }
  });
  expenses.forEach(e => {
    if (e.fuelDetails?.suspicious) {
      alerts.push({ id: `fr-${e._id}`, type: 'danger', title: 'Fuel Fraud Alert', message: `Suspicious fuel log for ${e.vehicle?.plateNumber || 'unknown'}.` });
    }
  });

  const KPIs = [
    { label: 'Active Vehicles',   value: activeVehicles,   icon: <VehicleIcon />,    color: 'blue',   tab: 'vehicles' },
    { label: 'Available Vehicles',value: availableVehicles, icon: <CheckSquareIcon />,color: 'green',  tab: 'vehicles' },
    { label: 'In Maintenance',    value: inMaintenance,    icon: <WrenchIcon />,     color: 'yellow', tab: 'maintenance' },
    { label: 'Active Trips',      value: activeTrips,      icon: <ClockIcon />,      color: 'blue',   tab: 'trips' },
    { label: 'Pending Trips',     value: pendingTrips,     icon: <ClockIcon />,      color: 'orange', tab: 'trips' },
    { label: 'Drivers on Duty',   value: onDutyDrivers,    icon: <UsersIcon />,      color: 'purple', tab: 'drivers' },
    { label: 'Utilization (%)',   value: `${utilization}%`,icon: <TrendingIcon />,   color: 'green',  tab: null },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Filter Bar */}
      <div className="filter-bar">
        <span className="filter-label">Filters</span>
        {['Vehicle Type','Status','Region'].map(f => (
          <select key={f} className="filter-select">
            <option>{f}: All</option>
          </select>
        ))}
      </div>

      {/* KPI Row */}
      <div className="kpi-grid">
        {KPIs.map(k => (
          <div
            key={k.label}
            className="kpi-card"
            onClick={k.tab ? () => setActiveTab(k.tab) : undefined}
            style={{ cursor: k.tab ? 'pointer' : 'default' }}
          >
            <div className="kpi-top">
              <span className="kpi-label">{k.label}</span>
              <div className={`kpi-icon ${k.color}`}>{k.icon}</div>
            </div>
            <div className="kpi-value">{k.value}</div>
          </div>
        ))}
      </div>

      {/* Main Charts Row */}
      <div className="analytics-grid">
        {/* Trip Volume Trend */}
        <div className="glass-card">
          <div className="card-header">
            <div className="card-header-left">
              <h2>Trip Volume Trend</h2>
              <p>Dispatched vs Completed monthly trips</p>
            </div>
          </div>
          {trips.length === 0 ? (
            <div className="empty-state" style={{ padding: '30px 0' }}>
              <TrendingIcon style={{ width: 28, height: 28, opacity: .3 }} />
              <p>No trip data yet. Dispatch your first trip.</p>
            </div>
          ) : (
            <TripVolumeChart trips={trips} />
          )}
        </div>

        {/* Vehicle Status */}
        <div className="glass-card">
          <div className="card-header">
            <div className="card-header-left">
              <h2>Vehicle Status</h2>
              <p>Fleet distribution statistics</p>
            </div>
          </div>
          {vehicles.length === 0 ? (
            <div className="empty-state" style={{ padding: '20px 0' }}>
              <VehicleIcon style={{ width: 28, height: 28, opacity: .3 }} />
              <p>No vehicles in fleet yet.</p>
            </div>
          ) : (
            <VehicleStatusBars vehicles={vehicles} />
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="two-col-grid">
        {/* Recent Trips */}
        <div className="glass-card">
          <div className="card-header">
            <div className="card-header-left">
              <h2>Recent Trips</h2>
              <p>Latest transit activities</p>
            </div>
            <button
              className="btn btn-ghost"
              style={{ fontSize: 11, padding: '4px 8px', gap: 4 }}
              onClick={() => setActiveTab('trips')}
            >
              View all <ExternalLinkIcon style={{ width: 11, height: 11 }} />
            </button>
          </div>
          <RecentTrips trips={trips} setActiveTab={setActiveTab} />
        </div>

        {/* Top Drivers + Alerts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="glass-card">
            <div className="card-header">
              <div className="card-header-left">
                <h2>Top Drivers</h2>
                <p>Leaders by performance & safety</p>
              </div>
              <StarIcon style={{ width: 14, height: 14, color: '#f59e0b' }} />
            </div>
            <TopDrivers drivers={drivers} trips={trips} />
          </div>

          {/* Alerts */}
          {alerts.length > 0 && (
            <div className="glass-card">
              <div className="card-header">
                <div className="card-header-left">
                  <h2>Compliance Alerts</h2>
                  <p>{alerts.length} active issue{alerts.length > 1 ? 's' : ''}</p>
                </div>
                <AlertTriIcon style={{ width: 14, height: 14, color: '#ef4444' }} />
              </div>
              <div className="alerts-list" style={{ maxHeight: 180 }}>
                {alerts.map(a => (
                  <div key={a.id} className={`alert-item ${a.type}`}>
                    <AlertTriIcon />
                    <div className="alert-item-content">
                      <h4>{a.title}</h4>
                      <p>{a.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {alerts.length === 0 && (
            <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px' }}>
              <CheckCircleIcon style={{ width: 18, height: 18, color: '#22c55e', flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-1)' }}>All Systems Compliant</div>
                <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>No active alerts in your fleet.</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
