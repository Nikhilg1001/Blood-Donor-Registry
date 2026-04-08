import React, { useState } from 'react';

const UDBloodRequest = ({ api }) => {
  const [formData, setFormData] = useState({
    blood_group: '', units_needed: 1,
    hospital_name: '', location: '',
    urgency: 'normal', notes: ''
  });
  const [message, setMessage] = useState('');
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setMessage('');
    try {
      await api.post('/request', formData);
      setMessage('✅ Blood request submitted successfully!');
      setFormData({ blood_group: '', units_needed: 1, hospital_name: '', location: '', urgency: 'normal', notes: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dash-card">
      <div className="dash-card-title">🆘 Request Blood</div>
      {message && <div className="alert alert-success">{message}</div>}
      {error   && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label>Blood Group Required *</label>
            <select value={formData.blood_group} onChange={e => setFormData({ ...formData, blood_group: e.target.value })} required>
              <option value="">Select Blood Group</option>
              {bloodGroups.map(bg => <option key={bg} value={bg}>{bg}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Units Needed *</label>
            <input
              type="number" min="1" max="10"
              value={formData.units_needed}
              onChange={e => setFormData({ ...formData, units_needed: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Hospital Name *</label>
            <input
              type="text"
              placeholder="Enter hospital name"
              value={formData.hospital_name}
              onChange={e => setFormData({ ...formData, hospital_name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Location *</label>
            <input
              type="text"
              placeholder="City / Address"
              value={formData.location}
              onChange={e => setFormData({ ...formData, location: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Urgency Level</label>
          <select value={formData.urgency} onChange={e => setFormData({ ...formData, urgency: e.target.value })}>
            <option value="normal">🟢 Normal</option>
            <option value="urgent">🟡 Urgent</option>
            <option value="emergency">🔴 Emergency</option>
          </select>
        </div>

        <div className="form-group">
          <label>Additional Notes</label>
          <textarea
            rows="3"
            placeholder="Any additional information..."
            value={formData.notes}
            onChange={e => setFormData({ ...formData, notes: e.target.value })}
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? '⏳ Submitting...' : '🆘 Submit Request'}
        </button>
      </form>
    </div>
  );
};

export default UDBloodRequest;