import React, { useState } from 'react';
import { PlusIcon } from './Icons';

export default function MaintenanceView({ maintenance, vehicles, scheduleMaintenance, completeMaintenance, showToast }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [vehicleId, setVehicleId] = useState('');
  const [serviceType, setServiceType] = useState('Routine Checkup');
  const [cost, setCost] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('Completed');
  const [serviceDate, setServiceDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!vehicleId || !serviceType || !cost) {
      showToast('Please fill out all required parameters.', 'warning');
      return;
    }

    const payload = {
      vehicleId,
      serviceType,
      cost: Number(cost),
      notes,
      status,
      date: serviceDate
    };

    const success = await scheduleMaintenance(payload);
    if (success) {
      setVehicleId('');
      setServiceType('Routine Checkup');
      setCost('');
      setNotes('');
      setStatus('Completed');
      setServiceDate(new Date().toISOString().split('T')[0]);
      setModalOpen(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '600' }}>Maintenance Registry</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Log routine checkups, track repair costs, schedule vehicle service windows, and clear overdue warnings.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <PlusIcon style={{ width: '16px', height: '16px' }} /> Schedule Maintenance
        </button>
      </div>

      <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--card-border)' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600' }}>Maintenance & Repair Logs</h3>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Service Type</th>
                <th>Odometer at Service</th>
                <th>Cost ($)</th>
                <th>Service Date</th>
                <th>Notes</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {maintenance.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                    No maintenance records found.
                  </td>
                </tr>
              ) : (
                maintenance.map(log => {
                  const statusClass = log.status.toLowerCase();
                  
                  return (
                    <tr key={log._id}>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{log.vehicle?.model || 'Unknown'}</span>
                          <code style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{log.vehicle?.plateNumber || 'N/A'}</code>
                        </div>
                      </td>
                      <td><strong>{log.serviceType}</strong></td>
                      <td>{log.odometerAtService?.toLocaleString()} km</td>
                      <td>${log.cost.toLocaleString()}</td>
                      <td>{new Date(log.date).toLocaleDateString()}</td>
                      <td>
                        <span style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'block', maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={log.notes}>
                          {log.notes || 'No description provided.'}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${statusClass}`}>{log.status}</span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {log.status === 'Pending' && (
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: '6px 12px', fontSize: '12px', backgroundColor: 'var(--color-success-light)', color: 'var(--color-success)', borderColor: 'rgba(16, 185, 129, 0.2)' }} 
                            onClick={() => completeMaintenance(log._id)}
                          >
                            Mark Completed
                          </button>
                        )}
                        {log.status === 'Completed' && (
                          <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                            Settled & Odo Reset
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Schedule Maintenance Modal */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Schedule Vehicle Maintenance</h2>
              <button className="close-btn" onClick={() => setModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                
                <div className="form-group">
                  <label>Select Vehicle *</label>
                  <select
                    className="form-control"
                    value={vehicleId}
                    onChange={(e) => setVehicleId(e.target.value)}
                    required
                  >
                    <option value="">-- Choose Vehicle --</option>
                    {vehicles.map(v => (
                      <option key={v._id} value={v._id}>
                        {v.plateNumber} ({v.model}) - Odo: {v.odometer} km
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="form-group">
                    <label>Service Type *</label>
                    <select
                      className="form-control"
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value)}
                      required
                    >
                      <option value="Routine Checkup">Routine Checkup</option>
                      <option value="Oil Change">Oil Change</option>
                      <option value="Engine Repair">Engine Repair</option>
                      <option value="Tire Replacement">Tire Replacement</option>
                      <option value="Brake Service">Brake Service</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Estimated Cost ($) *</label>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="e.g. 250"
                      value={cost}
                      onChange={(e) => setCost(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Service Date *</label>
                  <input
                    type="date"
                    className="form-control"
                    value={serviceDate}
                    onChange={(e) => setServiceDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Service Schedule Mode</label>
                  <div style={{ display: 'flex', gap: '20px', marginTop: '8px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '500' }}>
                      <input 
                        type="radio" 
                        name="maintStatus" 
                        value="Completed" 
                        checked={status === 'Completed'} 
                        onChange={() => setStatus('Completed')} 
                      />
                      Complete Instantly (Resets Odo Due)
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '500' }}>
                      <input 
                        type="radio" 
                        name="maintStatus" 
                        value="Pending" 
                        checked={status === 'Pending'} 
                        onChange={() => setStatus('Pending')} 
                      />
                      Book Pending (Moves Vehicle to Shop)
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label>Service Notes / Description</label>
                  <textarea
                    className="form-control"
                    placeholder="e.g. Changing brake pads, flushing fluids..."
                    style={{ height: '80px', resize: 'vertical' }}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Schedule Work</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
