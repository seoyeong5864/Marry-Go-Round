import { ApiError, apiRequest } from './http';

export interface MatchedUser {
  id: string;
  roomId: string;
  name: string;
  age?: number;
  image: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  mbti?: string;
  intro?: string;
  interests?: string[];
}

// 채팅방 목록 API 응답 타입
interface ChatRoomApiItem {
  chatRoomId: string;
  opponentUserId: string;
  opponentName: string;
  opponentImage: string;
  lastMessage: string | null;
  lastMessageAt: string | null;
  lastActivityAt: string;
  unreadCount: number;
}

interface ChatRoomsApiResponse {
  chatRooms: ChatRoomApiItem[];
  nextCursor: string | null;
  hasNext: boolean;
}

export interface ChatMessage {
  id: string;
  clientMessageId?: string;
  pending?: boolean;
  text: string;
  sender: 'me' | 'other';
  timestamp: string;
  date: string;
  status?: 'sending' | 'sent' | 'read' | 'failed';
}

export interface MessagesPage {
  messages: ChatMessage[];
  nextCursor: string | null;
  hasNext: boolean;
}

// 메시지 목록 API 응답 타입
interface MessageApiItem {
  messageId: string;
  senderId: string;
  content: string;
  sentAt: string;
  readAt: string | null;
}

interface MessagesApiResponse {
  messages: MessageApiItem[];
  nextCursor: string | null;
  hasNext: boolean;
}

// accessToken의 JWT payload에서 userId(sub) 추출
export const getMyUserId = (): string | null => {
  const token = localStorage.getItem('accessToken');
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.sub ?? null;
  } catch {
    return null;
  }
};

const mapMessageApiItem = (item: MessageApiItem): ChatMessage => {
  const myUserId = getMyUserId();
  const date = new Date(item.sentAt);
  return {
    id: item.messageId,
    text: item.content,
    sender: String(item.senderId) === myUserId ? 'me' : 'other',
    timestamp: date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false }),
    date: item.sentAt.slice(0, 10),
    status: item.readAt ? 'read' : 'sent',
  };
};


const shouldUseFallback = (error: unknown) => {
  if (error instanceof ApiError) {
    return error.status === 404 || error.status === 405;
  }

  return error instanceof TypeError;
};

export const getChatRooms = async (): Promise<MatchedUser[]> => {
  try {
    const response = await apiRequest<ChatRoomsApiResponse>('/api/chat-rooms');
    const rooms = response.chatRooms.map((room) => ({
      id: room.opponentUserId,
      roomId: String(room.chatRoomId),
      name: room.opponentName,
      image: room.opponentImage,
      lastMessage: room.lastMessage ?? '',
      timestamp: room.lastActivityAt,
      unreadCount: room.unreadCount,
    }));
    return rooms;
  } catch (error) {
    if (shouldUseFallback(error)) {
      return [];
    }

    throw error;
  }
};

export const getChatMessages = async (roomId: string, cursor?: string): Promise<MessagesPage> => {
  try {
    const url = cursor
      ? `/api/chat-rooms/${roomId}/messages?cursor=${encodeURIComponent(cursor)}`
      : `/api/chat-rooms/${roomId}/messages`;
    const response = await apiRequest<MessagesApiResponse>(url);
    return {
      messages: response.messages.map(mapMessageApiItem).reverse(),
      nextCursor: response.nextCursor,
      hasNext: response.hasNext,
    };
  } catch (error) {
    if (shouldUseFallback(error)) {
      return { messages: [], nextCursor: null, hasNext: false };
    }

    throw error;
  }
};

export const markChatRoomAsRead = async (roomId: string): Promise<void> => {
  try {
    await apiRequest<void>(`/api/chat-rooms/${roomId}/read`, {
      method: 'PATCH',
    });
  } catch (error) {
    if (shouldUseFallback(error)) {
      return;
    }

    throw error;
  }
};

