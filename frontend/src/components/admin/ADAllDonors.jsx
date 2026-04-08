import React, { useState, useEffect, useCallback } from 'react';

const ADAllDonors = ({ api }) => {
  const [donors, setDonors]     = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [bloodFilter, setBloodFilter] = useState('');

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const fetchDonors = useCallback(async () => {
    try {
      const res = await api.get('/admin/donors');
      setDonors(res.data.donors);
      setFiltered(res.data.donors);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    const load = async () => { await fetchDonors(); };
    load();
  }, [fetchDonors]);

  useEffect(() => {
    let result = donors;
    if (bloodFilter) result = result.filter(d => d.blood_group === bloodFilter);
    if (search) result = result.filter(d =>
      d.full_name.toLowerCase().includes(search.toLowerCase()) ||
      d.email.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(result);
  }, [search, bloodFilter, donors]);

  if (loading) return <div className="dash-card"><p>Loading...</p></div>;

  return (
    <div className="dash-card">
      <div className="dash-card-title">🩸 All Donors</div>

      <div className="table-filters">
        <input
          type="text"
          placeholder="🔍 Search by name or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="filter-input"
        />
        <select value={bloodFilter} onChange={e => setBloodFilter(e.target.value)} className="filter-select">
          <option value="">All Blood Groups</option>
          {bloodGroups.map(bg => <option key={bg} value={bg}>{bg}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <p style={{ color: 'var(--gray)' }}>No donors found.</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Blood Group</th>
                <th>Address</th>
                <th>Last Donation</th>
                <th>Available</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((d, i) => (
                <tr key={d.id}>
                  <td>{i + 1}</td>
                  <td>{d.full_name}</td>
                  <td>{d.email}</td>
                  <td>{d.phone || '—'}</td>
                  <td><span className="badge badge-emergency">{d.blood_group}</span></td>
                  <td>{d.address || '—'}</td>
                  <td>{d.last_donation_date ? new Date(d.last_donation_date).toLocaleDateString() : '—'}</td>
                  <td>
                    <span className={`badge ${d.is_available ? 'badge-approved' : 'badge-revoked'}`}>
                      {d.is_available ? 'Yes' : 'No'}
                    </span>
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

export default ADAllDonors;