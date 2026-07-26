import React, { useState } from 'react';
import { PlusIcon, AlertIcon, CheckIcon, XMarkIcon } from './Icons';

export default function ExpensesView({ expenses, vehicles, drivers, addExpense, approveExpense, rejectExpense, showToast }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [category, setCategory] = useState('Fuel');
  const [vehicleId, setVehicleId] = useState('');
  const [driverId, setDriverId] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [liters, setLiters] = useState('');
  const [pricePerLiter, setPricePerLiter] = useState('');
  const [gasStationName, setGasStationName] = useState('');
  const [odoReading, setOdoReading] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount) {
      showToast('Amount is a required parameter.', 'warning');
      return;
    }

    if (category === 'Fuel' && (!vehicleId || !driverId || !liters || !pricePerLiter)) {
      showToast('Fuel logs require selecting a vehicle, driver, liters, and unit price.', 'warning');
      return;
    }

    const payload = {
      category,
      vehicleId: vehicleId || undefined,
      driverId: driverId || undefined,
      amount: Number(amount),
      description: category === 'Fuel' && odoReading 
        ? `${description || ''} (Odometer: ${odoReading})`.trim()
        : description
    };

    if (category === 'Fuel') {
      payload.fuelDetails = {
        liters: Number(liters),
        pricePerLiter: Number(pricePerLiter),
        gasStationName
      };
    }

    const success = await addExpense(payload);
    if (success) {
      setCategory('Fuel');
      setVehicleId('');
      setDriverId('');
      setAmount('');
      setDescription('');
      setLiters('');
      setPricePerLiter('');
      setGasStationName('');
      setOdoReading('');
      setModalOpen(false);
    }
  };

  const handleApprove = async (id) => {
    await approveExpense(id);
  };

  const handleReject = async (id) => {
    await rejectExpense(id);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '600' }}>Fuel & Expenses Ledgers</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Audit fuel transactions, detect consumption anomalies, manage toll receipts, and approve operational cash flows.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <PlusIcon style={{ width: '16px', height: '16px' }} /> Log Expense
        </button>
      </div>

      <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--card-border)' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600' }}>Cash Ledgers & Approvals</h3>
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Vehicle / Driver</th>
                <th>Description</th>
                <th>Cost ($)</th>
                <th>Fraud Scan</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                    No expense items logged.
                  </td>
                </tr>
              ) : (
                expenses.map(e => {
                  const statusClass = e.status.toLowerCase().replace(' ', '-');
                  const isSuspicious = e.category === 'Fuel' && e.fuelDetails?.suspicious;
                  
                  return (
                    <tr key={e._id} style={{ backgroundColor: isSuspicious ? 'rgba(239, 68, 68, 0.02)' : undefined }}>
                      <td>{new Date(e.date).toLocaleDateString()}</td>
                      <td>
                        <span className="badge" style={{ backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)' }}>
                          {e.category}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                            {e.vehicle ? `${e.vehicle.plateNumber} (${e.vehicle.model})` : 'N/A'}
                          </span>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            {e.driver ? e.driver.name : 'N/A'}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', fontSize: '13px' }}>
                          <span>{e.description || 'No description provided.'}</span>
                          {e.category === 'Fuel' && e.fuelDetails && (
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                              Refueled {e.fuelDetails.liters}L @ ${e.fuelDetails.pricePerLiter}/L at {e.fuelDetails.gasStationName}
                            </span>
                          )}
                        </div>
                      </td>
                      <td><strong>${e.amount.toLocaleString()}</strong></td>
                      <td>
                        {isSuspicious ? (
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--color-danger)', fontWeight: '600', fontSize: '12px' }} title={e.fuelDetails.fraudReason}>
                            <AlertIcon style={{ width: '14px', height: '14px' }} />
                            <span>Suspicious</span>
                          </div>
                        ) : e.category === 'Fuel' ? (
                          <span style={{ color: 'var(--color-success)', fontSize: '12px', fontWeight: '500' }}>Pass</span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>N/A</span>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${statusClass}`}>{e.status}</span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {e.status === 'Pending Approval' ? (
                          <div style={{ display: 'inline-flex', gap: '8px' }}>
                            <button 
                              className="btn btn-secondary" 
                              style={{ padding: '6px', minWidth: '32px', backgroundColor: 'var(--color-success-light)', color: 'var(--color-success)', borderColor: 'rgba(16, 185, 129, 0.2)' }} 
                              onClick={() => handleApprove(e._id)}
                              title="Approve Expense"
                            >
                              <CheckIcon style={{ width: '14px', height: '14px' }} />
                            </button>
                            <button 
                              className="btn btn-secondary" 
                              style={{ padding: '6px', minWidth: '32px', backgroundColor: 'var(--color-danger-light)', color: 'var(--color-danger)', borderColor: 'rgba(239, 68, 68, 0.2)' }} 
                              onClick={() => handleReject(e._id)}
                              title="Reject Expense"
                            >
                              <XMarkIcon style={{ width: '14px', height: '14px' }} />
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                            {e.status.replace(' Approval', '')}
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

      {/* Log Expense Modal */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Log Operational Expense</h2>
              <button className="close-btn" onClick={() => setModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="form-group" style={{ marginBottom: '0' }}>
                    <label>Category *</label>
                    <select
                      className="form-control"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      <option value="Fuel">Fuel Refuel</option>
                      <option value="Toll">Toll Gate</option>
                      <option value="Meal">Driver Meal</option>
                      <option value="Maintenance">Ad-hoc Repair</option>
                      <option value="Parking">Parking Fee</option>
                      <option value="Misc">Miscellaneous</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ marginBottom: '0' }}>
                    <label>Amount ($) *</label>
                    <input
                      type="number"
                      step="any"
                      className="form-control"
                      placeholder="e.g. 82.50"
                      value={amount}
                      onChange={(e) => {
                        setAmount(e.target.value);
                        // Auto-calculate total for fuel if unit parameters are set
                        if (category === 'Fuel' && liters && pricePerLiter) {
                          // Allow user override
                        }
                      }}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="form-group" style={{ marginBottom: '0' }}>
                    <label>Vehicle Reference</label>
                    <select
                      className="form-control"
                      value={vehicleId}
                      onChange={(e) => setVehicleId(e.target.value)}
                      required={category === 'Fuel'}
                    >
                      <option value="">-- Select Vehicle --</option>
                      {vehicles.map(v => (
                        <option key={v._id} value={v._id}>
                          {v.plateNumber} ({v.model})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group" style={{ marginBottom: '0' }}>
                    <label>Driver Reference</label>
                    <select
                      className="form-control"
                      value={driverId}
                      onChange={(e) => setDriverId(e.target.value)}
                      required={category === 'Fuel'}
                    >
                      <option value="">-- Select Driver --</option>
                      {drivers.map(d => (
                        <option key={d._id} value={d._id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Subform specifically for Fuel Logs */}
                {category === 'Fuel' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '16px', backgroundColor: 'var(--color-primary-light)', border: '1px solid var(--color-primary)', borderRadius: '10px', animation: 'fadeIn 0.2s' }}>
                    <h4 style={{ fontSize: '13px', fontWeight: '700', color: 'var(--color-primary)', textTransform: 'uppercase' }}>Fuel Transaction Audit</h4>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div className="form-group" style={{ marginBottom: '0' }}>
                        <label style={{ color: 'var(--color-primary)' }}>Liters Refueled *</label>
                        <input
                          type="number"
                          step="any"
                          className="form-control"
                          placeholder="e.g. 52.4"
                          value={liters}
                          onChange={(e) => {
                            setLiters(e.target.value);
                            if (pricePerLiter) {
                              setAmount((Number(e.target.value) * Number(pricePerLiter)).toFixed(2));
                            }
                          }}
                          required
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: '0' }}>
                        <label style={{ color: 'var(--color-primary)' }}>Price per Liter ($) *</label>
                        <input
                          type="number"
                          step="any"
                          className="form-control"
                          placeholder="e.g. 1.65"
                          value={pricePerLiter}
                          onChange={(e) => {
                            setPricePerLiter(e.target.value);
                            if (liters) {
                              setAmount((Number(liters) * Number(e.target.value)).toFixed(2));
                            }
                          }}
                          required
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div className="form-group" style={{ marginBottom: '0' }}>
                        <label style={{ color: 'var(--color-primary)' }}>Gas Station Name</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="e.g. Shell Depot A"
                          value={gasStationName}
                          onChange={(e) => setGasStationName(e.target.value)}
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: '0' }}>
                        <label style={{ color: 'var(--color-primary)' }}>Current Odometer (km)</label>
                        <input
                          type="number"
                          className="form-control"
                          placeholder="Updates vehicle odo"
                          value={odoReading}
                          onChange={(e) => setOdoReading(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="form-group" style={{ marginBottom: '0' }}>
                  <label>Description / Notes</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Highway tolls on delivery, fuel receipts etc."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

              </div>
              <div className="modal-footer" style={{ marginTop: '8px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Log Expense</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
