import React, { useState, useEffect } from 'react';
import AuthPage from './components/AuthPage';
import DashboardView from './components/DashboardView';
import VehiclesView from './components/VehiclesView';
import DriversView from './components/DriversView';
import TripsView from './components/TripsView';
import MaintenanceView from './components/MaintenanceView';
import ExpensesView from './components/ExpensesView';
import Toast from './components/Toast';
import AICopilotView from './components/AICopilotView';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import SettingsView from './components/SettingsView';

/* ============================================================
   INLINE SVG ICONS for Sidebar
   ============================================================ */
const Icon = ({ d, ...props }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d={d} />
  </svg>
);

const DashboardIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
    <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
  </svg>
);
const FleetIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="1" y="3" width="15" height="13" rx="2"/><path d="M16 8h4l3 5v3h-7V8z"/>
    <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
  </svg>
);
const DriversIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);
const TripsIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>
);
const MaintenanceIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
  </svg>
);
const ExpensesIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="12" y1="1" x2="12" y2="23"/>
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
  </svg>
);
const AnalyticsIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="18" y1="20" x2="18" y2="10"/>
    <line x1="12" y1="20" x2="12" y2="4"/>
    <line x1="6" y1="20" x2="6" y2="14"/>
  </svg>
);
const AIIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/>
    <circle cx="7.5" cy="14.5" r="1.5"/><circle cx="16.5" cy="14.5" r="1.5"/>
  </svg>
);
const SettingsIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M19.07 19.07l-1.41-1.41M4.93 19.07l1.41-1.41M12 2v2M12 20v2M2 12h2M20 12h2"/>
  </svg>
);
const BoltIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
  </svg>
);
const LogoutIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
    <polyline points="16 17 21 12 16 7"/>
    <line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);
const BellIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
    <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
  </svg>
);
const SearchIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);
const CalendarIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);

/* ============================================================
   NAV CONFIG
   ============================================================ */
const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', Icon: DashboardIcon },
  { id: 'vehicles',  label: 'Fleet',     Icon: FleetIcon },
  { id: 'drivers',   label: 'Drivers',   Icon: DriversIcon },
  { id: 'trips',     label: 'Trips',     Icon: TripsIcon },
  { id: 'maintenance', label: 'Maintenance', Icon: MaintenanceIcon },
  { id: 'expenses',  label: 'Fuel & Expense', Icon: ExpensesIcon },
];

const NAV_BOTTOM = [
  { id: 'ai',       label: 'AI Copilot',  Icon: AIIcon },
  { id: 'analytics',label: 'Analytics',   Icon: AnalyticsIcon },
  { id: 'settings', label: 'Settings',    Icon: SettingsIcon },
];

/* ============================================================
   HELPERS
   ============================================================ */
