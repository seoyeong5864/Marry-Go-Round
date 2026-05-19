import { ApiError, apiRequest } from './http';
import { mapProfileFromApi, mapUpdatePayloadToApi } from './profileMappers';

export interface ProfileImage {
  id: string;
  imageUrl: string;
  displayOrder: number;
  isRepresentative: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  nickname: string;
  name: string;
  birth: string;
  gender: string;
  availableTime: string;
  mbti: string;
  preferredRegions: string[];
  bio: string;
  height: number;
  weight: number | null;
  drinking: string;
  smoking: boolean | null;
  religion: string;
  company: string | null;
  jobCategory: string;
  university: string;
  employmentVerified: boolean;
  images: ProfileImage[];
}

export type UpdateProfilePayload = Partial<
  Omit<UserProfile, 'id' | 'email' | 'name' | 'birth' | 'gender' | 'employmentVerified' | 'images'>
>;

export const getMyProfile = async (): Promise<UserProfile> => {
  const token = localStorage.getItem('accessToken');
  if (!token || token === 'undefined' || token === 'null') {
    throw new ApiError('로그인이 필요합니다.', 401);
  }

  const raw = await apiRequest<Record<string, unknown>>('/api/users/me');
  return mapProfileFromApi(raw);
};

const shouldUseFallback = (error: unknown) => {
  if (error instanceof ApiError) {
    return error.status === 400 || error.status === 404 || error.status === 405;
  }
  return error instanceof TypeError;
};

const normalizeProfile = (profile: any): UserProfile => ({
  ...profile,
  images: profile.images || []
});

const fallbackProfile: UserProfile = {
  id: 'fallback-user',
  email: 'test@example.com',
  nickname: '따넹이',
  name: '테스트유저',
  birth: '1995-05-15',
  gender: 'FEMALE',
  availableTime: 'WEEKEND',
  mbti: 'ENFP',
  preferredRegions: ['서울', '경기'],
  bio: '카페 투어 좋아해요!',
  height: 163,
  weight: null,
  drinking: 'RARELY',
  smoking: false,
  religion: 'NONE',
  company: null,
  jobCategory: 'IT/개발',
  university: '테스트대학교',
  employmentVerified: false,
  images: [
    {
      id: 'img1',
      imageUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80',
      displayOrder: 1,
      isRepresentative: true,
    }
  ]
};

export const getUserProfile = async (userId: string): Promise<UserProfile> => {
  const token = localStorage.getItem('accessToken');

  if (!token) {
    throw new ApiError('로그인이 필요합니다.', 401);
  }

  try {
    const profile = await apiRequest<UserProfile>(`/api/users/${userId}/profile`);
    return normalizeProfile(profile);
  } catch (error) {
    if (shouldUseFallback(error)) {
      return fallbackProfile;
    }

    throw error;
  }
};

/** PATCH 후 서버 상태를 GET으로 다시 읽어 반환 (BE는 message만 반환) */
export const updateMyProfile = async (payload: UpdateProfilePayload): Promise<UserProfile> => {
  const body = mapUpdatePayloadToApi(payload);
  await apiRequest<{ message?: string }>('/api/users/me', {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
  return getMyProfile();
};
