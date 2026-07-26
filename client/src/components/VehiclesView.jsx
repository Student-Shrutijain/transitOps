import React, { useState } from 'react';

const PlusIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
const AlertIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);
const SearchIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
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

export default function VehiclesView({ vehicles, addVehicle, updateVehicle, deleteVehicle, showToast }) {
  // Add Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [plateNumber, setPlateNumber] = useState('');
  const [model, setModel] = useState('');
  const [fuelType, setFuelType] = useState('Diesel');
  const [tankCapacity, setTankCapacity] = useState('');
  const [odometer, setOdometer] = useState('');
  const [nextMaint, setNextMaint] = useState('');
  const [status, setStatus] = useState('Available');

  // Edit Modal state
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [editPlateNumber, setEditPlateNumber] = useState('');
  const [editModel, setEditModel] = useState('');
  const [editFuelType, setEditFuelType] = useState('Diesel');
  const [editTankCapacity, setEditTankCapacity] = useState('');
  const [editOdometer, setEditOdometer] = useState('');
  const [editNextMaint, setEditNextMaint] = useState('');
  const [editStatus, setEditStatus] = useState('Available');

  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!plateNumber || !model || !tankCapacity || !odometer) {
      showToast('All required fields must be filled.', 'warning');
      return;
    }
    const payload = {
      plateNumber,
      model,
      fuelType,
      tankCapacity: Number(tankCapacity),
      odometer: Number(odometer),
      nextMaintenanceOdometer: nextMaint ? Number(nextMaint) : Number(odometer) + 10000,
      status
    };
    const success = await addVehicle(payload);
    if (success) {
      setPlateNumber(''); setModel(''); setFuelType('Diesel');
      setTankCapacity(''); setOdometer(''); setNextMaint(''); setStatus('Available');
      setModalOpen(false);
    }
  };

  const handleEditClick = (v) => {
    setSelectedVehicle(v);
    setEditPlateNumber(v.plateNumber);
    setEditModel(v.model);
    setEditFuelType(v.fuelType || 'Diesel');
    setEditTankCapacity(v.tankCapacity || '');
    setEditOdometer(v.odometer || '');
    setEditNextMaint(v.nextMaintenanceOdometer || '');
    setEditStatus(v.status || 'Available');
    setEditModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editPlateNumber || !editModel || !editTankCapacity || !editOdometer) {
      showToast('All required fields must be filled.', 'warning');
      return;
    }
    const payload = {
      plateNumber: editPlateNumber,
      model: editModel,
      fuelType: editFuelType,
      tankCapacity: Number(editTankCapacity),
      odometer: Number(editOdometer),
      nextMaintenanceOdometer: Number(editNextMaint),
      status: editStatus
    };
    const success = await updateVehicle(selectedVehicle._id, payload);
    if (success) {
      setEditModalOpen(false);
      setSelectedVehicle(null);
    }
  };

  const handleDeleteClick = async (v) => {
    if (window.confirm(`Are you sure you want to delete vehicle ${v.plateNumber}?`)) {
      await deleteVehicle(v._id);
    }
  };

  const filtered = vehicles.filter(v => {
    const matchStatus = statusFilter === 'All' || v.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchSearch = !q || v.plateNumber?.toLowerCase().includes(q) || v.model?.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const statusClass = (s) => {
    const map = {
      'Active': 'active', 'Available': 'available', 'In Maintenance': 'in-maintenance',
      'Out of Service': 'out-of-service', 'On Trip': 'on-duty', 'On Route': 'on-duty',
      'In Shop': 'in-maintenance', 'On Tour': 'on-duty'
    };
    return map[s] || 'pending';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Filter bar */}
      <div className="filter-bar">
        <span className="filter-label">Filters</span>
        <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          {['All','Available','Active','In Maintenance','Out of Service','On Trip','In Shop'].map(s => <option key={s}>{s}</option>)}
        </select>
        <div className="filter-search-wrap">
          <SearchIcon style={{ width: 12, height: 12 }} />
          <input
            type="text"
            placeholder="Search reg. no. or model..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="filter-right">
          <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <PlusIcon style={{ width: 13, height: 13 }} /> Add Vehicle
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Plate Number</th>
                <th>Model</th>
                <th>Fuel Type</th>
                <th>Odometer</th>
                <th>Next Service</th>
                <th>Tank (L)</th>
                <th>Status</th>
                <th style={{ textAlign: 'right', paddingRight: 20 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-3)' }}>
                    {vehicles.length === 0 ? 'No vehicles registered yet. Add your first vehicle.' : 'No results match your filters.'}
                  </td>
                </tr>
              ) : (
                filtered.map(v => {
                  const isOverdue = v.odometer >= (v.nextMaintenanceOdometer || Infinity);
                  return (
                    <tr key={v._id}>
                      <td>
                        <code style={{
                          fontSize: 11.5, padding: '2px 6px',
                          background: 'rgba(99,102,241,.12)', color: '#818cf8',
                          borderRadius: 4, fontWeight: 600
                        }}>
                          {v.plateNumber}
                        </code>
                      </td>
                      <td>{v.model}</td>
                      <td style={{ color: 'var(--text-2)' }}>{v.fuelType}</td>
                      <td>{(v.odometer || 0).toLocaleString()} km</td>
                      <td style={{ color: isOverdue ? 'var(--red)' : 'var(--text-2)' }}>
                        {(v.nextMaintenanceOdometer || 0).toLocaleString()} km
                        {isOverdue && (
                          <AlertIcon style={{ width: 12, height: 12, marginLeft: 5, display: 'inline', verticalAlign: 'middle' }} />
                        )}
                      </td>
                      <td>{v.tankCapacity || '—'}L</td>
                      <td><span className={`badge ${statusClass(v.status)}`}>{v.status}</span></td>
                      <td style={{ textAlign: 'right', paddingRight: 16 }}>
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          <button className="btn btn-secondary" style={{ padding: 4 }} onClick={() => handleEditClick(v)} title="Edit Vehicle">
                            <EditIcon style={{ width: 13, height: 13 }} />
                          </button>
                          <button className="btn btn-danger" style={{ padding: 4 }} onClick={() => handleDeleteClick(v)} title="Delete Vehicle">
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
          Showing {filtered.length} of {vehicles.length} vehicles
        </div>
      </div>

      {/* Add Vehicle Modal */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Vehicle</h2>
              <button className="close-btn" onClick={() => setModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label>Plate Number *</label>
                    <input type="text" className="form-control" placeholder="e.g. FLT-9901"
                      value={plateNumber} onChange={e => setPlateNumber(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label>Fuel Type</label>
                    <select className="form-control" value={fuelType} onChange={e => setFuelType(e.target.value)}>
                      <option>Diesel</option><option>Petrol</option>
                      <option>Electric</option><option>Hybrid</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Vehicle Model *</label>
                    <input type="text" className="form-control" placeholder="e.g. Mercedes Sprinter"
                      value={model} onChange={e => setModel(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label>Initial Status *</label>
                    <select className="form-control" value={status} onChange={e => setStatus(e.target.value)}>
                      <option>Available</option>
                      <option>On Trip</option>
                      <option>In Shop</option>
                      <option>Out of Service</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Tank Capacity (L) *</label>
                    <input type="number" className="form-control" placeholder="e.g. 70"
                      value={tankCapacity} onChange={e => setTankCapacity(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label>Current Odometer (km) *</label>
                    <input type="number" className="form-control" placeholder="e.g. 1500"
                      value={odometer} onChange={e => setOdometer(e.target.value)} required />
                  </div>
                </div>
                <div className="form-group">
                  <label>Next Service Odometer (km)</label>
                  <input type="number" className="form-control" placeholder="Defaults to current + 10,000 km"
                    value={nextMaint} onChange={e => setNextMaint(e.target.value)} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Vehicle</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Vehicle Modal */}
      {editModalOpen && (
        <div className="modal-backdrop" onClick={() => setEditModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Vehicle Details</h2>
              <button className="close-btn" onClick={() => setEditModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleEditSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label>Plate Number *</label>
                    <input type="text" className="form-control"
                      value={editPlateNumber} onChange={e => setEditPlateNumber(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label>Fuel Type</label>
                    <select className="form-control" value={editFuelType} onChange={e => setEditFuelType(e.target.value)}>
                      <option>Diesel</option><option>Petrol</option>
                      <option>Electric</option><option>Hybrid</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Vehicle Model *</label>
                    <input type="text" className="form-control"
                      value={editModel} onChange={e => setEditModel(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label>Status *</label>
                    <select className="form-control" value={editStatus} onChange={e => setEditStatus(e.target.value)}>
                      <option>Available</option>
                      <option>On Trip</option>
                      <option>In Shop</option>
                      <option>Out of Service</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Tank Capacity (L) *</label>
                    <input type="number" className="form-control"
                      value={editTankCapacity} onChange={e => setEditTankCapacity(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label>Current Odometer (km) *</label>
                    <input type="number" className="form-control"
                      value={editOdometer} onChange={e => setEditOdometer(e.target.value)} required />
                  </div>
                </div>
                <div className="form-group">
                  <label>Next Service Odometer (km) *</label>
                  <input type="number" className="form-control"
                      value={editNextMaint} onChange={e => setEditNextMaint(e.target.value)} required />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setEditModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Update Vehicle</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
