import { ApiError, apiRequest } from './http';

export interface MatchedUser {
  id: number;
  roomId: string;
  name: string;
  age: number;
  image: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  mbti?: string;
  intro?: string;
  interests?: string[];
}

export interface ChatMessage {
  id: number;
  text: string;
  sender: 'me' | 'other';
  timestamp: string;
  date: string;
  status?: 'sending' | 'sent' | 'read' | 'failed';
}

const fallbackMatchedUsers: MatchedUser[] = [
  {
    id: 1,
    roomId: 'room-1',
    name: '지은',
    age: 28,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAzibU0b9Gd_S0SwZ91c4whslhgzkjM4p2pPmUq-nXyWvz0cszPM3sSUup0KM4VkVBHldZ2tLcDCBs4765xkF7nW41MAlFD7nAsImyU-dfp2RJ1HX9PHwQnP676KdrHNSXAVafQXUFW6Rwi9vdPWhzSUzC8UKse-hgpWbjij3MGF85RyX6q9M5GbuHHMQC3bLZ8UevoxMT_iWl3VQm0FPjvUcamMiWmJndWr2GSPtJ3vVERhSTOZDPp29lRyuTNxYKBCWCvEAGYJ2s7',
    lastMessage: '주말에 시간 괜찮으시면 커피 한잔 어떠세요?',
    timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    unreadCount: 2,
    mbti: 'ENFP',
    intro: '음악과 전시회를 좋아하는 마케터입니다. 새로운 사람들과의 만남을 기대하고 있어요.',
    interests: ['음악', '전시회', '카페'],
  },
  {
    id: 2,
    roomId: 'room-2',
    name: '민주',
    age: 30,
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80',
    lastMessage: '오늘 대화 정말 즐거웠어요.',
    timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    unreadCount: 0,
    mbti: 'INFJ',
    intro: '차분한 대화와 작은 전시를 좋아합니다.',
    interests: ['독서', '전시', '산책'],
  },
  {
    id: 3,
    roomId: 'room-3',
    name: '서연',
    age: 27,
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
    lastMessage: '다음에는 같이 전시 보러 가요.',
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    unreadCount: 1,
    mbti: 'ENTJ',
    intro: '새로운 경험과 깊이 있는 대화를 좋아합니다.',
    interests: ['러닝', '영화', '맛집'],
  },
  {
    id: 4,
    roomId: 'room-4',
    name: '도윤',
    age: 29,
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
    lastMessage: '추천해주신 카페 저장해뒀어요.',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    unreadCount: 0,
    mbti: 'ISFP',
    intro: '부담스럽지 않게 웃으면서 이야기하는 시간을 좋아합니다.',
    interests: ['카페', '사진', '산책'],
  },
];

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
    const rooms = await apiRequest<MatchedUser[]>('/api/chats/rooms');
    return rooms.length ? rooms : fallbackMatchedUsers;
  } catch (error) {
    if (shouldUseFallback(error)) {
      return fallbackMatchedUsers;
    }

    throw error;
  }
};

export const getChatMessages = async (roomId: string): Promise<ChatMessage[]> => {
  try {
    const messages = await apiRequest<ChatMessage[]>(`/api/chats/rooms/${roomId}/messages`);
    return messages.length ? messages : fallbackMessages;
  } catch (error) {
    if (shouldUseFallback(error)) {
      return fallbackMessages;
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
