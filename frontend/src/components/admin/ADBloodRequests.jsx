import React, { useState, useEffect, useCallback } from 'react';

const ADBloodRequests = ({ api }) => {
  const [requests, setRequests] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [message, setMessage]   = useState('');
  const [filter, setFilter]     = useState('all');

  const fetchRequests = useCallback(async () => {
    try {
      const res = await api.get('/request/all');
      setRequests(res.data.requests);
      setFiltered(res.data.requests);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    const load = async () => { await fetchRequests(); };
    load();
  }, [fetchRequests]);

  useEffect(() => {
    if (filter === 'all') {
      setFiltered(requests);
    } else {
      setFiltered(requests.filter(r => r.status === filter));
    }
  }, [filter, requests]);

  const handleStatus = async (id, status) => {
    try {
      await api.put(`/request/status/${id}`, { status });
      setMessage(`✅ Request marked as ${status}.`);
      fetchRequests();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Update failed.');
    }
  };

  if (loading) return <div className="dash-card"><p>Loading...</p></div>;

  return (
    <div className="dash-card">
      <div className="dash-card-title">📋 Blood Requests</div>
      {message && <div className="alert alert-info">{message}</div>}

      <div className="table-filters">
        <select value={filter} onChange={e => setFilter(e.target.value)} className="filter-select">
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="fulfilled">Fulfilled</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <p style={{ color: 'var(--gray)' }}>No requests found.</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Requester</th>
                <th>Blood Group</th>
                <th>Units</th>
                <th>Hospital</th>
                <th>Location</th>
                <th>Urgency</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, i) => (
                <tr key={r.id}>
                  <td>{i + 1}</td>
                  <td>
                    <div>{r.full_name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--gray)' }}>{r.phone}</div>
                  </td>
                  <td><span className="badge badge-emergency">{r.blood_group}</span></td>
                  <td>{r.units_needed}</td>
                  <td>{r.hospital_name}</td>
                  <td>{r.location}</td>
                  <td><span className={`badge badge-${r.urgency}`}>{r.urgency}</span></td>
                  <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                  <td>{new Date(r.created_at).toLocaleDateString()}</td>
                  <td>
                    {r.status === 'pending' && (
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          className="btn btn-primary"
                          style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                          onClick={() => handleStatus(r.id, 'fulfilled')}
                        >
                          ✅ Fulfill
                        </button>
                        <button
                          className="btn btn-outline"
                          style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                          onClick={() => handleStatus(r.id, 'cancelled')}
                        >
                          ❌ Cancel
                        </button>
                      </div>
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

export default ADBloodRequests;