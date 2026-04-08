import React, { useState, useEffect, useCallback } from 'react';

const UDProfile = ({ api }) => {
  const [profile, setProfile]   = useState(null);
  const [editing, setEditing]   = useState(false);
  const [formData, setFormData] = useState({});
  const [message, setMessage]   = useState('');
  const [error, setError]       = useState('');
  const [pwData, setPwData]     = useState({ old_password: '', new_password: '', confirm_password: '' });
  const [pwMessage, setPwMessage] = useState('');
  const [pwError, setPwError]   = useState('');

  const fetchProfile = useCallback(async () => {
    try {
      const res = await api.get('/user/profile');
      setProfile(res.data.user);
      setFormData(res.data.user);
    } catch {
      setError('Failed to load profile.');
    }
  }, [api]);

  useEffect(() => {
    const load = async () => { await fetchProfile(); };
    load();
  }, [fetchProfile]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put('/user/profile', formData);
      setMessage('✅ Profile updated successfully!');
      setEditing(false);
      fetchProfile();
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed.');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwError(''); setPwMessage('');
    if (pwData.new_password !== pwData.confirm_password) {
      setPwError('Passwords do not match.');
      return;
    }
    try {
      await api.put('/user/change-password', {
        old_password: pwData.old_password,
        new_password: pwData.new_password
      });
      setPwMessage('✅ Password changed successfully!');
      setPwData({ old_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      setPwError(err.response?.data?.message || 'Password change failed.');
    }
  };

  if (!profile) return <div className="dash-card"><p>Loading profile...</p></div>;

  return (
    <div>
      <div className="dash-card">
        <div className="dash-card-title">👤 My Profile</div>

        {message && <div className="alert alert-success">{message}</div>}
        {error   && <div className="alert alert-error">{error}</div>}

        {!editing ? (
          <>
            <div className="info-grid">
              <div className="info-item"><label>Full Name</label><span>{profile.full_name}</span></div>
              <div className="info-item"><label>Email</label><span>{profile.email}</span></div>
              <div className="info-item"><label>Phone</label><span>{profile.phone || '—'}</span></div>
              <div className="info-item"><label>Blood Group</label><span>{profile.blood_group}</span></div>
              <div className="info-item"><label>Age</label><span>{profile.age || '—'}</span></div>
              <div className="info-item"><label>Gender</label><span>{profile.gender || '—'}</span></div>
              <div className="info-item"><label>Address</label><span>{profile.address || '—'}</span></div>
              <div className="info-item"><label>Donor Status</label><span>{profile.is_donor ? '✅ Registered Donor' : '❌ Not a Donor'}</span></div>
            </div>
            <button className="btn btn-primary" style={{ marginTop: '20px' }} onClick={() => setEditing(true)}>
              ✏️ Edit Profile
            </button>
          </>
        ) : (
          <form onSubmit={handleUpdate}>
            <div className="form-row">
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" value={formData.full_name || ''} onChange={e => setFormData({ ...formData, full_name: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input type="text" value={formData.phone || ''} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Age</label>
                <input type="number" value={formData.age || ''} onChange={e => setFormData({ ...formData, age: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Gender</label>
                <select value={formData.gender || ''} onChange={e => setFormData({ ...formData, gender: e.target.value })}>
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Address</label>
              <textarea value={formData.address || ''} onChange={e => setFormData({ ...formData, address: e.target.value })} rows="3" />
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="submit" className="btn btn-primary">💾 Save Changes</button>
              <button type="button" className="btn btn-outline" onClick={() => setEditing(false)}>Cancel</button>
            </div>
          </form>
        )}
      </div>

      <div className="dash-card">
        <div className="dash-card-title">🔐 Change Password</div>
        {pwMessage && <div className="alert alert-success">{pwMessage}</div>}
        {pwError   && <div className="alert alert-error">{pwError}</div>}
        <form onSubmit={handlePasswordChange}>
          <div className="form-group">
            <label>Current Password</label>
            <input type="password" value={pwData.old_password} onChange={e => setPwData({ ...pwData, old_password: e.target.value })} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>New Password</label>
              <input type="password" value={pwData.new_password} onChange={e => setPwData({ ...pwData, new_password: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Confirm New Password</label>
              <input type="password" value={pwData.confirm_password} onChange={e => setPwData({ ...pwData, confirm_password: e.target.value })} required />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">🔐 Change Password</button>
        </form>
      </div>
    </div>
  );
};

export default UDProfile;