import { ApiError, apiRequest } from './http';

export interface FeaturedSession {
  id: string;
  title: string;
  description: string;
  startsAt: string;
  statusLabel: string;
  seatsNotice: string;
  isRegistered: boolean;
  instructions: string[];
}

export interface WaitingRoomSession {
  id: string;
  title: string;
  startsAt: string;
  entryOpensAt: string;
  entryClosesAt: string;
  memoPlaceholder: string;
  deviceTips: string[];
}

export interface VideoCallPartner {
  id: string;
  name: string;
  age: number;
  nickname: string;
  birthday: string;
  mbti: string;
  physical: string;
  job: string;
  interests: string[];
  intro: string;
  imageUrl: string;
}

export interface VideoCallSession {
  sessionId: string;
  openViduSessionId: string;
  openViduToken: string;
  roundNumber: number;
  partnerId: string;
  partner: VideoCallPartner;
  remainingSeconds: number;
  memoPlaceholder: string;
}

export interface VoteCandidate {
  id: number;
  name: string;
  image: string;
  nickname: string;
  birthday: string;
  age: number;
  mbti: string;
  physical: string;
  job: string;
  company: string;
  school: string;
  major: string;
  intro: string;
  drinking: string;
  smoking: string;
  religion: string;
  lifestyle: string[];
  preferredSpots: string[];
}

export interface VotingSession {
  sessionId: string;
  maxSelections: number;
  remainingSeconds: number;
  memoPlaceholder: string;
  candidates: VoteCandidate[];
}

const fallbackSession: FeaturedSession = {
  id: 'featured-session',
  title: '새로운 인연을 만나보세요.',
  description:
    '끝없는 스와이프 대신, 정해진 시간에 시작되는 온라인 소개팅에 참여해보세요. 몇 가지 질문을 바탕으로 어울리는 상대와 짧지만 의미 있는 대화를 나눌 수 있습니다.',
  startsAt: '오늘 밤 8시 시작',
  statusLabel: '참여 가능',
  seatsNotice: '참여 인원이 제한되어 있어요',
  isRegistered: false,
  instructions: [
    '세션 시작 10분 전부터 입장할 수 있습니다.',
    '시작 시간이 지나면 입장이 제한될 수 있습니다.',
    '입장 전에 카메라와 마이크 상태를 한 번 더 확인해주세요.',
    '한 사람과 약 5분 동안 대화를 나눕니다.',
    '대화 후 기억하고 싶은 점을 간단히 메모해보세요.',
  ],
};

const fallbackWaitingRoomSession: WaitingRoomSession = {
  id: fallbackSession.id,
  title: '온라인 소개팅 대기실',
  startsAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
  entryOpensAt: new Date().toISOString(),
  entryClosesAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
  memoPlaceholder: '대화를 위한 메모를 작성해보세요',
  deviceTips: [
    '조용한 환경에서 진행해주세요',
    '밝은 곳에서 얼굴이 잘 보이도록 해주세요',
    '이어폰 사용을 권장합니다',
  ],
};

const fallbackPartner: VideoCallPartner = {
  id: 'partner-fallback',
  name: 'Ji-eun',
  age: 28,
  nickname: 'jieun_28',
  birthday: '1997.04.12',
  mbti: 'ENFP',
  physical: '163cm',
  job: '마케터',
  interests: ['음악', '전시', '카페'],
  intro:
    '대화를 진심으로 나누는 마케터입니다. 주말에는 예쁜 카페를 찾아다니거나 전시회를 보는 것을 좋아해요. 함께 즐거운 대화를 나눠봐요!',
  imageUrl:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAzibU0b9Gd_S0SwZ91c4whslhgzkjM4p2pPmUq-nXyWvz0cszPM3sSUup0KM4VkVBHldZ2tLcDCBs4765xkF7nW41MAlFD7nAsImyU-dfp2RJ1HX9PHwQnP676KdrHNSXAVafQXUFW6Rwi9vdPWhzSUzC8UKse-hgpWbjij3MGF85RyX6q9M5GbuHHMQC3bLZ8UevoxMT_iWl3VQm0FPjvUcamMiWmJndWr2GSPtJ3vVERhSTOZDPp29lRyuTNxYKBCWCvEAGYJ2s7',
};

const fallbackVideoCallSession: VideoCallSession = {
  sessionId: fallbackSession.id,
  openViduSessionId: 'dating-featured-session-r1-p1',
  openViduToken: '',
  roundNumber: 1,
  partnerId: fallbackPartner.id,
  partner: fallbackPartner,
  remainingSeconds: 3 * 60 + 39,
  memoPlaceholder: '지은님과의 대화에서 기억하고 싶은 점을 적어보세요...',
};

