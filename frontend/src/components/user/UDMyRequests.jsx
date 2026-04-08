import React, { useState, useEffect, useCallback } from 'react';

const UDMyRequests = ({ api }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [message, setMessage]   = useState('');

  const fetchRequests = useCallback(async () => {
    try {
      const res = await api.get('/request/my');
      setRequests(res.data.requests);
    } catch {
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    const load = async () => { await fetchRequests(); };
    load();
  }, [fetchRequests]);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this request?')) return;
    try {
      await api.put(`/request/cancel/${id}`);
      setMessage('✅ Request cancelled successfully.');
      fetchRequests();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Cancel failed.');
    }
  };

  if (loading) return <div className="dash-card"><p>Loading...</p></div>;

  return (
    <div className="dash-card">
      <div className="dash-card-title">📋 My Blood Requests</div>
      {message && <div className="alert alert-info">{message}</div>}

      {requests.length === 0 ? (
        <p style={{ color: 'var(--gray)' }}>You have not made any blood requests yet.</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Blood Group</th><th>Units</th><th>Hospital</th>
                <th>Location</th><th>Urgency</th><th>Status</th>
                <th>Date</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {requests.map(r => (
                <tr key={r.id}>
                  <td><span className="badge badge-emergency">{r.blood_group}</span></td>
                  <td>{r.units_needed}</td>
                  <td>{r.hospital_name}</td>
                  <td>{r.location}</td>
                  <td><span className={`badge badge-${r.urgency}`}>{r.urgency}</span></td>
                  <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                  <td>{new Date(r.created_at).toLocaleDateString()}</td>
                  <td>
                    {r.status === 'pending' && (
                      <button
                        className="btn btn-outline"
                        style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                        onClick={() => handleCancel(r.id)}
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default UDMyRequests;