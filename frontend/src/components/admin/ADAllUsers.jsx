import React, { useState, useEffect, useCallback } from 'react';

const ADAllUsers = ({ api, onAction }) => {
  const [users, setUsers]       = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [message, setMessage]   = useState('');
  const [search, setSearch]     = useState('');
  const [filter, setFilter]     = useState('all');

  const fetchUsers = useCallback(async () => {
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data.users);
      setFiltered(res.data.users);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    const load = async () => { await fetchUsers(); };
    load();
  }, [fetchUsers]);

  useEffect(() => {
    let result = users;
    if (filter !== 'all') result = result.filter(u => u.status === filter);
    if (search) result = result.filter(u =>
      u.full_name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(result);
  }, [search, filter, users]);

  const handleApprove = async (id) => {
    try {
      await api.put(`/admin/users/approve/${id}`);
      setMessage('✅ User approved!');
      fetchUsers(); onAction();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed.');
    }
  };

  const handleRevoke = async (id) => {
    if (!window.confirm('Are you sure you want to revoke this user\'s access?')) return;
    try {
      await api.put(`/admin/users/revoke/${id}`);
      setMessage('⛔ User access revoked.');
      fetchUsers(); onAction();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed.');
    }
  };

  if (loading) return <div className="dash-card"><p>Loading...</p></div>;

  return (
    <div className="dash-card">
      <div className="dash-card-title">👥 All Users</div>
      {message && <div className="alert alert-info">{message}</div>}

      <div className="table-filters">
        <input
          type="text"
          placeholder="🔍 Search by name or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="filter-input"
        />
        <select value={filter} onChange={e => setFilter(e.target.value)} className="filter-select">
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="revoked">Revoked</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <p style={{ color: 'var(--gray)' }}>No users found.</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Blood Group</th>
                <th>Phone</th>
                <th>Donor</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u, i) => (
                <tr key={u.id}>
                  <td>{i + 1}</td>
                  <td>{u.full_name}</td>
                  <td>{u.email}</td>
                  <td><span className="badge badge-emergency">{u.blood_group}</span></td>
                  <td>{u.phone || '—'}</td>
                  <td>{u.is_donor ? '✅' : '—'}</td>
                  <td><span className={`badge badge-${u.status}`}>{u.status}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {u.status !== 'approved' && (
                        <button
                          className="btn btn-primary"
                          style={{ padding: '5px 12px', fontSize: '0.8rem' }}
                          onClick={() => handleApprove(u.id)}
                        >
                          ✅ Approve
                        </button>
                      )}
                      {u.status === 'approved' && (
                        <button
                          className="btn btn-outline"
                          style={{ padding: '5px 12px', fontSize: '0.8rem' }}
                          onClick={() => handleRevoke(u.id)}
                        >
                          ⛔ Revoke
                        </button>
                      )}
                    </div>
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

export default ADAllUsers;