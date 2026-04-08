import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/useAuth';
import { createAPI } from '../utils/api';

import UDProfile from '../components/user/UDProfile';
import UDDonorRegister from '../components/user/UDDonorRegister';
import UDBloodRequest from '../components/user/UDBloodRequest';
import UDSearchDonors from '../components/user/UDSearchDonors';
import UDMyRequests from '../components/user/UDMyRequests';
import UDNotifications from '../components/user/UDNotifications';

import './Dashboard.css';

const UserDashboard = () => {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [notifCount, setNotifCount] = useState(0);

  const api = createAPI(token);

    const fetchNotifCount = useCallback(async () => {
        try {
        const res = await api.get('/user/notifications');
        const unread = res.data.notifications.filter(n => !n.is_read).length;
        setNotifCount(unread);
        } catch (err) {
        console.error(err);
        }
    }, [api]);

    useEffect(() => {
        const loadCount = async () => {
        await fetchNotifCount();
        };
        loadCount();
    }, [fetchNotifCount]);

  const tabs = [
    { key: 'profile',       label: 'My Profile',    icon: '👤' },
    { key: 'donor',         label: 'Donor Register', icon: '🩸' },
    { key: 'request',       label: 'Request Blood',  icon: '🆘' },
    { key: 'search',        label: 'Search Donors',  icon: '🔍' },
    { key: 'my-requests',   label: 'My Requests',    icon: '📋' },
    { key: 'notifications', label: 'Notifications',  icon: '🔔' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'profile':       return <UDProfile api={api} />;
      case 'donor':         return <UDDonorRegister api={api} />;
      case 'request':       return <UDBloodRequest api={api} />;
      case 'search':        return <UDSearchDonors api={api} />;
      case 'my-requests':   return <UDMyRequests api={api} />;
      case 'notifications': return <UDNotifications api={api} onRead={fetchNotifCount} />;
      default:              return <UDProfile api={api} />;
    }
  };

  return (
    <div className="dashboard">
      <aside className="dashboard-sidebar">
        <div className="sidebar-header">
          <div className="sidebar-avatar">{user?.full_name?.charAt(0)}</div>
          <div className="sidebar-info">
            <div className="sidebar-name">{user?.full_name}</div>
            <div className="sidebar-role">Donor Member</div>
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
              {tab.key === 'notifications' && notifCount > 0 && (
                <span className="tab-badge">{notifCount}</span>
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

export default UserDashboard;
