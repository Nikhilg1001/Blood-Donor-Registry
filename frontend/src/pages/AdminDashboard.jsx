import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/useAuth';
import { createAPI } from '../utils/api';

import ADStats from '../components/admin/ADStats';
import ADPendingUsers from '../components/admin/ADPendingUsers';
import ADAllUsers from '../components/admin/ADAllUsers';
import ADAllDonors from '../components/admin/ADAllDonors';
import ADBloodRequests from '../components/admin/ADBloodRequests';
import ADEmergency from '../components/admin/ADEmergency';

import './Dashboard.css';

const AdminDashboard = () => {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState('stats');
  const [pendingCount, setPendingCount] = useState(0);

  const api = createAPI(token);

  const fetchPendingCount = useCallback(async () => {
    try {
      const res = await api.get('/admin/users/pending');
      setPendingCount(res.data.users.length);
    } catch (err) {
      console.error(err);
    }
  }, [api]);

  useEffect(() => {
    const load = async () => { await fetchPendingCount(); };
    load();
  }, [fetchPendingCount]);

  const tabs = [
    { key: 'stats',     label: 'Dashboard',     icon: '📊' },
    { key: 'pending',   label: 'Pending Users',  icon: '⏳' },
    { key: 'users',     label: 'All Users',      icon: '👥' },
    { key: 'donors',    label: 'All Donors',     icon: '🩸' },
    { key: 'requests',  label: 'Blood Requests', icon: '📋' },
    { key: 'emergency', label: 'Emergency',      icon: '🆘' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'stats':     return <ADStats api={api} />;
      case 'pending':   return <ADPendingUsers api={api} onAction={fetchPendingCount} />;
      case 'users':     return <ADAllUsers api={api} onAction={fetchPendingCount} />;
      case 'donors':    return <ADAllDonors api={api} />;
      case 'requests':  return <ADBloodRequests api={api} />;
      case 'emergency': return <ADEmergency api={api} />;
      default:          return <ADStats api={api} />;
    }
  };

  return (
    <div className="dashboard">
      <aside className="dashboard-sidebar">
        <div className="sidebar-header">
          <div className="sidebar-avatar admin-avatar">
            {user?.full_name?.charAt(0)}
          </div>
          <div className="sidebar-info">
            <div className="sidebar-name">{user?.full_name}</div>
            <div className="sidebar-role">Administrator</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {tabs.map(tab => (
            <button
              key={tab.key}
              className={`sidebar-tab ${activeTab === tab.key ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              <span className="tab-icon">{tab.icon}</span>
              <span className="tab-label">{tab.label}</span>
              {tab.key === 'pending' && pendingCount > 0 && (
                <span className="tab-badge">{pendingCount}</span>
              )}
            </button>
          ))}
        </nav>
      </aside>

      <main className="dashboard-main">
        <div className="dashboard-content">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
