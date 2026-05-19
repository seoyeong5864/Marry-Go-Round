// 인앱 알림 상태·배지·채팅방 포커스를 전역으로 제공하는 Context
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { NotificationItem } from '../api/notification';
import {
  addNotification as storeAdd,
  getUnreadCount,
  listNotifications,
  markAllNotificationsAsRead as storeMarkAllRead,
  markNotificationAsRead as storeMarkRead,
  setActiveSessionId,
  type AddNotificationInput,
} from './notificationStore';

type NotificationContextValue = {
  notifications: NotificationItem[];
  unreadCount: number;
  refresh: () => void;
  addNotification: (input: AddNotificationInput) => NotificationItem | null;
  markAsRead: (id: number) => void;
  markAllAsRead: () => void;
  activeChatRoomId: string | null;
  setActiveChatRoomId: (roomId: string | null) => void;
  trackSession: (sessionId: string | null) => void;
};

const NotificationContext = createContext<NotificationContextValue | null>(null);

export function NotificationProvider({
  enabled,
  children,
}: {
  enabled: boolean;
  children: ReactNode;
}) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeChatRoomId, setActiveChatRoomId] = useState<string | null>(null);

  const refresh = useCallback(() => {
    setNotifications(listNotifications());
    setUnreadCount(getUnreadCount());
  }, []);

  useEffect(() => {
    if (!enabled) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    refresh();
  }, [enabled, refresh]);

  const addNotification = useCallback(
    (input: AddNotificationInput) => {
      if (!enabled) return null;
      const created = storeAdd(input);
      if (created) refresh();
      return created;
    },
    [enabled, refresh],
  );

  const markAsRead = useCallback(
    (id: number) => {
      storeMarkRead(id);
      refresh();
    },
    [refresh],
  );

  const markAllAsRead = useCallback(() => {
    storeMarkAllRead();
    refresh();
  }, [refresh]);

  const trackSession = useCallback((sessionId: string | null) => {
    setActiveSessionId(sessionId);
  }, []);

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      refresh,
      addNotification,
      markAsRead,
      markAllAsRead,
      activeChatRoomId,
      setActiveChatRoomId,
      trackSession,
    }),
    [
      notifications,
      unreadCount,
      refresh,
      addNotification,
      markAsRead,
      markAllAsRead,
      activeChatRoomId,
      trackSession,
    ],
  );

  return (
    <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return ctx;
}

export function useNotificationsOptional() {
  return useContext(NotificationContext);
}