function getInitials(name = '') {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

function getUserFromStorage() {
  try {
    const u = localStorage.getItem('transit_user');
    return u ? JSON.parse(u) : null;
  } catch { return null; }
}

function getTokenFromStorage() {
  return localStorage.getItem('transit_token') || sessionStorage.getItem('transit_token') || null;
}

/* ============================================================
   MAIN APP
   ============================================================ */
export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getUserFromStorage());
  const [token, setToken] = useState(() => getTokenFromStorage());
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  // Data state
  const [vehicles,    setVehicles]    = useState([]);
  const [drivers,     setDrivers]     = useState([]);
  const [trips,       setTrips]       = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [expenses,    setExpenses]    = useState([]);

  // Toasts
  const [toasts, setToasts] = useState([]);

  const isAuthenticated = !!(currentUser && token);

  // Define logout FIRST so the token-validation effect can call it safely
  const handleLogout = () => {
    // Clear every storage key we might have written
    localStorage.removeItem('transit_token');
    localStorage.removeItem('transit_user');
    sessionStorage.removeItem('transit_token');
    // Reset all React state — this forces the auth gate to show
    setCurrentUser(null);
    setToken(null);
    setVehicles([]);
    setDrivers([]);
    setTrips([]);
    setMaintenance([]);
    setExpenses([]);
    setActiveTab('dashboard');
  };

  const handleAuthSuccess = (user, tok) => {
    setCurrentUser(user);
    setToken(tok);
    setActiveTab('dashboard');
  };

  const updateUserContext = (user, tok) => {
    setCurrentUser(user);
    if (tok) {
      setToken(tok);
      localStorage.setItem('transit_token', tok);
    }
    localStorage.setItem('transit_user', JSON.stringify(user));
  };

  // Validate stored token on page load
  useEffect(() => {
    if (!token) return;
    fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => {
        if (!r.ok) { handleLogout(); return null; }
        return r.json();
      })
      .then(d => {
        if (!d) return;
        if (d.user) {
          setCurrentUser(d.user);
          localStorage.setItem('transit_user', JSON.stringify(d.user));
        } else {
          handleLogout();
        }
      })
      .catch(() => {
        // Network error on startup — keep the stored session, don't log out
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch data whenever auth state changes
  useEffect(() => {
    if (isAuthenticated) fetchData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  });

  const fetchData = async () => {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const [vRes, dRes, tRes, mRes, eRes] = await Promise.all([
        fetch('/api/vehicles',   { headers }),
        fetch('/api/drivers',    { headers }),
        fetch('/api/trips',      { headers }),
        fetch('/api/maintenance',{ headers }),
        fetch('/api/expenses',   { headers })
      ]);

      const safeJson = async (res) => {
        try { return await res.json(); } catch { return []; }
      };

      const [vData, dData, tData, mData, eData] = await Promise.all([
        safeJson(vRes), safeJson(dRes), safeJson(tRes),
        safeJson(mRes), safeJson(eRes)
      ]);

      setVehicles(Array.isArray(vData) ? vData : []);
      setDrivers(Array.isArray(dData) ? dData : []);
      setTrips(Array.isArray(tData) ? tData : []);
      setMaintenance(Array.isArray(mData) ? mData : []);
      setExpenses(Array.isArray(eData) ? eData : []);
    } catch {
      showToast('Cannot reach server. Ensure the backend is running.', 'danger');
    }
  };

  /* ============================================================
     TOAST HELPERS
     ============================================================ */
  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), 4500);
  };
  const removeToast = (id) => setToasts(prev => prev.filter(t => t.id !== id));

  /* ============================================================
     API HANDLERS
     ============================================================ */
  const addVehicle = async (payload) => {
    try {
      const res = await fetch('/api/vehicles', { method: 'POST', headers: authHeaders(), body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) { showToast(data.message || 'Error adding vehicle.', 'danger'); return false; }
      showToast(`Vehicle ${data.plateNumber || data.registrationNumber} registered.`, 'success');
      setVehicles(prev => [data, ...prev]); return true;
    } catch { showToast('API connection error.', 'danger'); return false; }
  };

  const addDriver = async (payload) => {
    try {
      const res = await fetch('/api/drivers', { method: 'POST', headers: authHeaders(), body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) { showToast(data.message || 'Error registering driver.', 'danger'); return false; }
      showToast(`Driver ${data.name} added successfully.`, 'success');
      setDrivers(prev => [data, ...prev]); return true;
    } catch { showToast('API connection error.', 'danger'); return false; }
  };

  const updateVehicle = async (id, payload) => {
    try {
      const res = await fetch(`/api/vehicles/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) { showToast(data.message || 'Error updating vehicle.', 'danger'); return false; }
      showToast(`Vehicle ${data.plateNumber} updated.`, 'success');
      fetchData(); return true;
    } catch { showToast('API connection error.', 'danger'); return false; }
  };

  const deleteVehicle = async (id) => {
    try {
      const res = await fetch(`/api/vehicles/${id}`, { method: 'DELETE', headers: authHeaders() });
      if (!res.ok) { showToast('Error deleting vehicle.', 'danger'); return false; }
      showToast('Vehicle deleted successfully.', 'success');
      fetchData(); return true;
    } catch { showToast('API connection error.', 'danger'); return false; }
  };

  const updateDriver = async (id, payload) => {
    try {
      const res = await fetch(`/api/drivers/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) { showToast(data.message || 'Error updating driver.', 'danger'); return false; }
      showToast(`Driver ${data.name} updated.`, 'success');
      fetchData(); return true;
    } catch { showToast('API connection error.', 'danger'); return false; }
  };

  const deleteDriver = async (id) => {
    try {
      const res = await fetch(`/api/drivers/${id}`, { method: 'DELETE', headers: authHeaders() });
      if (!res.ok) { showToast('Error deleting driver.', 'danger'); return false; }
      showToast('Driver deleted successfully.', 'success');
      fetchData(); return true;
    } catch { showToast('API connection error.', 'danger'); return false; }
  };

  const dispatchTrip = async (payload) => {
    try {
      const res = await fetch('/api/trips', { method: 'POST', headers: authHeaders(), body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) { showToast(data.message || 'Dispatch denied.', 'danger'); return false; }
      showToast(`Trip to ${data.destination} dispatched!`, 'success');
      fetchData(); return true;
    } catch { showToast('API connection error.', 'danger'); return false; }
  };

  const updateTrip = async (id, payload) => {
    try {
      const res = await fetch(`/api/trips/${id}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) { showToast(data.message || 'Error updating trip.', 'danger'); return false; }
      showToast(`Trip to ${data.destination} updated!`, 'success');
      fetchData(); return true;
    } catch { showToast('API connection error.', 'danger'); return false; }
  };

  const completeTrip = async (tripId, actualDistance) => {
    try {
      const body = actualDistance !== undefined ? JSON.stringify({ actualDistance: Number(actualDistance) }) : undefined;
      const res = await fetch(`/api/trips/${tripId}/complete`, {
        method: 'POST',
        headers: authHeaders(),
        ...(body ? { body } : {})
      });
      const data = await res.json();
      if (!res.ok) { showToast(data.message || 'Error completing trip.', 'danger'); return; }
      showToast('Trip marked completed.', 'success'); fetchData();
    } catch { showToast('API connection error.', 'danger'); }
  };

  const scheduleMaintenance = async (payload) => {
    try {
      const res = await fetch('/api/maintenance', { method: 'POST', headers: authHeaders(), body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) { showToast(data.message || 'Error scheduling maintenance.', 'danger'); return false; }
      showToast(payload.status === 'Completed' ? 'Maintenance logged.' : 'Vehicle scheduled for maintenance.', 'warning');
      fetchData(); return true;
    } catch { showToast('API connection error.', 'danger'); return false; }
  };

  const completeMaintenance = async (id) => {
    try {
      const res = await fetch(`/api/maintenance/${id}/complete`, { method: 'POST', headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) { showToast(data.message || 'Error.', 'danger'); return; }
      showToast('Maintenance completed. Vehicle returned to fleet.', 'success'); fetchData();
    } catch { showToast('API connection error.', 'danger'); }
  };

  const addExpense = async (payload) => {
    try {
      const res = await fetch('/api/expenses', { method: 'POST', headers: authHeaders(), body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) { showToast(data.message || 'Error logging expense.', 'danger'); return false; }
      if (data.category === 'Fuel' && data.fuelDetails?.suspicious) {
        showToast('Fuel log recorded — compliance WARNING: Potential fraud flagged.', 'warning');
      } else {
        showToast('Expense logged and queued for review.', 'success');
      }
      fetchData(); return true;
    } catch { showToast('API connection error.', 'danger'); return false; }
  };

  const approveExpense = async (id) => {
    try {
      const res = await fetch(`/api/expenses/${id}/approve`, { method: 'PUT', headers: authHeaders() });
      if (!res.ok) { showToast('Error approving expense.', 'danger'); return; }
      showToast('Expense approved.', 'success'); fetchData();
    } catch { showToast('API connection error.', 'danger'); }
  };

  const rejectExpense = async (id) => {
    try {
      const res = await fetch(`/api/expenses/${id}/reject`, { method: 'PUT', headers: authHeaders() });
      if (!res.ok) { showToast('Error rejecting expense.', 'danger'); return; }
      showToast('Expense rejected.', 'danger'); fetchData();
    } catch { showToast('API connection error.', 'danger'); }
  };

  const resetDutyHours = async () => {
    try {
      const res = await fetch('/api/drivers/reset-duty-hours', { method: 'POST', headers: authHeaders() });
      if (!res.ok) return false;
      fetchData(); return true;
    } catch { showToast('API connection error.', 'danger'); return false; }
  };

  /* ============================================================
     TAB CONTENT
     ============================================================ */
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView vehicles={vehicles} drivers={drivers} trips={trips} maintenance={maintenance} expenses={expenses} setActiveTab={setActiveTab} />;
      case 'vehicles':
        return <VehiclesView vehicles={vehicles} addVehicle={addVehicle} updateVehicle={updateVehicle} deleteVehicle={deleteVehicle} showToast={showToast} />;
      case 'drivers':
        return <DriversView drivers={drivers} addDriver={addDriver} updateDriver={updateDriver} deleteDriver={deleteDriver} resetDutyHours={resetDutyHours} showToast={showToast} />;
      case 'trips':
        return <TripsView trips={trips} vehicles={vehicles} drivers={drivers} dispatchTrip={dispatchTrip} updateTrip={updateTrip} completeTrip={completeTrip} showToast={showToast} />;
      case 'maintenance':
        return <MaintenanceView maintenance={maintenance} vehicles={vehicles} scheduleMaintenance={scheduleMaintenance} completeMaintenance={completeMaintenance} showToast={showToast} />;
      case 'expenses':
        return <ExpensesView expenses={expenses} vehicles={vehicles} drivers={drivers} addExpense={addExpense} approveExpense={approveExpense} rejectExpense={rejectExpense} showToast={showToast} />;
      case 'ai':
        return <AICopilotView token={token} vehicles={vehicles} drivers={drivers} showToast={showToast} />;
      case 'analytics':
        return <AnalyticsDashboard vehicles={vehicles} drivers={drivers} trips={trips} maintenance={maintenance} expenses={expenses} setActiveTab={setActiveTab} />;
      case 'settings':
        return <SettingsView token={token} currentUser={currentUser} updateUserContext={updateUserContext} showToast={showToast} />;
      default:
        return (
          <div className="empty-state" style={{ marginTop: 80 }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            <p>This section is coming soon.</p>
          </div>
        );
    }
  };

  /* ============================================================
     AUTH GATE
     ============================================================ */
  if (!isAuthenticated) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  const PAGE_LABELS = {
    dashboard: 'Dashboard', vehicles: 'Fleet', drivers: 'Drivers',
    trips: 'Trips', maintenance: 'Maintenance', expenses: 'Fuel & Expense',
    ai: 'AI Copilot', analytics: 'Analytics', settings: 'Settings'
  };

  return (
    <div className="app-container">
      {/* ── SIDEBAR ── */}
      <aside className="sidebar">
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon"><BoltIcon /></div>
          <span className="sidebar-logo-text">TransitOps</span>
        </div>

        {/* Main Nav */}
        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ id, label, Icon }) => (
            <div
              key={id}
              className={`nav-item ${activeTab === id ? 'active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              <Icon />
              {label}
            </div>
          ))}

          <div className="nav-section-label">System</div>

          {NAV_BOTTOM.map(({ id, label, Icon, disabled }) => (
            <div
              key={id}
              className={`nav-item ${activeTab === id ? 'active' : ''}`}
              onClick={!disabled ? () => setActiveTab(id) : undefined}
              style={{ opacity: disabled ? .4 : 1, cursor: disabled ? 'not-allowed' : 'pointer' }}
              title={disabled ? 'Coming soon' : undefined}
            >
              <Icon />
              {label}
            </div>
          ))}
        </nav>

        {/* User Footer */}
        <div className="sidebar-footer">
          <div className="sidebar-user" onClick={() => setActiveTab('settings')} style={{ cursor: 'pointer' }}>
            {currentUser?.profileImage ? (
              <img src={currentUser.profileImage} alt={currentUser.name} className="sidebar-user-avatar" style={{ objectFit: 'cover' }} />
            ) : (
              <div className="sidebar-user-avatar">{getInitials(currentUser?.name)}</div>
            )}
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{currentUser?.name}</div>
              <div className="sidebar-user-role">{currentUser?.role}</div>
            </div>
            <button
              className="sidebar-logout-btn"
              onClick={(e) => { e.stopPropagation(); handleLogout(); }}
              title="Sign Out"
            >
              <LogoutIcon />
            </button>
          </div>
        </div>
      </aside>

      {/* ── MAIN CONTENT ── */}
      <main className="main-content">
        {/* Header */}
        <header className="main-header">
          <div className="header-left">
            <span className="header-page-title">{PAGE_LABELS[activeTab] || activeTab}</span>
            <div className="header-date-chip">
              <CalendarIcon style={{ width: 11, height: 11 }} />
              Last 30 days
            </div>
          </div>

          <div className="header-right">
            <div className="header-search">
              <SearchIcon style={{ width: 13, height: 13 }} />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>

            <button className="header-icon-btn" title="Notifications">
              <BellIcon />
              <span className="header-notif-dot" />
            </button>

          </div>
        </header>

        {/* Content */}
        <div className="content-area">
          {renderContent()}
        </div>
      </main>

      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
}
