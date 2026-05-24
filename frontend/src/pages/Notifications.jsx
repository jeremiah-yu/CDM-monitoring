import { useEffect, useState } from 'react';
import { PageLoader } from '../components/LoadingSpinner';
import { notificationAPI } from '../services/api';

const typeIcons = { alert: '🚨', warning: '⚠️', info: 'ℹ️', success: '✅', email_simulation: '📧' };

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { data } = await notificationAPI.getAll();
      setNotifications(data.data);
      setUnreadCount(data.unreadCount);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const markRead = async (id) => {
    await notificationAPI.markRead(id);
    load();
  };

  const markAllRead = async () => {
    await notificationAPI.markAllRead();
    load();
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-slate-500">{unreadCount} unread notifications</p>
        </div>
        {unreadCount > 0 && (
          <button type="button" onClick={markAllRead} className="btn-secondary text-sm">Mark all read</button>
        )}
      </div>

      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="card text-center text-slate-500 py-8">No notifications yet.</div>
        ) : (
          notifications.map((n) => (
            <div
              key={n._id}
              className={`card flex gap-4 cursor-pointer transition ${!n.isRead ? 'border-l-4 border-l-primary-500 bg-primary-50/50 dark:bg-primary-900/10' : ''}`}
              onClick={() => !n.isRead && markRead(n._id)}
            >
              <span className="text-2xl">{typeIcons[n.type] || 'ℹ️'}</span>
              <div className="flex-1">
                <div className="flex justify-between">
                  <h3 className="font-medium">{n.title}</h3>
                  <span className="text-xs text-slate-500">{new Date(n.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{n.message}</p>
                {n.relatedStudent && (
                  <p className="text-xs text-primary-600 mt-1">
                    Student: {n.relatedStudent.firstName} {n.relatedStudent.lastName}
                  </p>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
