import React, { useState, useRef, useEffect } from 'react';

export default function AICopilotView({ token, vehicles, drivers, showToast }) {
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Hello! I am your TransitOps AI Copilot. I can help recommend vehicles for your cargo runs, answer questions about fleet optimization, or analyze driver safety compliance. Ask me anything!'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [needsKey, setNeedsKey] = useState(false);
  const messagesEndRef = useRef(null);

  // Cargo Filter state
  const [cargoFilter, setCargoFilter] = useState('');

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Initial check or setup hint
  useEffect(() => {
    fetch('/api/ai/copilot', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify({ message: 'Hello' })
    })
      .then(res => res.json())
      .then(data => {
        if (data.needsKey) {
          setNeedsKey(true);
        }
      })
      .catch(() => {});
  }, [token]);

  const getVehicleCapacity = (model) => {
    const m = (model || '').toLowerCase();
    if (m.includes('omni')) return 550;
    if (m.includes('carry')) return 750;
    if (m.includes('bolero') || m.includes('sprinter')) return 1700;
    if (m.includes('blazo') || m.includes('benz') || m.includes('prima') || m.includes('truck')) return 8000;
    return 2000; // default
  };

  const calculatePairs = (weight) => {
    if (!vehicles || !drivers || !weight) return [];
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
          warnings.push(`⚠️ Weight Overloaded`);
        } else {
          const marginRatio = (cap - weight) / cap;
          score -= Math.round(marginRatio * 15);
        }

        // 2. License Mismatch Check
        const dCat = (d.vehicleCategory || '').toLowerCase();
        if (isHeavyVeh) {
          licenseText = 'HMV';
          if (dCat !== 'truck') {
            score -= 40;
            warnings.push(`⚠️ Needs HMV License`);
          }
        } else if (isMediumVeh) {
          licenseText = 'Commercial LMV';
          if (dCat !== 'van' && dCat !== 'suv' && dCat !== 'truck') {
            score -= 20;
            warnings.push(`⚠️ Needs LMV License`);
          }
        }

        // 3. Availability Check
        if (v.status !== 'Available' && v.status !== 'Active') score -= 25;
        if (d.status !== 'Available') score -= 25;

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

    list.sort((a, b) => b.score - a.score);
    return list;
  };

  const extractWeight = (text) => {
    const match = (text || '').match(/(\d+)\s*(?:kv|kg|kilogram|ton|lb|pound)/i);
    if (match) {
      return Number(match[1]);
    }
    if ((text || '').toLowerCase().includes('weight') || (text || '').toLowerCase().includes('cargo') || (text || '').toLowerCase().includes('recommend')) {
      const rawNumMatch = (text || '').match(/\b(\d+)\b/);
      if (rawNumMatch) return Number(rawNumMatch[1]);
    }
    return null;
  };

  const handleSendMessage = async (textToSend) => {
    const msgText = textToSend || input;
    if (!msgText.trim()) return;

    if (!textToSend) setInput('');

    // Add user message
    const userMsg = { sender: 'user', text: msgText };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    const detectedWeight = extractWeight(msgText);

    try {
      const res = await fetch('/api/ai/copilot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ message: msgText })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to communicate with AI Copilot');
      }

      setMessages(prev => [
        ...prev, 
        { 
          sender: 'ai', 
          text: data.response,
          recommendationPairs: detectedWeight ? calculatePairs(detectedWeight) : null,
          weight: detectedWeight
        }
      ]);
      if (data.needsKey) {
        setNeedsKey(true);
      }
    } catch (err) {
      showToast(err.message || 'AI Copilot connection error.', 'danger');
      setMessages(prev => [
        ...prev,
        { sender: 'ai', text: 'Sorry, I encountered an error. Please verify the backend is running and has the GEMINI_API_KEY set.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCargoFilterSubmit = () => {
    if (!cargoFilter || isNaN(cargoFilter)) return;
    const weight = Number(cargoFilter);
    setMessages(prev => [
      ...prev,
      { sender: 'user', text: `Recommend vehicle and driver pair for ${weight} kg cargo.` },
      { 
        sender: 'ai', 
        text: `Here is the real-time matching analysis for a ${weight} kg cargo run sorted by efficiency and license compatibility score.`,
        recommendationPairs: calculatePairs(weight),
        weight: weight
      }
    ]);
    setCargoFilter('');
  };

  const handleSuggestionClick = (suggestion) => {
    handleSendMessage(suggestion);
  };

  const suggestions = [
    'Recommend vehicle for 1200kg',
    'How do I handle expired driver licenses?',
    'What should I check when scheduling maintenance?',
    'Recommend a driver for a long-distance cargo trip'
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, height: 'calc(100vh - 120px)' }}>
      
      {/* API Key Configuration Guide Banner */}
      {needsKey && (
        <div className="glass-card" style={{
          background: 'rgba(239,68,68,.08)',
          border: '1px solid rgba(239,68,68,.25)',
          padding: '14px 18px',
          borderRadius: 12,
          display: 'flex',
          flexDirection: 'column',
          gap: 6
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--red)', fontWeight: 600, fontSize: 13.5 }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" style={{ width: 16, height: 16 }}>
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            AI Copilot Setup Required (API Key Missing)
          </div>
          <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-2)', lineHeight: 1.5 }}>
            To enable intelligent recommendations and conversational answers, you need a free <strong>Google Gemini API Key</strong>.
          </p>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginTop: 4, flexWrap: 'wrap' }}>
            <a 
              href="https://aistudio.google.com/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn btn-ghost" 
              style={{
                fontSize: 11.5,
                padding: '4px 10px',
                background: 'rgba(239,68,68,.12)',
                color: 'var(--red)',
                border: '1px solid rgba(239,68,68,.2)',
                textDecoration: 'none',
                borderRadius: 6
              }}
            >
              Get Free Gemini API Key from Google AI Studio ↗
            </a>
            <span style={{ fontSize: 11, color: 'var(--text-3)' }}>
              Add it as <code>GEMINI_API_KEY=your_key</code> in <code>server/.env</code> and restart the server.
            </span>
          </div>
        </div>
      )}

      {/* Chat Display Area */}
      <div className="glass-card" style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        padding: 0,
        overflow: 'hidden',
        background: 'var(--bg-card)',
        borderRadius: 12
      }}>
        {/* Messages List */}
        <div style={{
          flex: 1,
          padding: 20,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 16
        }}>
          {messages.map((m, idx) => {
            const isAi = m.sender === 'ai';
            return (
              <div 
                key={idx} 
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: isAi ? 'flex-start' : 'flex-end',
                  gap: 8
                }}
              >
                <div style={{
                  display: 'flex',
                  justifyContent: isAi ? 'flex-start' : 'flex-end',
                  alignItems: 'flex-start',
                  gap: 10,
                  width: '100%'
                }}>
                  {isAi && (
                    <div style={{
                      width: 30, height: 30, borderRadius: '50%',
                      background: 'linear-gradient(135deg, var(--accent), #4f46e5)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'white', fontWeight: 800, fontSize: 11, flexShrink: 0
                    }}>
                      AI
                    </div>
                  )}
                  <div style={{
                    maxWidth: '70%',
                    background: isAi ? 'var(--border)' : 'var(--accent)',
                    color: isAi ? 'var(--text-1)' : 'white',
                    padding: '10px 14px',
                    borderRadius: isAi ? '0px 12px 12px 12px' : '12px 0px 12px 12px',
                    fontSize: 12.5,
                    lineHeight: 1.5,
                    whiteSpace: 'pre-line',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                  }}>
                    {m.text}
                  </div>
                </div>

                {/* Scored Pairs Scrollable list with ranking marks and stars */}
                {isAi && m.recommendationPairs && m.recommendationPairs.length > 0 && (
                  <div style={{
                    marginLeft: 40,
                    marginTop: 4,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    width: 'calc(70% - 10px)',
                    maxWidth: '500px'
                  }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      📋 Recommended Pairs ({m.recommendationPairs.length} Eligible)
                    </div>
                    <div style={{
                      maxHeight: '220px',
                      overflowY: 'auto',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      paddingRight: 6
                    }}>
                      {m.recommendationPairs.map((p, pIdx) => {
                        const rank = pIdx + 1;
                        const scoreColor = p.score >= 80 ? '#22c55e' : p.score >= 50 ? '#eab308' : '#ef4444';

                        let boxStyle = {
                          borderRadius: 8,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 3,
                          transition: 'all 0.2s ease',
                          background: 'rgba(255, 255, 255, 0.02)',
                          border: '1px solid var(--border)',
                          padding: '8px'
                        };
                        let starMark = '';
                        let titleSize = 11;
                        let detailsSize = 9.5;

                        if (rank === 1) {
                          boxStyle = {
                            ...boxStyle,
                            border: '2px solid #22c55e',
                            background: 'rgba(34,197,94,0.06)',
                            boxShadow: '0 0 10px rgba(34,197,94,0.12)',
                            padding: '12px'
                          };
                          starMark = '⭐⭐⭐ (Best Choice)';
                          titleSize = 12.5;
                          detailsSize = 10.5;
                        } else if (rank === 2) {
                          boxStyle = {
                            ...boxStyle,
                            border: '1.5px solid #eab308',
                            background: 'rgba(234,179,8,0.04)',
                            padding: '10px'
                          };
                          starMark = '⭐⭐ (Recommended)';
                          titleSize = 12;
                          detailsSize = 10;
                        } else if (rank === 3) {
                          boxStyle = {
                            ...boxStyle,
                            border: '1px solid #6366f1',
                            background: 'rgba(99,102,241,0.04)',
                            padding: '9px'
                          };
                          starMark = '⭐ (Eligible)';
                          titleSize = 11.5;
                          detailsSize = 9.5;
                        }

                        return (
                          <div
                            key={`${p.vehicle._id}-${p.driver._id}`}
                            style={boxStyle}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontSize: titleSize, fontWeight: 700, color: 'var(--text-1)' }}>
                                #{rank} {p.vehicle.model} + {p.driver.name}
                              </span>
                              <span style={{ fontSize: titleSize, fontWeight: 800, color: scoreColor }}>
                                {p.score}
                              </span>
                            </div>
                            {starMark && (
                              <div style={{ fontSize: detailsSize - 0.5, fontWeight: 600, color: scoreColor }}>
                                {starMark}
                              </div>
                            )}
                            <div style={{ fontSize: detailsSize - 0.5, color: 'var(--text-2)', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                              <span>Capacity: {p.capacity} kg</span>
                              <span>Odometer: {p.odometer.toLocaleString()} km</span>
                              <span>License: {p.licenseText}</span>
                            </div>
                            {p.warnings.map((w, wIdx) => (
                              <div key={wIdx} style={{ fontSize: detailsSize - 1, color: '#ef4444', fontWeight: 500 }}>
                                {w}
                              </div>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {loading && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 30, height: 30, borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--accent), #4f46e5)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontWeight: 800, fontSize: 11, flexShrink: 0
              }}>
                AI
              </div>
              <div style={{
                background: 'var(--border)',
                padding: '10px 18px',
                borderRadius: '0px 12px 12px 12px',
                display: 'flex',
                gap: 5,
                alignItems: 'center'
              }}>
                <span className="auth-spinner" style={{ width: 12, height: 12, border: '2px solid var(--accent)', borderTopColor: 'transparent' }} />
                <span style={{ fontSize: 11.5, color: 'var(--text-2)' }}>AI is thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestion Chips & Cargo quick filter */}
        <div style={{
          padding: '10px 20px',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          gap: 8
        }}>
          {/* Quick Cargo Filter Bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,0.01)', padding: '6px 0' }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-2)' }}>⚡ Quick Cargo Recommendation:</span>
            <input
              type="number"
              className="form-control"
              style={{ width: 110, height: 30, fontSize: 11.5, borderRadius: 6, background: 'var(--border)' }}
              placeholder="Weight (kg)"
              value={cargoFilter}
              onChange={e => setCargoFilter(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCargoFilterSubmit()}
            />
            <button
              className="btn btn-primary"
              style={{ padding: '0 12px', height: 30, fontSize: 11, borderRadius: 6 }}
              onClick={handleCargoFilterSubmit}
              disabled={!cargoFilter || isNaN(cargoFilter)}
            >
              Analyze
            </button>
          </div>

          {messages.length === 1 && (
            <div>
              <p style={{ margin: 0, fontSize: 10.5, color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase' }}>
                Suggested Questions
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                {suggestions.map((s, idx) => (
                  <button
                    key={idx}
                    className="btn btn-secondary"
                    style={{
                      fontSize: 11.5,
                      padding: '6px 12px',
                      borderRadius: 20,
                      fontWeight: 500,
                      background: 'var(--border)',
                      border: '1px solid transparent'
                    }}
                    onClick={() => handleSuggestionClick(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Chat Input Field */}
        <div style={{
          padding: 14,
          borderTop: '1px solid var(--border)',
          background: 'rgba(255,255,255,.01)',
          display: 'flex',
          gap: 10
        }}>
          <input
            type="text"
            className="form-control"
            style={{ borderRadius: 8, height: 42, background: 'var(--border)' }}
            placeholder="Type your message to TransitOps AI Copilot..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
            disabled={loading}
          />
          <button 
            className="btn btn-primary"
            style={{ borderRadius: 8, padding: '0 18px', height: 42 }}
            onClick={() => handleSendMessage()}
            disabled={loading || !input.trim()}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
