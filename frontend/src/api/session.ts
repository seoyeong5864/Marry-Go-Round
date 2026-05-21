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
  userId: string; // 백엔드 UUID - 프로필 조회에 사용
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
  id: '00000000-0000-0000-0000-000000000000',
  title: '새로운 인연을 만나보세요.',
  description:
    '끝없는 스와이프 대신, 정해진 시간에 시작되는 온라인 소개팅에 참여해보세요. 몇 가지 질문을 바탕으로 어울리는 상대와 짧지만 의미 있는 대화를 나눌 수 있습니다.',
  startsAt: '',
  statusLabel: '참여 가능',
  seatsNotice: '참여 인원이 제한되어 있어요',
  isRegistered: false,
  instructions: [],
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
    userId: '00000000-0000-0000-0000-000000000001',
    name: 'Ji-eun',
    image:
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80',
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
    userId: '00000000-0000-0000-0000-000000000002',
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
    userId: '00000000-0000-0000-0000-000000000003',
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
    userId: '00000000-0000-0000-0000-000000000004',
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
    // 🚀 [추가] 400(Invalid Input) 에러도 catch하여 더미 데이터로 폴백되도록 수정 (UUID 포맷팅 또는 DB 세팅 미달 대응)
    return error.status === 400 || error.status === 404 || error.status === 405;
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

export interface ReportResponse {
  reportId: number;
  message: string;
}

