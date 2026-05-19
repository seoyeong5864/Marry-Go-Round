import { ApiError, apiRequest } from './http';

export interface ProfileImage {
  id: number;
  imageUrl: string;
  displayOrder: number;
  isRepresentative: boolean;
}

export interface UserProfile {
  id: number;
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
  smoking: boolean;
  religion: string;
  company: string | null;
  jobCategory: string;
  university: string;
  major?: string | null;
  emailVerified: boolean;
  employmentVerified: boolean;
  images: ProfileImage[];
}

export type UpdateProfilePayload = Partial<Omit<UserProfile, 'id' | 'email' | 'images'>>;

const fallbackProfile: UserProfile = {
  id: 1023,
  email: 'user@example.com',
  nickname: '따넹이',
  name: '홍길동',
  birth: '1998-05-12',
  gender: 'MALE',
  availableTime: 'WEEKEND',
  mbti: 'INFJ',
  preferredRegions: ['서울 강남구 전체', '서울 마포구 전체', '서울 용산구 전체'],
  bio: '여행과 커피를 좋아합니다.',
  height: 178,
  weight: null,
  drinking: 'SOMETIMES',
  smoking: false,
  religion: 'NONE',
  company: null,
  jobCategory: 'IT/개발',
  university: '한국대학교',
  major: null,
  emailVerified: true,
  employmentVerified: false,
  images: [
    {
      id: 1,
      imageUrl:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAzibU0b9Gd_S0SwZ91c4whslhgzkjM4p2pPmUq-nXyWvz0cszPM3sSUup0KM4VkVBHldZ2tLcDCBs4765xkF7nW41MAlFD7nAsImyU-dfp2RJ1HX9PHwQnP676KdrHNSXAVafQXUFW6Rwi9vdPWhzSUzC8UKse-hgpWbjij3MGF85RyX6q9M5GbuHHMQC3bLZ8UevoxMT_iWl3VQm0FPjvUcamMiWmJndWr2GSPtJ3vVERhSTOZDPp29lRyuTNxYKBCWCvEAGYJ2s7',
      displayOrder: 1,
      isRepresentative: true,
    },
    {
      id: 2,
      imageUrl:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCjlP5s8SaKLqy58G24ayI_S7Wb9QePGV4TimuJoO5XNe8Ut5vzlBqw5Vz-Zd6Qeql6-oYNLRAZJtbpQm_QJnN4rQoEKYXqRvlCnrfOvgkTI9cn4-yLQAfNpjw0Ijaa5TidFTxiHo4wA_bV2O7SKNx4T4gt0c7cHmGZU76kZMlRGWVyWRo_MPPMlD2u6_xyjBOIR1ktQ-HsViwye41fCIZ5-zwS2G111jowCrFl7nV12kMgC02YzCYcDuZOt5zCiMUlsuRzQOmMvLia',
      displayOrder: 2,
      isRepresentative: false,
    },
  ],
};

const toPreferredRegions = (profile: any): string[] => {
  if (Array.isArray(profile.preferredRegions)) {
    return profile.preferredRegions.filter(Boolean);
  }

  return [profile.preferredRegion1, profile.preferredRegion2, profile.preferredRegion3].filter(Boolean);
};

const normalizeProfile = (profile: any): UserProfile => ({
  ...fallbackProfile,
  ...profile,
  preferredRegions: toPreferredRegions(profile),
  images: Array.isArray(profile.images) ? profile.images : fallbackProfile.images,
});

const shouldUseFallback = (error: unknown) => {
  if (error instanceof ApiError) {
    return error.status === 404 || error.status === 405;
  }

  return error instanceof TypeError;
};

export const getMyProfile = async (): Promise<UserProfile> => {
  const token = localStorage.getItem('accessToken');

  if (!token) {
    throw new ApiError('로그인이 필요합니다.', 401);
  }

  try {
    const profile = await apiRequest<UserProfile>('/api/users/me');
    return normalizeProfile(profile);
  } catch (error) {
    if (shouldUseFallback(error)) {
      return fallbackProfile;
    }

    throw error;
  }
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

export const updateMyProfile = async (payload: UpdateProfilePayload): Promise<UserProfile> => {
  try {
    const profile = await apiRequest<UserProfile>('/api/users/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });

    return normalizeProfile(profile);
  } catch (error) {
    if (shouldUseFallback(error)) {
      return normalizeProfile({ ...fallbackProfile, ...payload });
    }

    throw error;
  }
};
