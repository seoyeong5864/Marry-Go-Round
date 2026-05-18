import { ApiError, apiRequest } from './http';

export interface MatchedUser {
  id: number;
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
  chatRoomId: number;
  opponentUserId: number;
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
  id: number;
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
  messageId: number;
  senderId: number;
  content: string;
  sentAt: string;
  readAt: string | null;
}

interface MessagesApiResponse {
  messages: MessageApiItem[];
  nextCursor: string | null;
  hasNext: boolean;
}

const mapMessageApiItem = (item: MessageApiItem): ChatMessage => {
  const myUserId = Number(localStorage.getItem('userId'));
  const date = new Date(item.sentAt);
  return {
    id: item.messageId,
    text: item.content,
    sender: item.senderId === myUserId ? 'me' : 'other',
    timestamp: date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false }),
    date: item.sentAt.slice(0, 10),
    status: item.readAt ? 'read' : 'sent',
  };
};


const fallbackMessages: ChatMessage[] = [
  {
    id: 1,
    text: '안녕하세요! 만나서 반가워요 😊',
    sender: 'other',
    timestamp: '오후 2:30',
    date: '2026-04-28',
    status: 'read',
  },
  {
    id: 2,
    text: '안녕하세요! 반갑습니다',
    sender: 'me',
    timestamp: '오후 2:31',
    date: '2026-04-28',
    status: 'read',
  },
  {
    id: 3,
    text: '소개팅 세션 정말 재미있었어요. 다음에 또 대화 나누고 싶어서 메시지 보냈어요. 길이 테스트를 해야하니깐 메시지를 길게 한번 보내볼게요. 줄바꿈이 되는지 확인해볼게요.',
    sender: 'other',
    timestamp: '오후 2:32',
    date: '2026-04-28',
    status: 'read',
  },
  {
    id: 4,
    text: '저도요! 대화 나누면서 정말 즐거웠어요',
    sender: 'me',
    timestamp: '오후 2:33',
    date: '2026-04-29',
    status: 'read',
  },
  {
    id: 5,
    text: '주말에 시간 되시면 커피 한잔 어떠세요?',
    sender: 'other',
    timestamp: '오후 2:35',
    date: '2026-04-29',
    status: 'read',
  },
];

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
      messages: response.messages.map(mapMessageApiItem),
      nextCursor: response.nextCursor,
      hasNext: response.hasNext,
    };
  } catch (error) {
    if (shouldUseFallback(error)) {
      return { messages: fallbackMessages, nextCursor: null, hasNext: false };
    }

    throw error;
  }
};

export const sendChatMessage = async (roomId: string, text: string): Promise<ChatMessage> => {
  try {
    return await apiRequest<ChatMessage>(`/api/chats/rooms/${roomId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
  } catch (error) {
    if (shouldUseFallback(error)) {
      const now = new Date();
      return {
        id: now.getTime(),
        text,
        sender: 'me',
        timestamp: '방금',
        date: now.toISOString().slice(0, 10),
        status: 'sent',
      };
    }

    throw error;
  }
};

export const markChatRoomAsRead = async (roomId: string): Promise<void> => {
  try {
    await apiRequest<void>(`/api/chats/rooms/${roomId}/read`, {
      method: 'POST',
    });
  } catch (error) {
    if (shouldUseFallback(error)) {
      return;
    }

    throw error;
  }
};