const fallbackVoteCandidates: VoteCandidate[] = [
  {
    id: 1,
    name: 'Ji-eun',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAzibU0b9Gd_S0SwZ91c4whslhgzkjM4p2pPmUq-nXyWvz0cszPM3sSUup0KM4VkVBHldZ2tLcDCBs4765xkF7nW41MAlFD7nAsImyU-dfp2RJ1HX9PHwQnP676KdrHNSXAVafQXUFW6Rwi9vdPWhzSUzC8UKse-hgpWbjij3MGF85RyX6q9M5GbuHHMQC3bLZ8UevoxMT_iWl3VQm0FPjvUcamMiWmJndWr2GSPtJ3vVERhSTOZDPp29lRyuTNxYKBCWCvEAGYJ2s7',
    nickname: 'jieun_26',
    birthday: '1998.04.12',
    age: 26,
    mbti: 'ENFP',
    physical: '163cm',
    job: '마케터',
    company: '브랜드 마케팅팀',
    school: '연세대학교',
    major: 'B.A. Visual Communication Design',
    intro: '음악과 전시를 좋아하는 마케터입니다. 편안하게 대화하면서 서로의 취향을 알아가는 시간을 좋아해요.',
    drinking: '가끔 마셔요',
    smoking: '비흡연',
    religion: '무교',
    lifestyle: ['주말 카페', '전시 관람', '산책'],
    preferredSpots: ['서울 강남구 전체', '서울 마포구 전체', '서울 용산구 전체'],
  },
  {
    id: 2,
    name: 'Min-ju',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80',
    nickname: 'minju',
    birthday: '2000.08.03',
    age: 24,
    mbti: 'INFJ',
    physical: '160cm',
    job: 'UX 디자이너',
    company: '프로덕트 디자인팀',
    school: '홍익대학교',
    major: 'B.A. Industrial Design',
    intro: '차분한 대화를 좋아하고, 주말에는 책을 읽거나 작은 전시를 보러 갑니다. 섬세한 사람에게 끌려요.',
    drinking: '가끔 마셔요',
    smoking: '비흡연',
    religion: '무교',
    lifestyle: ['독서', '작은 전시', '조용한 대화'],
    preferredSpots: ['서울 성동구 전체', '서울 종로구 전체', '서울 마포구 전체'],
  },
  {
    id: 3,
    name: 'Seo-yeon',
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
    nickname: 'seoyeon',
    birthday: '1997.11.20',
    age: 27,
    mbti: 'ENTJ',
    physical: '166cm',
    job: '기획자',
    company: '서비스 기획팀',
    school: '고려대학교',
    major: 'B.A. Business Administration',
    intro: '새로운 경험을 좋아하고, 대화 속에서 서로의 생각을 깊게 알아가는 과정을 즐깁니다.',
    drinking: '분위기에 맞춰요',
    smoking: '비흡연',
    religion: '무교',
    lifestyle: ['맛집 탐방', '러닝', '영화'],
    preferredSpots: ['서울 송파구 전체', '경기 성남시 전체', '서울 강남구 전체'],
  },
  {
    id: 4,
    name: 'Do-yoon',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
    nickname: 'doyoon',
    birthday: '1999.02.15',
    age: 25,
    mbti: 'ISFP',
    physical: '164cm',
    job: '브랜드 매니저',
    company: '커머스 브랜드팀',
    school: '성균관대학교',
    major: 'B.A. Media Communication',
    intro: '카페 탐방과 산책을 좋아합니다. 부담스럽지 않게 웃으면서 이야기할 수 있는 만남을 기대해요.',
    drinking: '잘 안 마셔요',
    smoking: '비흡연',
    religion: '무교',
    lifestyle: ['카페 탐방', '한강 산책', '사진'],
    preferredSpots: ['서울 용산구 전체', '인천 연수구 전체', '서울 마포구 전체'],
  },
];

const fallbackVotingSession: VotingSession = {
  sessionId: fallbackSession.id,
  maxSelections: 2,
  remainingSeconds: 3 * 60 + 39,
  memoPlaceholder: '지은님과의 대화에서 기억하고 싶은 점을 적어보세요...',
  candidates: fallbackVoteCandidates,
};

const normalizeSession = (session: Partial<FeaturedSession>): FeaturedSession => ({
  ...fallbackSession,
  ...session,
  instructions: session.instructions?.length ? session.instructions : fallbackSession.instructions,
});

const normalizeWaitingRoomSession = (session: Partial<WaitingRoomSession>): WaitingRoomSession => ({
  ...fallbackWaitingRoomSession,
  ...session,
  deviceTips: session.deviceTips?.length ? session.deviceTips : fallbackWaitingRoomSession.deviceTips,
});

const normalizeVideoCallSession = (session: Partial<VideoCallSession>): VideoCallSession => ({
  ...fallbackVideoCallSession,
  ...session,
  partner: {
    ...fallbackPartner,
    ...session.partner,
  },
});

