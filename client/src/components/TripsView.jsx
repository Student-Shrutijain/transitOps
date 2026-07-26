import React, { useState, useEffect } from 'react';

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

export default function TripsView({ trips, vehicles, drivers, dispatchTrip, updateTrip, completeTrip, showToast }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState(null);

  // Form states
  const [status, setStatus] = useState('Draft');
  const [startLocation, setStartLocation] = useState('');
  const [destination, setDestination] = useState('');
  const [cargoWeight, setCargoWeight] = useState('');
  const [distance, setDistance] = useState('');
  const [cargoType, setCargoType] = useState('General Cargo');
  const [vehicleId, setVehicleId] = useState('');
  const [driverId, setDriverId] = useState('');

  // Scored pairs states
  const [pairsList, setPairsList] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  // Complete trip modal
  const [completeModal, setCompleteModal] = useState(null); // { tripId, plannedDist }
  const [actualDist, setActualDist] = useState('');

  // Helper to map vehicle capacity in kg
  const getVehicleCapacity = (model) => {
    const m = (model || '').toLowerCase();
    if (m.includes('omni')) return 550;
    if (m.includes('carry')) return 750;
    if (m.includes('bolero') || m.includes('sprinter')) return 1700;
    if (m.includes('blazo') || m.includes('benz') || m.includes('prima') || m.includes('truck')) return 8000;
    return 2000; // default
  };

  // Re-calculate scores whenever cargo weight or distance changes
  useEffect(() => {
    const weight = Number(cargoWeight || 0);
    const list = [];

    vehicles.forEach(v => {
      const cap = getVehicleCapacity(v.model);
      const isHeavyVeh = cap >= 8000;
      const isMediumVeh = cap >= 1000 && cap < 8000;

      drivers.forEach(d => {
        let score = 100;
        let warnings = [];
        let licenseText = 'LMV';

        // 1. Capacity Overload Check
        if (weight > cap) {
          score -= 70;
          warnings.push(`⚠️ Weight Overloaded: Cargo exceeds vehicle capacity by ${weight - cap} kg`);
        } else if (weight > 0) {
          // Efficiency penalty (prefer tighter fits rather than huge empty spaces)
          const marginRatio = (cap - weight) / cap;
          score -= Math.round(marginRatio * 15);
        }

        // 2. License / Category Mismatch Check
        const dCat = (d.vehicleCategory || '').toLowerCase();
        if (isHeavyVeh) {
          licenseText = 'Commercial HMV';
          if (dCat !== 'truck') {
            score -= 40;
            warnings.push(`⚠️ License mismatch: LMV for Truck (needs HMV)`);
          }
        } else if (isMediumVeh) {
          licenseText = 'Commercial LMV';
          if (dCat !== 'van' && dCat !== 'suv' && dCat !== 'truck') {
            score -= 20;
            warnings.push(`⚠️ License mismatch: LMV for Commercial LMV (needs Commercial LMV)`);
          }
        } else {
          licenseText = 'LMV';
          if (dCat === 'truck') {
            score -= 15;
            warnings.push(`⚠️ License mismatch: HMV for Van (needs LMV)`);
          }
        }

        // 3. Availability Check
        const isCurrentVehicle = editingTrip && (editingTrip.vehicle?._id || editingTrip.vehicle) === v._id;
        const isCurrentDriver = editingTrip && (editingTrip.driver?._id || editingTrip.driver) === d._id;

        if (v.status !== 'Available' && v.status !== 'Active' && !isCurrentVehicle) {
          score -= 25;
        }
        if (d.status !== 'Available' && !isCurrentDriver) {
          score -= 25;
        }

        score = Math.max(0, Math.min(100, score));

        list.push({
          vehicle: v,
          driver: d,
          score,
          warnings,
          capacity: cap,
          licenseText,
          odometer: v.odometer || 0,
          tripRate: 90 + ((d.name.length * 3) % 11)
        });
      });
    });

    // Sort by score descending
    list.sort((a, b) => b.score - a.score);
    setPairsList(list);
  }, [cargoWeight, vehicles, drivers, editingTrip]);

  const handleCreateClick = () => {
    setEditingTrip(null);
    setStatus('Draft');
    setStartLocation('');
    setDestination('');
    setCargoWeight('');
    setDistance('');
    setCargoType('General Cargo');
    setVehicleId('');
    setDriverId('');
    setModalOpen(true);
  };

  const handleCardClick = (t) => {
    setEditingTrip(t);
    setStatus(t.status || 'Draft');
    setStartLocation(t.startLocation || '');
    setDestination(t.destination || '');
    setCargoWeight(t.cargoWeight || '');
    setDistance(t.distance || '');
    setCargoType(t.cargoType || 'General Cargo');
    setVehicleId(t.vehicle?._id || t.vehicle || '');
    setDriverId(t.driver?._id || t.driver || '');
    setModalOpen(true);
  };

  const handleSave = async (targetStatus) => {
    const tripStatus = targetStatus || status;

    if (!startLocation || !destination || !distance) {
      showToast('Please fill out all required fields.', 'warning');
      return;
    }

    const durationHours = Math.max(1, Math.ceil(Number(distance) / 60));

    const payload = {
      startLocation,
      destination,
      distance: Number(distance),
      durationHours,
      cargoType,
      cargoWeight: Number(cargoWeight || 0),
      status: tripStatus,
      vehicleId: vehicleId || undefined,
      driverId: driverId || undefined
    };

    let success = false;
    if (editingTrip) {
      success = await updateTrip(editingTrip._id, payload);
    } else {
      success = await dispatchTrip(payload);
    }

    if (success) {
      setModalOpen(false);
    }
  };

  // Find currently selected pair in the list
  const selectedPair = pairsList.find(p => p.vehicle._id === vehicleId && p.driver._id === driverId);

  // Filter trips
  const filteredTrips = trips.filter(t => {
    const q = searchQuery.toLowerCase();
    return !q || 
      t.startLocation?.toLowerCase().includes(q) || 
      t.destination?.toLowerCase().includes(q) ||
      t.driver?.name?.toLowerCase().includes(q) ||
      t.vehicle?.model?.toLowerCase().includes(q);
  });

  const statuses = ['Draft', 'Dispatched', 'Completed', 'Cancelled'];
  const activeIdx = statuses.indexOf(status);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      
      {/* Search and Action Bar */}
      <div className="filter-bar">
        <div className="filter-search-wrap" style={{ flex: 1, maxWidth: 300 }}>
          <SearchIcon style={{ width: 12, height: 12 }} />
          <input
            type="text"
            placeholder="Search trips.."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="filter-right">
          <button className="btn btn-primary" style={{ background: '#22c55e', borderColor: '#22c55e' }} onClick={handleCreateClick}>
            <PlusIcon style={{ width: 13, height: 13 }} /> Create Trip
          </button>
        </div>
      </div>

      {/* Grid List of Trips */}
      {filteredTrips.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-3)' }}>
          No trips found. Click "+ Create Trip" to get started.
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: 14
        }}>
          {filteredTrips.map((t) => {
            const tripIndex = trips.length - trips.findIndex(x => x._id === t._id);
            const tripNumber = `TRIP-${String(tripIndex).padStart(3, '0')}`;
            const statusClass = t.status ? t.status.toLowerCase() : 'draft';
            
            return (
              <div 
                key={t._id} 
                className="glass-card" 
                style={{ 
                  cursor: 'pointer', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: 12, 
                  padding: '16px',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  background: 'var(--bg-card)'
                }} 
                onClick={() => handleCardClick(t)}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 8px 16px -2px rgba(0,0,0,0.2)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-3)', letterSpacing: '0.5px' }}>
                    {tripNumber}
                  </span>
                  <span style={{ fontSize: 10.5, color: 'var(--text-2)', fontWeight: 600, textTransform: 'uppercase' }}>
                    {t.vehicle ? `${t.vehicle.model}` : 'UNASSIGNED'} / {t.driver ? t.driver.name : 'UNASSIGNED'}
                  </span>
                </div>

                <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-1)' }}>
                  {t.startLocation} ➜ {t.destination}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                  <span className={`badge ${statusClass}`} style={{ textTransform: 'capitalize' }}>
                    {t.status}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 11.5, color: 'var(--text-3)' }}>
                      {t.distance} km
                    </span>
                    {t.status === 'Dispatched' && (
                      <button
                        className="btn btn-secondary"
                        style={{ padding: '3px 8px', fontSize: 10.5, backgroundColor: 'rgba(34,197,94,0.1)', color: '#22c55e', borderColor: 'rgba(34,197,94,0.2)', borderRadius: 5 }}
                        onClick={e => { e.stopPropagation(); setActualDist(String(t.distance)); setCompleteModal({ tripId: t._id, plannedDist: t.distance, tripNum: tripNumber }); }}
                      >
                        ✓ Complete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Complete Trip Modal */}
      {completeModal && (
        <div className="modal-backdrop" onClick={() => setCompleteModal(null)}>
          <div className="modal-content" style={{ maxWidth: 380 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Complete Trip</h2>
              <button className="close-btn" onClick={() => setCompleteModal(null)}>&times;</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ fontSize: 12.5, color: 'var(--text-2)', lineHeight: 1.6 }}>
                Completing <strong style={{ color: 'var(--text-1)' }}>{completeModal.tripNum}</strong>.<br />
                Enter the actual distance driven to log deviation.
              </div>
              <div className="form-group">
                <label>Planned Distance</label>
                <input type="number" className="form-control" value={completeModal.plannedDist} disabled style={{ opacity: 0.5 }} />
              </div>
              <div className="form-group">
                <label>Actual Distance Driven (km) *</label>
                <input
                  type="number"
                  className="form-control"
                  placeholder={`e.g. ${completeModal.plannedDist}`}
                  value={actualDist}
                  onChange={e => setActualDist(e.target.value)}
                  autoFocus
                />
              </div>
              {actualDist && Number(actualDist) !== completeModal.plannedDist && (
                <div style={{
                  padding: '8px 12px',
                  borderRadius: 7,
                  background: Number(actualDist) > completeModal.plannedDist ? 'rgba(239,68,68,0.08)' : 'rgba(34,197,94,0.08)',
                  border: `1px solid ${Number(actualDist) > completeModal.plannedDist ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.2)'}`,
                  fontSize: 12,
                  color: Number(actualDist) > completeModal.plannedDist ? '#ef4444' : '#22c55e',
                  fontWeight: 600
                }}>
                  Route Deviation: {Number(actualDist) > completeModal.plannedDist ? '+' : ''}{(Number(actualDist) - completeModal.plannedDist).toFixed(1)} km
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setCompleteModal(null)}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={async () => {
                  await completeTrip(completeModal.tripId, actualDist !== '' ? Number(actualDist) : undefined);
                  setCompleteModal(null);
                  setActualDist('');
                }}
              >
                Confirm Complete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Trip Modal */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-content" style={{ maxWidth: 540 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingTrip ? 'Edit Trip' : 'Create Trip'}</h2>
              <button className="close-btn" onClick={() => setModalOpen(false)}>&times;</button>
            </div>
            
            <form onSubmit={e => e.preventDefault()} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                
                {/* Row 1: Trip Lifecycle Progress Track */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, margin: '4px 0 12px 0' }}>
                  <label style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Trip Lifecycle
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', padding: '0 10px', marginTop: 10 }}>
                    <div style={{
                      position: 'absolute',
                      top: '11px',
                      left: '20px',
                      right: '20px',
                      height: '2px',
                      background: 'var(--border)',
                      zIndex: 1
                    }} />
                    <div style={{
                      position: 'absolute',
                      top: '11px',
                      left: '20px',
                      width: `${(activeIdx / (statuses.length - 1)) * 100}%`,
                      height: '2px',
                      background: '#22c55e',
                      transition: 'width 0.3s ease',
                      zIndex: 1
                    }} />

                    {statuses.map((s, idx) => {
                      const isPast = idx <= activeIdx;
                      const isActive = idx === activeIdx;
                      return (
                        <div 
                          key={s} 
                          style={{ 
                            display: 'flex', 
                            flexDirection: 'column', 
                            alignItems: 'center', 
                            gap: 8, 
                            zIndex: 2,
                            cursor: 'pointer' 
                          }}
                          onClick={() => setStatus(s)}
                        >
                          <div style={{
                            width: '22px',
                            height: '22px',
                            borderRadius: '50%',
                            background: isActive ? '#22c55e' : isPast ? '#22c55e' : 'var(--bg-body)',
                            border: isActive ? '4px solid rgba(34,197,94,0.3)' : isPast ? '2px solid #22c55e' : '2px solid var(--border)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.3s ease',
                            boxShadow: isActive ? '0 0 12px #22c55e' : 'none'
                          }}>
                            {isPast && !isActive && (
                              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" style={{ width: 9, height: 9 }}>
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            )}
                          </div>
                          <span style={{ 
                            fontSize: '9.5px', 
                            fontWeight: isActive ? 600 : 500, 
                            color: isActive ? 'var(--text-1)' : 'var(--text-3)',
                            textTransform: 'capitalize'
                          }}>
                            {s}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Row 2: Source & Destination */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label>Source Location *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Mumbai Port"
                      value={startLocation}
                      onChange={(e) => setStartLocation(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Destination *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Pune Depot"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Row 3: Cargo Weight & Planned Distance */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label>Cargo Weight (kg)</label>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="e.g. 1200"
                      value={cargoWeight}
                      onChange={(e) => setCargoWeight(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Planned Distance (km) *</label>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="e.g. 150"
                      value={distance}
                      onChange={(e) => setDistance(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Row 4: Recommended pairs list with calculated scores & mismatch warnings */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Recommended Pairs ({pairsList.length} Eligible)
                  </label>
                  <div style={{
                    maxHeight: '170px',
                    overflowY: 'auto',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    background: 'rgba(0,0,0,0.18)',
                    display: 'flex',
                    flexDirection: 'column'
                  }}>
                    {pairsList.map((p, idx) => {
                      const isSelected = vehicleId === p.vehicle._id && driverId === p.driver._id;
                      const scoreColor = p.score >= 80 ? '#22c55e' : p.score >= 50 ? '#eab308' : '#ef4444';
                      
                      return (
                        <div
                          key={`${p.vehicle._id}-${p.driver._id}`}
                          onClick={() => {
                            setVehicleId(p.vehicle._id);
                            setDriverId(p.driver._id);
                          }}
                          style={{
                            padding: '9px 12px',
                            borderBottom: '1px solid var(--border)',
                            cursor: 'pointer',
                            background: isSelected ? 'rgba(34,197,94,0.08)' : 'transparent',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 3,
                            transition: 'background 0.2s'
                          }}
                          onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'var(--bg-card-hover)'; }}
                          onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: 11.5, fontWeight: 600, color: isSelected ? 'var(--accent)' : 'var(--text-1)' }}>
                              #{idx + 1} {p.vehicle.model} + {p.driver.name}
                            </span>
                            <span style={{ fontSize: 12.5, fontWeight: 700, color: scoreColor }}>
                              {p.score}
                            </span>
                          </div>

                          <div style={{ fontSize: 10, color: 'var(--text-3)', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <span>Capacity: {p.capacity} kg</span>
                            <span>Trip Rate: {p.tripRate}%</span>
                            <span>Odometer: {p.odometer.toLocaleString()} km</span>
                            <span>License: {p.licenseText}</span>
                          </div>

                          {p.warnings.map((w, wIdx) => (
                            <div key={wIdx} style={{ fontSize: 9.5, color: '#eab308', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 3, marginTop: 1 }}>
                              {w}
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Selected pair info display */}
                {selectedPair ? (
                  <div style={{
                    background: 'rgba(59,130,246,0.06)',
                    border: '1px solid rgba(59,130,246,0.2)',
                    padding: '10px 14px',
                    borderRadius: 8,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 3,
                    marginTop: 4
                  }}>
                    <div style={{ fontSize: 9.5, fontWeight: 700, color: '#3b82f6', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      ✓ Selected Pair
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-1)' }}>
                        {selectedPair.vehicle.model} + {selectedPair.driver.name}
                      </span>
                      <span style={{ fontSize: 11.5, fontWeight: 600, color: '#3b82f6' }}>
                        Score: {selectedPair.score}/100
                      </span>
                    </div>
                    <div style={{ fontSize: 10.5, color: 'var(--text-2)' }}>
                      Vehicle Capacity: {selectedPair.capacity} kg · Cargo: {cargoWeight || 0} kg · Margin: {Math.max(0, selectedPair.capacity - Number(cargoWeight || 0))} kg
                    </div>
                  </div>
                ) : (
                  <div style={{
                    border: '1px dashed var(--border)',
                    padding: '10px',
                    borderRadius: 8,
                    textAlign: 'center',
                    fontSize: 11,
                    color: 'var(--text-3)',
                    marginTop: 4
                  }}>
                    Please select a vehicle + driver pair from the recommendations list above.
                  </div>
                )}

              </div>

              {/* Row 5: Action buttons (cancel/dispatch/save) */}
              <div className="modal-footer" style={{ borderTop: 'none', padding: '10px 0 0 0', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="button" className="btn btn-ghost" style={{ border: '1px solid var(--border)' }} onClick={() => handleSave('Draft')}>
                  Save as Draft
                </button>
                <button type="button" className="btn btn-primary" onClick={() => handleSave(status === 'Draft' ? 'Dispatched' : status)}>
                  {status === 'Draft' ? 'Dispatch' : 'Save Trip'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
