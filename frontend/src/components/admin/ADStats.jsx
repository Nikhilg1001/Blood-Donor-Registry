import React, { useState, useEffect, useCallback } from 'react';

const ADStats = ({ api }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const res = await api.get('/admin/stats');
      setStats(res.data.stats);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    const load = async () => { await fetchStats(); };
    load();
  }, [fetchStats]);

  if (loading) return <div className="dash-card"><p>Loading stats...</p></div>;

  const cards = [
    { label: 'Total Users',        value: stats?.total_users      || 0, icon: '👥', color: '#3B82F6' },
    { label: 'Pending Approvals',  value: stats?.pending_users    || 0, icon: '⏳', color: '#F59E0B' },
    { label: 'Total Donors',       value: stats?.total_donors     || 0, icon: '🩸', color: '#10B981' },
    { label: 'Pending Requests',   value: stats?.pending_requests || 0, icon: '📋', color: '#8B5CF6' },
    { label: 'Emergency Requests', value: stats?.emergency_requests || 0, icon: '🆘', color: '#EF4444' },
  ];

  return (
    <div>
      <div className="dash-card">
        <div className="dash-card-title">📊 Admin Dashboard</div>
        <div className="stats-cards">
          {cards.map((card, i) => (
            <div className="stat-box" key={i} style={{ borderTop: `4px solid ${card.color}` }}>
              <div className="stat-box-icon">{card.icon}</div>
              <div className="stat-box-value">{card.value}</div>
              <div className="stat-box-label">{card.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="dash-card">
        <div className="dash-card-title">ℹ️ Quick Info</div>
        <div className="info-grid">
          <div className="info-item"><label>Total Registered Users</label><span>{stats?.total_users || 0}</span></div>
          <div className="info-item"><label>Awaiting Approval</label><span>{stats?.pending_users || 0}</span></div>
          <div className="info-item"><label>Active Donors</label><span>{stats?.total_donors || 0}</span></div>
          <div className="info-item"><label>Open Blood Requests</label><span>{stats?.pending_requests || 0}</span></div>
          <div className="info-item"><label>Emergency Cases</label><span>{stats?.emergency_requests || 0}</span></div>
        </div>
      </div>
    </div>
  );
};

export default ADStats;