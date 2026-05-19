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

/** PATCH 후 서버 상태를 GET으로 다시 읽어 반환 (BE는 message만 반환) */
export const updateMyProfile = async (payload: UpdateProfilePayload): Promise<UserProfile> => {
  const body = mapUpdatePayloadToApi(payload);
  await apiRequest<{ message?: string }>('/api/users/me', {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
  return getMyProfile();
};
