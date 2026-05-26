import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Bell, Heart, MessageSquare, UserPlus, Award, Trash2, CheckCircle2, ShieldAlert } from 'lucide-react';

const Notifications = () => {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchNotifications = async () => {
    try {
      const response = await axios.get((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/notifications', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setNotifications(response.data);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchNotifications();
    }
  }, [token]);

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/notifications/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (err) {
      console.error('Error deleting notification:', err);
    }
  };

  const handleClearAll = async () => {
    if (notifications.length === 0) return;
    setActionLoading(true);
    try {
      await axios.delete((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/notifications', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setNotifications([]);
    } catch (err) {
      console.error('Error clearing notifications:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'like':
        return {
          icon: <Heart size={16} className="text-red-500" />,
          bg: 'bg-red-50 dark:bg-red-950/20 border-red-100 dark:border-red-900/20',
        };
      case 'comment':
        return {
          icon: <MessageSquare size={16} className="text-blue-500" />,
          bg: 'bg-blue-50 dark:bg-blue-950/20 border-blue-100 dark:border-blue-900/20',
        };
      case 'follow':
        return {
          icon: <UserPlus size={16} className="text-teal-500" />,
          bg: 'bg-teal-50 dark:bg-teal-950/20 border-teal-100 dark:border-teal-900/20',
        };
      case 'badge':
        return {
          icon: <Award size={16} className="text-yellow-600 dark:text-yellow-400" />,
          bg: 'bg-yellow-50 dark:bg-yellow-950/20 border-yellow-100 dark:border-yellow-900/20',
        };
      default:
        return {
          icon: <Bell size={16} className="text-slate-500" />,
          bg: 'bg-slate-50 dark:bg-slate-900 border-slate-100 dark:border-slate-800',
        };
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-24 pb-16 transition-colors duration-300">
      <div className="max-w-2xl mx-auto px-4">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-6 mb-6">
          <div className="flex items-center space-x-2.5">
            <Bell size={24} className="text-teal-500 animate-pulse" />
            <h1 className="font-display font-black text-2xl text-slate-800 dark:text-white">
              Notifications
            </h1>
          </div>
          {notifications.length > 0 && (
            <button
              onClick={handleClearAll}
              disabled={actionLoading}
              className="text-xs font-bold text-red-500 hover:text-red-650 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-red-200/50 hover:bg-red-50 dark:border-red-900/30 dark:hover:bg-red-950/20 disabled:opacity-50 transition-colors"
            >
              <Trash2 size={12} />
              <span>Clear All</span>
            </button>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((n) => (
              <div key={n} className="h-16 bg-white dark:bg-slate-900 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-3xl p-8 shadow-sm">
            <CheckCircle2 className="mx-auto text-slate-300 dark:text-slate-700 mb-4" size={40} />
            <h3 className="font-display font-bold text-base text-slate-800 dark:text-white">All caught up!</h3>
            <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 font-semibold">
              No new alerts or activity notifications.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notif) => {
              const meta = getNotificationIcon(notif.type);
              return (
                <div 
                  key={notif.id}
                  className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-2xl shadow-sm hover:shadow-md transition-all group"
                >
                  <div className="flex items-center space-x-3.5">
                    {/* Circle Indicator Icon */}
                    <div className={`p-2.5 rounded-xl border ${meta.bg} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                      {meta.icon}
                    </div>

                    <div>
                      <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 leading-snug">
                        {notif.message}
                      </p>
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mt-1 block">
                        {new Date(notif.createdAt).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric', 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Individual Delete Button */}
                  <button
                    onClick={() => handleDelete(notif.id)}
                    className="p-2 text-slate-400 hover:text-red-500 rounded-lg opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all ml-4"
                    title="Remove notification"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};

export default Notifications;
