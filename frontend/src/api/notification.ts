import {
  addNotification as storeAdd,
  getUnreadCount as storeUnreadCount,
  listNotifications,
  markAllNotificationsAsRead as storeMarkAllRead,
  markNotificationAsRead as storeMarkRead,
  type AddNotificationInput,
} from '../notifications/notificationStore';

export type NotificationType = 'message' | 'match' | 'session' | 'voting' | 'account';

export interface NotificationItem {
  id: number;
  type: NotificationType;
  title: string;
  description: string;
  timestamp: string;
  createdAt: number;
  isRead: boolean;
  actionRoute?: string;
  dedupeKey?: string;
}

export type { AddNotificationInput };

export const getNotifications = async (): Promise<NotificationItem[]> => {
  return listNotifications();
};

export const getUnreadNotificationCount = async (): Promise<number> => {
  return storeUnreadCount();
};

export const markNotificationAsRead = async (notificationId: number): Promise<void> => {
  storeMarkRead(notificationId);
};

export const markAllNotificationsAsRead = async (): Promise<void> => {
  storeMarkAllRead();
};

export const pushNotification = (input: AddNotificationInput): NotificationItem | null => {
  return storeAdd(input);
};