const normalizeVotingSession = (session: Partial<VotingSession>): VotingSession => ({
  ...fallbackVotingSession,
  ...session,
  candidates: session.candidates?.length ? session.candidates : fallbackVotingSession.candidates,
});

const shouldUseFallback = (error: unknown) => {
  if (error instanceof ApiError) {
    return error.status === 404 || error.status === 405;
  }

  return error instanceof TypeError;
};

export const getFeaturedSession = async (): Promise<FeaturedSession> => {
  try {
    const session = await apiRequest<FeaturedSession>('/api/sessions/featured');
    return normalizeSession(session);
  } catch (error) {
    if (shouldUseFallback(error)) {
      return fallbackSession;
    }

    throw error;
  }
};

export const registerFeaturedSession = async (sessionId: string): Promise<FeaturedSession> => {
  try {
    const session = await apiRequest<FeaturedSession>(`/api/sessions/${sessionId}/registrations`, {
      method: 'POST',
    });

    return normalizeSession(session);
  } catch (error) {
    if (shouldUseFallback(error)) {
      return { ...fallbackSession, id: sessionId, isRegistered: true, statusLabel: '참여 신청 완료' };
    }

    throw error;
  }
};

export const getWaitingRoomSession = async (): Promise<WaitingRoomSession> => {
  try {
    const session = await apiRequest<WaitingRoomSession>('/api/sessions/current/waiting-room');
    return normalizeWaitingRoomSession(session);
  } catch (error) {
    if (shouldUseFallback(error)) {
      return fallbackWaitingRoomSession;
    }

    throw error;
  }
};

export const enterSession = async (sessionId: string, memo: string): Promise<void> => {
  try {
    await apiRequest<void>(`/api/sessions/${sessionId}/entries`, {
      method: 'POST',
      body: JSON.stringify({ memo }),
    });
  } catch (error) {
    if (shouldUseFallback(error)) {
      return;
    }

    throw error;
  }
};

export const getVideoCallSession = async (
  sessionId = fallbackSession.id,
  roundNumber = 1,
): Promise<VideoCallSession> => {
  const userId = localStorage.getItem('userId') ?? 'mock-user';

  try {
    const roundToken = await apiRequest<{
      openViduToken: string;
      partnerId: string;
      roundNumber: number;
      openViduSessionId: string;
    }>(`/api/sessions/${sessionId}/rounds/token?roundNumber=${roundNumber}&userId=${encodeURIComponent(userId)}`);

    return normalizeVideoCallSession({
      ...roundToken,
      sessionId,
      partner: {
        ...fallbackPartner,
        id: roundToken.partnerId,
      },
    });
  } catch (error) {
    if (shouldUseFallback(error)) {
      return fallbackVideoCallSession;
    }

    throw error;
  }
};

export const saveVideoCallMemo = async (sessionId: string, roundNumber: number, memo: string): Promise<void> => {
  try {
    await apiRequest<void>(`/api/sessions/${sessionId}/rounds/${roundNumber}/memo`, {
      method: 'PUT',
      body: JSON.stringify({ memo }),
    });
  } catch (error) {
    if (shouldUseFallback(error)) {
      return;
    }

    throw error;
  }
};

export const reportVideoCallPartner = async (
  sessionId: string,
  roundNumber: number,
  partnerId: string,
  detail: string,
): Promise<void> => {
  try {
    await apiRequest<void>(`/api/sessions/${sessionId}/rounds/${roundNumber}/reports`, {
      method: 'POST',
      body: JSON.stringify({ partnerId, detail }),
    });
  } catch (error) {
    if (shouldUseFallback(error)) {
      return;
    }

    throw error;
  }
};

export const getVotingSession = async (sessionId = fallbackSession.id): Promise<VotingSession> => {
  try {
    const session = await apiRequest<VotingSession>(`/api/sessions/${sessionId}/votes`);
    return normalizeVotingSession({ ...session, sessionId });
  } catch (error) {
    if (shouldUseFallback(error)) {
      return fallbackVotingSession;
    }

    throw error;
  }
};

export const submitVotingSelections = async (
  sessionId: string,
  selectedIds: number[],
  memo: string,
): Promise<void> => {
  try {
    await apiRequest<void>(`/api/sessions/${sessionId}/votes`, {
      method: 'POST',
      body: JSON.stringify({ selectedUserIds: selectedIds, memo }),
    });
  } catch (error) {
    if (shouldUseFallback(error)) {
      return;
    }

    throw error;
  }
};

export const saveVotingMemo = async (sessionId: string, memo: string): Promise<void> => {
  try {
    await apiRequest<void>(`/api/sessions/${sessionId}/votes/memo`, {
      method: 'PUT',
      body: JSON.stringify({ memo }),
    });
  } catch (error) {
    if (shouldUseFallback(error)) {
      return;
    }

    throw error;
  }
};
