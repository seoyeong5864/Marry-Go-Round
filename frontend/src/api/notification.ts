import { ApiError, apiRequest } from './http';

export type NotificationType = 'message' | 'match' | 'session' | 'voting' | 'account';

export interface NotificationItem {
  id: number;
  type: NotificationType;
  title: string;
  description: string;
  timestamp: string;
  isRead: boolean;
  actionRoute?: string;
}

const fallbackNotifications: NotificationItem[] = [
  {
    id: 1,
    type: 'message',
    title: '새 메시지',
    description: '지윤님이 메시지를 보냈습니다.',
    timestamp: '2분 전',
    isRead: false,
    actionRoute: 'splitChat',
  },
  {
    id: 2,
    type: 'match',
    title: '매칭 성공',
    description: '민지님과 서로 호감을 선택했어요.',
    timestamp: '1시간 전',
    isRead: false,
    actionRoute: 'splitChat',
  },
  {
    id: 3,
    type: 'session',
    title: '소개팅 세션 시작 예정',
    description: '오늘 오후 8시에 소개팅 세션이 시작됩니다.',
    timestamp: '3시간 전',
    isRead: true,
    actionRoute: 'waitingRoom',
  },
  {
    id: 4,
    type: 'voting',
    title: '투표 마감 임박',
    description: '호감 투표 마감까지 1시간 남았습니다.',
    timestamp: '5시간 전',
    isRead: true,
    actionRoute: 'voting',
  },
  {
    id: 5,
    type: 'account',
    title: '프로필 인증 완료',
    description: '프로필 인증이 정상적으로 완료되었습니다.',
    timestamp: '어제',
    isRead: true,
    actionRoute: 'profile',
  },
];

const shouldUseFallback = (error: unknown) => {
  if (error instanceof ApiError) {
    return error.status === 404 || error.status === 405;
  }

  return error instanceof TypeError;
};

export const getNotifications = async (): Promise<NotificationItem[]> => {
  try {
    const notifications = await apiRequest<NotificationItem[]>('/api/notifications');
    return notifications;
  } catch (error) {
    if (shouldUseFallback(error)) {
      return fallbackNotifications;
    }

    throw error;
  }
};

export const getUnreadNotificationCount = async (): Promise<number> => {
  try {
    const response = await apiRequest<{ count: number }>('/api/notifications/unread-count');
    return response.count;
  } catch (error) {
    if (shouldUseFallback(error)) {
      return fallbackNotifications.filter((notification) => !notification.isRead).length;
    }

    throw error;
  }
};

export const markNotificationAsRead = async (notificationId: number): Promise<void> => {
  try {
    await apiRequest<void>(`/api/notifications/${notificationId}/read`, {
      method: 'POST',
    });
  } catch (error) {
    if (shouldUseFallback(error)) {
      return;
    }

    throw error;
  }
};

export const markAllNotificationsAsRead = async (): Promise<void> => {
  try {
    await apiRequest<void>('/api/notifications/read-all', {
      method: 'POST',
    });
  } catch (error) {
    if (shouldUseFallback(error)) {
      return;
    }

    throw error;
  }
};
