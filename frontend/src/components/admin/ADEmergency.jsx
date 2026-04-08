import React, { useState, useEffect, useCallback } from 'react';

const ADEmergency = ({ api }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [message, setMessage]   = useState('');

  const fetchEmergency = useCallback(async () => {
    try {
      const res = await api.get('/request/all');
      const emergency = res.data.requests.filter(
        r => r.urgency === 'emergency' && r.status === 'pending'
      );
      setRequests(emergency);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    const load = async () => { await fetchEmergency(); };
    load();
  }, [fetchEmergency]);

  const handleFulfill = async (id) => {
    try {
      await api.put(`/request/status/${id}`, { status: 'fulfilled' });
      setMessage('✅ Emergency request marked as fulfilled.');
      fetchEmergency();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Update failed.');
    }
  };

  if (loading) return <div className="dash-card"><p>Loading...</p></div>;

  return (
    <div className="dash-card">
      <div className="dash-card-title">🆘 Emergency Requests</div>
      {message && <div className="alert alert-success">{message}</div>}

      {requests.length === 0 ? (
        <div className="alert alert-success">
          ✅ No active emergency requests right now!
        </div>
      ) : (
        <>
          <div className="alert alert-error" style={{ marginBottom: '20px' }}>
            🚨 {requests.length} active emergency request{requests.length > 1 ? 's' : ''} need immediate attention!
          </div>
          <div className="emergency-list">
            {requests.map(r => (
              <div key={r.id} className="emergency-card">
                <div className="emergency-header">
                  <span className="badge badge-emergency">🆘 EMERGENCY</span>
                  <span className="badge badge-emergency">{r.blood_group}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--gray)' }}>
                    {new Date(r.created_at).toLocaleString()}
                  </span>
                </div>
                <div className="emergency-body">
                  <div className="emergency-info">
                    <div><strong>Requester:</strong> {r.full_name}</div>
                    <div><strong>Phone:</strong> {r.phone || '—'}</div>
                    <div><strong>Hospital:</strong> {r.hospital_name}</div>
                    <div><strong>Location:</strong> {r.location}</div>
                    <div><strong>Units Needed:</strong> {r.units_needed}</div>
                    {r.notes && <div><strong>Notes:</strong> {r.notes}</div>}
                  </div>
                </div>
                <div className="emergency-footer">
                  <button
                    className="btn btn-primary"
                    onClick={() => handleFulfill(r.id)}
                  >
                    ✅ Mark as Fulfilled
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ADEmergency;