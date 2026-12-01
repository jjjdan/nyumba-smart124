import { useCallback, useEffect, useState } from 'react';
import { Bell, Check, CheckCheck, RefreshCw } from 'lucide-react';
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../api/notifications';
import type { Notification as NotificationRecord } from '../api/notifications';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setNotifications(await listNotifications());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const handleMarkRead = async (notification: NotificationRecord) => {
    if (notification.read_at) return;
    setUpdating(true);
    setError('');
    try {
      const updated = await markNotificationRead(notification.id);
      setNotifications(current => current.map(item => item.id === updated.id ? updated : item));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to mark this notification as read.');
    } finally {
      setUpdating(false);
    }
  };

  const handleMarkAllRead = async () => {
    setUpdating(true);
    setError('');
    try {
      await markAllNotificationsRead();
      const readAt = new Date().toISOString();
      setNotifications(current => current.map(item => ({ ...item, read_at: item.read_at || readAt })));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to mark notifications as read.');
    } finally {
      setUpdating(false);
    }
  };

  const unreadCount = notifications.filter(notification => !notification.read_at).length;

  return (
    <section className="space-y-4 rounded-xl border border-white/5 bg-[#121217] p-4">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-black text-white">
            <Bell className="h-4 w-4 text-indigo-400" />
            Notifications
          </h3>
          <p className="mt-1 text-xs text-neutral-500">
            {unreadCount ? `${unreadCount} unread` : 'You’re all caught up.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadNotifications()}
            disabled={loading || updating}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-neutral-300 hover:bg-white/5 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => void handleMarkAllRead()}
            disabled={!unreadCount || updating}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/15 px-3 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25 disabled:opacity-50"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </button>
        </div>
      </header>

      {error && (
        <div role="alert" className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-8 text-xs text-neutral-400">
          <RefreshCw className="h-4 w-4 animate-spin" />
          Loading notifications…
        </div>
      ) : notifications.length === 0 ? (
        <div className="rounded-lg border border-white/5 bg-[#111116] p-8 text-center">
          <Bell className="mx-auto mb-2 h-5 w-5 text-neutral-600" />
          <p className="text-xs text-neutral-400">No notifications yet.</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {notifications.map(notification => (
            <li
              key={notification.id}
              className={`flex items-start justify-between gap-3 rounded-lg border p-3 ${
                notification.read_at
                  ? 'border-white/5 bg-[#111116]'
                  : 'border-indigo-500/20 bg-indigo-500/5'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  {!notification.read_at && <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />}
                  <p className="truncate text-xs font-bold text-white">{notification.title}</p>
                </div>
                <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-neutral-400">{notification.message}</p>
                <time className="mt-2 block text-[10px] text-neutral-600" dateTime={notification.created_at}>
                  {new Date(notification.created_at).toLocaleString()}
                </time>
              </div>
              {!notification.read_at && (
                <button
                  type="button"
                  onClick={() => void handleMarkRead(notification)}
                  disabled={updating}
                  aria-label={`Mark ${notification.title} as read`}
                  className="shrink-0 rounded-lg p-2 text-neutral-400 hover:bg-white/5 hover:text-white disabled:opacity-50"
                >
                  <Check className="h-4 w-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