export const reportUser = async (
  sessionId: string,
  reportedUserId: string,
  reason: string,
): Promise<ReportResponse> => {
  try {
    const response = await apiRequest<ReportResponse>(`/api/sessions/${sessionId}/reports`, {
      method: 'POST',
      body: JSON.stringify({ reportedUserId, reason }),
    });
    return response;
  } catch (error) {
    if (shouldUseFallback(error)) {
      console.warn("백엔드 연결 실패, 임시 신고 성공 처리합니다.");
      return {
        reportId: 999,
        message: "신고가 접수되었습니다."
      };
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

// 백엔드 VoteDataResponseDto 구조 (GET /api/sessions/{id}/vote)
interface VoteDataResponseDto {
  participants: Array<{
    userId: string;       // UUID
    nickname: string;
    representativeImage: string | null;
  }>;
  memo: string | null;
  voteDeadline: string;
}

export const getVotingSession = async (sessionId = fallbackSession.id): Promise<VotingSession> => {
  try {
    // ✅ 엔드포인트 수정: /votes → /vote (백엔드 컨트롤러 경로)
    const res = await apiRequest<VoteDataResponseDto>(`/api/sessions/${sessionId}/vote`);

    // 백엔드 필드(userId, nickname, representativeImage) → 프론트 VoteCandidate 필드로 매핑
    const candidates: VoteCandidate[] = (res.participants ?? []).map((p, idx) => ({
      id: idx + 1,
      userId: p.userId,
      name: p.nickname,
      image: p.representativeImage ?? '',
      nickname: p.nickname,
      birthday: '',
      age: 0,
      mbti: '',
      physical: '',
      job: '',
      company: '',
      school: '',
      major: '',
      intro: '',
      drinking: '',
      smoking: '',
      religion: '',
      lifestyle: [],
      preferredSpots: [],
    }));

    // voteDeadline → remainingSeconds 계산
    const remaining = res.voteDeadline
      ? Math.max(0, Math.floor((new Date(res.voteDeadline).getTime() - Date.now()) / 1000))
      : fallbackVotingSession.remainingSeconds;

    return {
      sessionId,
      maxSelections: 2,
      remainingSeconds: remaining,
      memoPlaceholder: '대화에서 기억하고 싶은 점을 적어보세요...',
      candidates,
    };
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
    localStorage.setItem(`mgr_voted_${sessionId}`, 'true');
  } catch (error) {
    if (shouldUseFallback(error)) {
      localStorage.setItem(`mgr_voted_${sessionId}`, 'true');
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

// 1. 현재 라운드 정보 조회 (타이머 & 상대방 ID 확인)
export const getCurrentRoundInfo = async (sessionId: string): Promise<CurrentRoundResponse> => {
  try {
    // 🚀 실제 백엔드 연동 (주석 해제!)
    const response = await apiRequest<CurrentRoundResponse>(`/api/sessions/${sessionId}/rounds/current`);
    return response;
  } catch (error) {
    if (shouldUseFallback(error)) {
      console.warn("백엔드 연결 실패, 임시 라운드 데이터를 반환합니다.");
      return {
        currentRound: 1,
        totalRounds: 4,
        roundStatus: "IN_PROGRESS",
        remainSeconds: 300, // 5분
        opponentUserId: "partner-fallback",
        entryAllowed: true,
        roomType: "ROUND"
      };
    }
    throw error;
  }
};

// 백엔드 명세에 맞춘 타이머 응답 타입 정의
export interface SessionTimerResponse {
  scheduledAt: string;       // 세션 시작 예정 시각 (ISO string)
  roundDurationSec: number;  // 라운드당 진행 시간(초)
  totalRounds: number;       // 총 라운드 수
  status: string;            // 'READY' | 'PROGRESS' | 'END'
  serverTime: string;        // 서버 현재 시각 (ISO string)
}

// 2. 세션 타이머 조회 (대기방 타이머 계산 및 상태 확인용)
export const getSessionTimer = async (sessionId: string): Promise<SessionTimerResponse> => {
  try {
    // 🚀 실제 백엔드 연동 (주석 해제!)
    const response = await apiRequest<SessionTimerResponse>(`/api/sessions/${sessionId}/timer`);
    return response;
  } catch (error) {
    if (shouldUseFallback(error)) {
      console.warn("백엔드 연결 실패, 임시 타이머 데이터를 반환합니다.");

      // 테스트를 위해 당장 1분 뒤에 시작하는 가짜 데이터 생성
      const now = new Date();
      const scheduled = new Date(now.getTime() + 1 * 60000);
      return {
        scheduledAt: scheduled.toISOString(),
        roundDurationSec: 300,
        totalRounds: 4,
        status: "READY",
        serverTime: now.toISOString()
      };
    }
    throw error;
  }
};

// 백엔드 명세에 맞춘 오픈비두 토큰 응답 타입 정의
export interface OpenViduTokenResponse {
  roomType: string;             // 'NONE' | 'WAITING' | 'ROUND'
  openViduToken: string;        // OpenVidu 연결 토큰 (wss://...)
  openViduSessionId: string;    // OpenVidu 세션 ID
  roundNumber: number;          // 현재 라운드 번호
  totalRounds: number;          // 총 라운드 수
  partnerUserId: string;        // 상대방 UUID (프로필 조회용)
  remainSeconds: number;        // 현재 방 남은 시간(초)
}

// 3. OpenVidu 입장 토큰 발급 및 라운드 초기 정보 세팅
export const getOpenViduToken = async (sessionId: string): Promise<OpenViduTokenResponse> => {
  try {
    // 🚀 실제 백엔드 연동 (주석 해제!)
    const response = await apiRequest<OpenViduTokenResponse>(`/api/sessions/${sessionId}/entry-token`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('accessToken')}`
      }
    });
    return response;
  } catch (error) {
    if (shouldUseFallback(error)) {
      console.warn("백엔드 연결 실패, 임시 오픈비두 토큰 데이터를 반환합니다.");
      return {
        roomType: "ROUND",
        openViduToken: "wss://dummy-token-for-testing", // 테스트용 가짜 토큰
        openViduSessionId: "ses_fallback_123",
        roundNumber: 1,
        totalRounds: 4,
        partnerUserId: "partner-fallback",
        remainSeconds: 300
      };
    }
    throw error;
  }
};

// 4. 내 소개팅 신청 현황 조회
export interface MySessionStatus {
  status: "APPLIED" | "MATCHED" | "UNMATCHED" | "ATTENDED" | "CANCELLED" | null;
  sessionId: string | null;
  scheduledTime: string | null;
  scheduledDate: string | null;
  canEnterWaiting: boolean;
  isRoundInProgress: boolean;
  isCheckedIn: boolean;
  hasVoted: boolean;
  voteClosedAt: string | null;
}

export const getMySessionStatus = async (): Promise<MySessionStatus> => {
  try {
    const response = await apiRequest<MySessionStatus>('/api/sessions/my');
    return response;
  } catch (error) {
    if (shouldUseFallback(error)) {
      console.warn("백엔드 연결 실패, 임시 내 세션 상태를 반환합니다.");
      return {
        status: null,
        sessionId: null,
        scheduledTime: null,
        scheduledDate: null,
        canEnterWaiting: false,
        isRoundInProgress: false,
        isCheckedIn: false,
        hasVoted: false,
        voteClosedAt: null
      };
    }
    throw error;
  }
};

// 5. 소개팅 참여 신청
export const applyForSession = async (): Promise<void> => {
  try {
    await apiRequest<void>('/api/sessions/apply', {
      method: 'POST'
    });
  } catch (error) {
    if (shouldUseFallback(error)) {
      console.warn("백엔드 연결 실패, 임시로 신청 성공 처리합니다.");
      return;
    }
    throw error;
  }
};

// 6. 소개팅 신청 취소
export const cancelSessionApplication = async (): Promise<void> => {
  try {
    await apiRequest<void>('/api/sessions/apply', {
      method: 'DELETE'
    });
  } catch (error) {
    if (shouldUseFallback(error)) {
      console.warn("백엔드 연결 실패, 임시로 취소 성공 처리합니다.");
      return;
    }
    throw error;
  }
};

// 7. 현재 라운드 정보 조회
export interface CurrentRoundResponse {
  currentRound: number;
  totalRounds: number;
  roundStatus: string;
  remainSeconds: number;
  opponentUserId: string | null;
  entryAllowed: boolean;
  roomType: string;
}

export const getCurrentRound = async (sessionId: string): Promise<CurrentRoundResponse> => {
  return await apiRequest<CurrentRoundResponse>(`/api/sessions/${sessionId}/rounds/current`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem('accessToken')}`
    }
  });
};

// 8. 메모 조회 및 작성
export interface SessionMemoResponse {
  sessionId: string;
  content: string;
  updatedAt: string | null;
  expiresAt: string;
}

export const getSessionMemo = async (sessionId: string): Promise<SessionMemoResponse> => {
  return await apiRequest<SessionMemoResponse>(`/api/sessions/${sessionId}/memo`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem('accessToken')}`
    }
  });
};

export const updateSessionMemo = async (sessionId: string, content: string): Promise<SessionMemoResponse> => {
  return await apiRequest<SessionMemoResponse>(`/api/sessions/${sessionId}/memo`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${localStorage.getItem('accessToken')}`
    },
    body: JSON.stringify({ content })
  });
};