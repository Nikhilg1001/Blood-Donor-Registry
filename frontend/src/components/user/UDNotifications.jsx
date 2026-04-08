import React, { useState, useEffect, useCallback } from 'react';

const UDNotifications = ({ api, onRead }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await api.get('/user/notifications');
      setNotifications(res.data.notifications);
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    const load = async () => { await fetchNotifications(); };
    load();
  }, [fetchNotifications]);

  const handleMarkRead = async (id) => {
    try {
      await api.put(`/user/notifications/${id}/read`);
      fetchNotifications();
      onRead();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    const unread = notifications.filter(n => !n.is_read);
    await Promise.all(unread.map(n => api.put(`/user/notifications/${n.id}/read`)));
    fetchNotifications();
    onRead();
  };

  if (loading) return <div className="dash-card"><p>Loading...</p></div>;

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="dash-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', paddingBottom: '14px', borderBottom: '2px solid var(--red)' }}>
        <div className="dash-card-title" style={{ margin: 0, padding: 0, border: 'none' }}>
          🔔 Notifications {unreadCount > 0 && <span className="tab-badge">{unreadCount}</span>}
        </div>
        {unreadCount > 0 && (
          <button
            className="btn btn-outline"
            style={{ padding: '6px 16px', fontSize: '0.85rem' }}
            onClick={handleMarkAllRead}
          >
            Mark All Read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <p style={{ color: 'var(--gray)' }}>No notifications yet.</p>
      ) : (
        <div className="notif-list">
          {notifications.map(n => (
            <div key={n.id} className={`notif-item ${!n.is_read ? 'unread' : ''}`}>
              <div className="notif-message">{n.message}</div>
              <div className="notif-footer">
                <span className="notif-time">{new Date(n.created_at).toLocaleString()}</span>
                {!n.is_read && (
                  <button
                    className="btn btn-ghost"
                    style={{ padding: '4px 12px', fontSize: '0.8rem' }}
                    onClick={() => handleMarkRead(n.id)}
                  >
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UDNotifications;