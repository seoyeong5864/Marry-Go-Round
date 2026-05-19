// localStorage 기반 인앱 알림 저장·조회
import type { NotificationItem, NotificationType } from '../api/notification';

const STORAGE_KEY = 'a102_in_app_notifications';
const MAX_NOTIFICATIONS = 100;

export type AddNotificationInput = {
  type: NotificationType;
  title: string;
  description: string;
  actionRoute?: string;
  /** 동일 키 알림 중복 방지 */
  dedupeKey?: string;
};

function loadRaw(): NotificationItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as NotificationItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRaw(items: NotificationItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_NOTIFICATIONS)));
}

export function formatRelativeTime(createdAt: number): string {
  const diffMs = Date.now() - createdAt;
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 1) return '방금';
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay === 1) return '어제';
  return `${diffDay}일 전`;
}

export function listNotifications(): NotificationItem[] {
  return loadRaw()
    .map((item) => {
      const createdAt = item.createdAt ?? item.id;
      return {
        ...item,
        createdAt,
        timestamp: formatRelativeTime(createdAt),
      };
    })
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function getUnreadCount(): number {
  return loadRaw().filter((n) => !n.isRead).length;
}

export function addNotification(input: AddNotificationInput): NotificationItem | null {
  const items = loadRaw();
  if (input.dedupeKey && items.some((n) => n.dedupeKey === input.dedupeKey)) {
    return null;
  }

  const createdAt = Date.now();
  const notification: NotificationItem = {
    id: createdAt,
    type: input.type,
    title: input.title,
    description: input.description,
    timestamp: formatRelativeTime(createdAt),
    createdAt,
    isRead: false,
    actionRoute: input.actionRoute,
    dedupeKey: input.dedupeKey,
  };

  saveRaw([notification, ...items]);
  return notification;
}

export function markNotificationAsRead(notificationId: number): void {
  const items = loadRaw().map((n) =>
    n.id === notificationId ? { ...n, isRead: true } : n,
  );
  saveRaw(items);
}

export function markAllNotificationsAsRead(): void {
  saveRaw(loadRaw().map((n) => ({ ...n, isRead: true })));
}

export const ACTIVE_SESSION_STORAGE_KEY = 'a102_activeSessionId';

export function setActiveSessionId(sessionId: string | null) {
  if (sessionId) {
    localStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, sessionId);
  } else {
    localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
  }
}

export function getActiveSessionId(): string | null {
  return localStorage.getItem(ACTIVE_SESSION_STORAGE_KEY);
}
