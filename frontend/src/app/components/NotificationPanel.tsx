import { Bell, CheckCircle, Heart, MessageCircle, Video, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  NotificationItem,
  NotificationType,
} from '../../api/notification';

interface NotificationPanelProps {
  onClose: () => void;
  onNavigate: (route: string) => void;
  onUnreadCountChange?: (count: number) => void;
}

export function NotificationPanel({ onClose, onNavigate, onUnreadCountChange }: NotificationPanelProps) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        setIsLoading(true);
        const data = await getNotifications();
        setNotifications(data);
        onUnreadCountChange?.(data.filter((notification) => !notification.isRead).length);
      } catch (error) {
        console.error('Failed to load notifications', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadNotifications();
  }, [onUnreadCountChange]);

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case 'message':
        return <MessageCircle className="w-5 h-5 text-primary-500" />;
      case 'match':
        return <Heart className="w-5 h-5 text-primary-500" />;
      case 'session':
        return <Video className="w-5 h-5 text-purple-500" />;
      case 'voting':
        return <CheckCircle className="w-5 h-5 text-purple-500" />;
      default:
        return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  const handleNotificationClick = async (notification: NotificationItem) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === notification.id ? { ...item, isRead: true } : item
      )
    );
    onUnreadCountChange?.(
      notifications.filter((item) => item.id !== notification.id && !item.isRead).length,
    );

    markNotificationAsRead(notification.id).catch((error) => {
      console.error('Failed to mark notification as read', error);
    });

    if (notification.actionRoute) {
      onNavigate(notification.actionRoute);
    }

    onClose();
  };

  const unreadCount = notifications.filter((notification) => !notification.isRead).length;

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((notification) => ({ ...notification, isRead: true })));
    onUnreadCountChange?.(0);

    try {
      await markAllNotificationsAsRead();
    } catch (error) {
      console.error('Failed to mark all notifications as read', error);
    }
  };

  return (
    <div className="absolute top-full right-0 mt-2 w-[360px] bg-white rounded-2xl shadow-xl border border-primary-100 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 z-50">
      <div className="absolute -top-2 right-4 w-4 h-4 bg-white border-l border-t border-primary-100 rotate-45" />

      <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-primary-50/30 to-purple-50/30 flex items-center justify-between">
        <div>
          <h3 className="text-gray-900">알림</h3>
          {unreadCount > 0 && (
            <p className="text-sm text-gray-500 mt-1">
              읽지 않은 알림 {unreadCount}개
            </p>
          )}
        </div>
        <div className="flex items-center gap-1">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="rounded-full px-3 py-1 text-xs text-primary-600 hover:bg-primary-50"
            >
              모두 읽음
            </button>
          )}
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="알림 닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="max-h-[32rem] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent hover:scrollbar-thumb-gray-400">
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
              <Bell className="w-8 h-8 text-gray-300 animate-pulse" />
            </div>
            <p className="text-gray-600 mb-1">알림을 불러오는 중입니다</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
              <Bell className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-600 mb-1">새 알림이 없습니다</p>
            <p className="text-sm text-gray-400">중요한 소식이 생기면 알려드릴게요.</p>
          </div>
        ) : (
          <div>
            {notifications.map((notification) => (
              <button
                key={notification.id}
                onClick={() => handleNotificationClick(notification)}
                className={`w-full p-4 flex items-start gap-3 hover:bg-gray-50 active:bg-gray-100 transition-all border-b border-gray-100 last:border-b-0 text-left ${
                  !notification.isRead ? 'bg-primary-50/80 hover:bg-primary-50' : ''
                }`}
              >
                <div
                  className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                    !notification.isRead ? 'bg-primary-100' : 'bg-gray-100'
                  }`}
                >
                  {getIcon(notification.type)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h4 className={!notification.isRead ? 'text-gray-900 font-medium' : 'text-gray-700'}>
                      {notification.title}
                    </h4>
                    {!notification.isRead && (
                      <div className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0 mt-1.5" />
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-1">{notification.description}</p>
                  <p className="text-xs text-gray-500">{notification.timestamp}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
