import React, { useState } from 'react';

const UDSearchDonors = ({ api }) => {
  const [bloodGroup, setBloodGroup] = useState('');
  const [donors, setDonors]         = useState([]);
  const [searched, setSearched]     = useState(false);
  const [loading, setLoading]       = useState(false);

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true); setSearched(false);
    try {
      const res = await api.get(`/user/search-donors${bloodGroup ? `?blood_group=${bloodGroup}` : ''}`);
      setDonors(res.data.donors);
      setSearched(true);
    } catch (err) {
        console.error(err);
      setDonors([]);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dash-card">
      <div className="dash-card-title">🔍 Search Donors</div>

      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '16px', marginBottom: '28px', flexWrap: 'wrap' }}>
        <div className="form-group" style={{ flex: 1, minWidth: '200px', marginBottom: 0 }}>
          <label>Filter by Blood Group</label>
          <select value={bloodGroup} onChange={e => setBloodGroup(e.target.value)}>
            <option value="">All Blood Groups</option>
            {bloodGroups.map(bg => <option key={bg} value={bg}>{bg}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? '⏳ Searching...' : '🔍 Search'}
          </button>
        </div>
      </form>

      {searched && donors.length === 0 && (
        <div className="alert alert-info">No available donors found for the selected blood group.</div>
      )}

      {donors.length > 0 && (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Blood Group</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Last Donation</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {donors.map(d => (
                <tr key={d.id}>
                  <td>{d.full_name}</td>
                  <td><span className="badge badge-emergency">{d.blood_group}</span></td>
                  <td>{d.phone || '—'}</td>
                  <td>{d.address || '—'}</td>
                  <td>{d.last_donation_date ? new Date(d.last_donation_date).toLocaleDateString() : '—'}</td>
                  <td><span className="badge badge-approved">Available</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default UDSearchDonors;