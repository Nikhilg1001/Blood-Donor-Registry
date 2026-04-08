import React, { useState, useEffect, useCallback } from 'react';

const ADPendingUsers = ({ api, onAction }) => {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const fetchPending = useCallback(async () => {
    try {
      const res = await api.get('/admin/users/pending');
      setUsers(res.data.users);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    const load = async () => { await fetchPending(); };
    load();
  }, [fetchPending]);

  const handleApprove = async (id) => {
    try {
      await api.put(`/admin/users/approve/${id}`);
      setMessage('✅ User approved successfully!');
      fetchPending();
      onAction();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Approval failed.');
    }
  };

  if (loading) return <div className="dash-card"><p>Loading...</p></div>;

  return (
    <div className="dash-card">
      <div className="dash-card-title">⏳ Pending Approvals</div>
      {message && <div className="alert alert-success">{message}</div>}

      {users.length === 0 ? (
        <div className="alert alert-info">No pending users. All caught up! ✅</div>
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
                <th>Age</th>
                <th>Gender</th>
                <th>Registered</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={u.id}>
                  <td>{i + 1}</td>
                  <td>{u.full_name}</td>
                  <td>{u.email}</td>
                  <td>{u.phone || '—'}</td>
                  <td><span className="badge badge-emergency">{u.blood_group}</span></td>
                  <td>{u.age || '—'}</td>
                  <td>{u.gender || '—'}</td>
                  <td>{new Date(u.created_at).toLocaleDateString()}</td>
                  <td>
                    <button
                      className="btn btn-primary"
                      style={{ padding: '6px 16px', fontSize: '0.82rem' }}
                      onClick={() => handleApprove(u.id)}
                    >
                      ✅ Approve
                    </button>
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

export default ADPendingUsers;