import React, { useState } from 'react';

const PlusIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
const SearchIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);
const RefreshIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <polyline points="23 4 23 10 17 10"/>
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
  </svg>
);
const EditIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);
const TrashIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
    <line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>
  </svg>
);

export default function DriversView({ drivers, addDriver, updateDriver, deleteDriver, resetDutyHours, showToast }) {
  // Add modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [licenseExpiryDate, setLicenseExpiryDate] = useState('');
  const [dutyHoursToday, setDutyHoursToday] = useState('');
  const [status, setStatus] = useState('Available');
  const [contactNumber, setContactNumber] = useState('');
  const [vehicleCategory, setVehicleCategory] = useState('');

  // Edit modal state
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [editName, setEditName] = useState('');
  const [editLicenseNumber, setEditLicenseNumber] = useState('');
  const [editLicenseExpiryDate, setEditLicenseExpiryDate] = useState('');
  const [editDutyHoursToday, setEditDutyHoursToday] = useState('');
  const [editStatus, setEditStatus] = useState('Available');
  const [editContactNumber, setEditContactNumber] = useState('');
  const [editVehicleCategory, setEditVehicleCategory] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const today = new Date();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !licenseNumber || !licenseExpiryDate) {
      showToast('All required fields must be filled.', 'warning');
      return;
    }
    const payload = {
      name, licenseNumber, licenseExpiryDate,
      dutyHoursToday: dutyHoursToday ? Number(dutyHoursToday) : 0,
      status,
      contactNumber,
      vehicleCategory
    };
    const success = await addDriver(payload);
    if (success) {
      setName(''); setLicenseNumber(''); setLicenseExpiryDate(''); setDutyHoursToday(''); setStatus('Available'); setContactNumber(''); setVehicleCategory('');
      setModalOpen(false);
    }
  };

  const handleEditClick = (d) => {
    setSelectedDriver(d);
    setEditName(d.name);
    setEditLicenseNumber(d.licenseNumber);
    // Format date string for HTML date input: YYYY-MM-DD
    const dateObj = new Date(d.licenseExpiryDate);
    const dateFormatted = !isNaN(dateObj.getTime()) ? dateObj.toISOString().split('T')[0] : '';
    setEditLicenseExpiryDate(dateFormatted);
    setEditDutyHoursToday(d.dutyHoursToday || 0);
    setEditStatus(d.status || 'Available');
    setEditContactNumber(d.contactNumber || '');
    setEditVehicleCategory(d.vehicleCategory || '');
    setEditModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editName || !editLicenseNumber || !editLicenseExpiryDate) {
      showToast('All required fields must be filled.', 'warning');
      return;
    }
    const payload = {
      name: editName,
      licenseNumber: editLicenseNumber,
      licenseExpiryDate: editLicenseExpiryDate,
      dutyHoursToday: Number(editDutyHoursToday),
      status: editStatus,
      contactNumber: editContactNumber,
      vehicleCategory: editVehicleCategory
    };
    const success = await updateDriver(selectedDriver._id, payload);
    if (success) {
      setEditModalOpen(false);
      setSelectedDriver(null);
    }
  };

  const handleDeleteClick = async (d) => {
    if (window.confirm(`Are you sure you want to delete driver ${d.name}?`)) {
      await deleteDriver(d._id);
    }
  };

  const handleResetShift = async () => {
    const success = await resetDutyHours();
    if (success) showToast('All driver duty hours reset for new shift.', 'success');
  };

  const filtered = drivers.filter(d => {
    const matchStatus = statusFilter === 'All' || d.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchSearch = !q || d.name?.toLowerCase().includes(q) || d.licenseNumber?.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const statusClass = (s) => {
    const map = { 'Available': 'available', 'On Duty': 'on-duty', 'Off Duty': 'off-duty', 'Suspended': 'out-of-service' };
    return map[s] || 'pending';
  };

  const licenseStatus = (d) => {
    const expiry = new Date(d.licenseExpiryDate);
    if (expiry < today) return { label: 'Expired', color: 'var(--red)' };
    const days = Math.ceil((expiry - today) / 86400000);
    if (days <= 30) return { label: `${days}d left`, color: 'var(--yellow)' };
    return { label: expiry.toLocaleDateString(), color: 'var(--text-2)' };
  };

  const dutyPct = (hours) => Math.min((hours / 10) * 100, 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Filter bar */}
      <div className="filter-bar">
        <span className="filter-label">Filters</span>
        <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          {['All','Available','On Duty','Off Duty','Suspended'].map(s => <option key={s}>{s}</option>)}
        </select>
        <div className="filter-search-wrap">
          <SearchIcon style={{ width: 12, height: 12 }} />
          <input
            type="text"
            placeholder="Search name or license..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="filter-right" style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary" onClick={handleResetShift} title="Reset all duty hours to 0 for new shift">
            <RefreshIcon style={{ width: 13, height: 13 }} /> Reset Shift
          </button>
          <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <PlusIcon style={{ width: 13, height: 13 }} /> Add Driver
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Driver</th>
                <th>Contact</th>
                <th>Category</th>
                <th>License No.</th>
                <th>License Expiry</th>
                <th>Duty Hours Today</th>
                <th>Status</th>
                <th style={{ textAlign: 'right', paddingRight: 20 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-3)' }}>
                    {drivers.length === 0 ? 'No drivers registered yet. Add your first driver.' : 'No results match your filters.'}
                  </td>
                </tr>
              ) : (
                filtered.map(d => {
                  const lic = licenseStatus(d);
                  const hours = d.dutyHoursToday || 0;
                  const isNearLimit = hours >= 9;
                  return (
                    <tr key={d._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                          <div style={{
                            width: 28, height: 28, borderRadius: '50%',
                            background: 'var(--accent-dim)', border: '1.5px solid rgba(34,197,94,.25)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 10, fontWeight: 700, color: 'var(--accent)', flexShrink: 0
                          }}>
                            {d.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
                          </div>
                          <span style={{ fontWeight: 500, color: 'var(--text-1)', fontSize: 12.5 }}>{d.name}</span>
                        </div>
                      </td>
                      <td style={{ fontSize: 12.5 }}>
                        {d.contactNumber ? (
                          <a href={`tel:${d.contactNumber}`} style={{
                            color: 'var(--accent)',
                            textDecoration: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            fontWeight: 500
                          }} title={`Call ${d.name}`}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 12, height: 12 }}>
                              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                            </svg>
                            {d.contactNumber}
                          </a>
                        ) : (
                          <span style={{ color: 'var(--text-3)' }}>—</span>
                        )}
                      </td>
                      <td>
                        {d.vehicleCategory ? (
                          <span style={{
                            padding: '3px 8px',
                            background: 'rgba(59,130,246,.1)',
                            color: '#60a5fa',
                            borderRadius: 6,
                            fontSize: 11.5,
                            fontWeight: 600
                          }}>
                            {d.vehicleCategory}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-3)' }}>—</span>
                        )}
                      </td>
                      <td>
                        <code style={{
                          fontSize: 11, padding: '2px 6px',
                          background: 'rgba(99,102,241,.1)', color: '#818cf8',
                          borderRadius: 4, fontWeight: 600
                        }}>
                          {d.licenseNumber}
                        </code>
                      </td>
                      <td style={{ color: lic.color, fontWeight: lic.color !== 'var(--text-2)' ? 600 : 400, fontSize: 12 }}>
                        {lic.label}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ flex: 1, height: 4, background: 'var(--border)', borderRadius: 9999, overflow: 'hidden', maxWidth: 80 }}>
                            <div style={{
                              width: `${dutyPct(hours)}%`, height: '100%',
                              background: isNearLimit ? 'var(--red)' : 'var(--accent)',
                              borderRadius: 9999
                            }} />
                          </div>
                          <span style={{ fontSize: 11.5, color: isNearLimit ? 'var(--red)' : 'var(--text-2)', fontWeight: isNearLimit ? 600 : 400 }}>
                            {hours}h / 10h
                          </span>
                        </div>
                      </td>
                      <td><span className={`badge ${statusClass(d.status)}`}>{d.status}</span></td>
                      <td style={{ textAlign: 'right', paddingRight: 16 }}>
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          <button className="btn btn-secondary" style={{ padding: 4 }} onClick={() => handleEditClick(d)} title="Edit Driver">
                            <EditIcon style={{ width: 13, height: 13 }} />
                          </button>
                          <button className="btn btn-danger" style={{ padding: 4 }} onClick={() => handleDeleteClick(d)} title="Delete Driver">
                            <TrashIcon style={{ width: 13, height: 13 }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="table-footer" style={{ padding: '10px 16px', borderTop: filtered.length > 0 ? '1px solid var(--border)' : 'none' }}>
          Showing {filtered.length} of {drivers.length} drivers
        </div>
      </div>

      {/* Add Driver Modal */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Register New Driver</h2>
              <button className="close-btn" onClick={() => setModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input type="text" className="form-control" placeholder="e.g. John Doe"
                    value={name} onChange={e => setName(e.target.value)} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>License Number *</label>
                    <input type="text" className="form-control" placeholder="e.g. DL-40391"
                      value={licenseNumber} onChange={e => setLicenseNumber(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label>License Expiry *</label>
                    <input type="date" className="form-control"
                      value={licenseExpiryDate} onChange={e => setLicenseExpiryDate(e.target.value)} required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Contact Number</label>
                    <input type="text" className="form-control" placeholder="e.g. +1 555 123 4567"
                      value={contactNumber} onChange={e => setContactNumber(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Status *</label>
                    <select className="form-control" value={status} onChange={e => setStatus(e.target.value)}>
                      <option>Available</option>
                      <option>On Duty</option>
                      <option>Off Duty</option>
                      <option>Suspended</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Vehicle Category *</label>
                    <select className="form-control" value={vehicleCategory} onChange={e => setVehicleCategory(e.target.value)} required>
                      <option value="">-- Select Category --</option>
                      <option>Truck</option>
                      <option>Van</option>
                      <option>Bus</option>
                      <option>Sedan</option>
                      <option>SUV</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Duty Hours Today</label>
                    <input type="number" className="form-control" placeholder="0 – 10"
                      min="0" max="10" value={dutyHoursToday} onChange={e => setDutyHoursToday(e.target.value)} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Register Driver</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Driver Modal */}
      {editModalOpen && (
        <div className="modal-backdrop" onClick={() => setEditModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Driver Details</h2>
              <button className="close-btn" onClick={() => setEditModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleEditSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input type="text" className="form-control"
                    value={editName} onChange={e => setEditName(e.target.value)} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>License Number *</label>
                    <input type="text" className="form-control"
                      value={editLicenseNumber} onChange={e => setEditLicenseNumber(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label>License Expiry *</label>
                    <input type="date" className="form-control"
                      value={editLicenseExpiryDate} onChange={e => setEditLicenseExpiryDate(e.target.value)} required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Contact Number</label>
                    <input type="text" className="form-control"
                      value={editContactNumber} onChange={e => setEditContactNumber(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Status *</label>
                    <select className="form-control" value={editStatus} onChange={e => setEditStatus(e.target.value)}>
                      <option>Available</option>
                      <option>On Duty</option>
                      <option>Off Duty</option>
                      <option>Suspended</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Vehicle Category *</label>
                    <select className="form-control" value={editVehicleCategory} onChange={e => setEditVehicleCategory(e.target.value)} required>
                      <option value="">-- Select Category --</option>
                      <option>Truck</option>
                      <option>Van</option>
                      <option>Bus</option>
                      <option>Sedan</option>
                      <option>SUV</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Duty Hours Today *</label>
                    <input type="number" className="form-control" min="0" max="24"
                      value={editDutyHoursToday} onChange={e => setEditDutyHoursToday(e.target.value)} required />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setEditModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Update Driver</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
