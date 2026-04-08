import React, { useState, useEffect, useCallback } from 'react';

const UDDonorRegister = ({ api }) => {
  const [donor, setDonor]       = useState(null);
  const [loading, setLoading]   = useState(true);
  const [message, setMessage]   = useState('');
  const [error, setError]       = useState('');
  const [history, setHistory]   = useState([]);
  const [formData, setFormData] = useState({ last_donation_date: '', medical_conditions: '' });

  const fetchDonorProfile = useCallback(async () => {
    try {
      const res = await api.get('/donor/profile');
      setDonor(res.data.donor);
    } catch {
      setDonor(null);
    } finally {
      setLoading(false);
    }
  }, [api]);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await api.get('/donor/history');
      setHistory(res.data.history);
    } catch {
      setHistory([]);
    }
  }, [api]);

  useEffect(() => {
    const load = async () => {
      await fetchDonorProfile();
      await fetchHistory();
    };
    load();
  }, [fetchDonorProfile, fetchHistory]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError(''); setMessage('');
    try {
      await api.post('/donor/register', formData);
      setMessage('✅ Registered as donor successfully!');
      fetchDonorProfile();
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    }
  };

  const toggleAvailability = async () => {
    try {
      await api.put('/donor/availability', { is_available: !donor.is_available });
      fetchDonorProfile();
    } catch {
      setError('Failed to update availability.');
    }
  };

  if (loading) return <div className="dash-card"><p>Loading...</p></div>;

  return (
    <div>
      {!donor ? (
        <div className="dash-card">
          <div className="dash-card-title">🩸 Register as Donor</div>
          {message && <div className="alert alert-success">{message}</div>}
          {error   && <div className="alert alert-error">{error}</div>}
          <p style={{ color: 'var(--gray)', marginBottom: '24px' }}>
            Register yourself as a blood donor to help people in need.
          </p>
          <form onSubmit={handleRegister}>
            <div className="form-group">
              <label>Last Donation Date (if any)</label>
              <input
                type="date"
                value={formData.last_donation_date}
                onChange={e => setFormData({ ...formData, last_donation_date: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Medical Conditions (if any)</label>
              <textarea
                rows="3"
                placeholder="Enter any medical conditions or leave blank"
                value={formData.medical_conditions}
                onChange={e => setFormData({ ...formData, medical_conditions: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary">🩸 Register as Donor</button>
          </form>
        </div>
      ) : (
        <div>
          <div className="dash-card">
            <div className="dash-card-title">🩸 Donor Profile</div>
            {message && <div className="alert alert-success">{message}</div>}
            {error   && <div className="alert alert-error">{error}</div>}
            <div className="info-grid">
              <div className="info-item"><label>Blood Group</label><span>{donor.blood_group}</span></div>
              <div className="info-item"><label>Last Donation</label><span>{donor.last_donation_date ? new Date(donor.last_donation_date).toLocaleDateString() : '—'}</span></div>
              <div className="info-item"><label>Medical Conditions</label><span>{donor.medical_conditions || '—'}</span></div>
              <div className="info-item"><label>Availability</label><span>{donor.is_available ? '✅ Available' : '❌ Not Available'}</span></div>
            </div>
            <button
              className={`btn ${donor.is_available ? 'btn-outline' : 'btn-primary'}`}
              style={{ marginTop: '20px' }}
              onClick={toggleAvailability}
            >
              {donor.is_available ? '❌ Mark Unavailable' : '✅ Mark Available'}
            </button>
          </div>

          <div className="dash-card">
            <div className="dash-card-title">📋 Donation History</div>
            {history.length === 0 ? (
              <p style={{ color: 'var(--gray)' }}>No donation history yet.</p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th><th>Units</th><th>Hospital</th><th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map(h => (
                      <tr key={h.id}>
                        <td>{new Date(h.donation_date).toLocaleDateString()}</td>
                        <td>{h.units_donated}</td>
                        <td>{h.hospital_name || '—'}</td>
                        <td>{h.notes || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UDDonorRegister;